import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { places, syncStateBaseline } from '../src/data/index.ts';
import {
  type UpstreamMetadataSnapshot,
  type WorkspaceSyncClient,
  formatSentinelBrief,
  parseSyncCliArgs,
  runSentinelPoll,
} from '../src/sync/index.ts';
import type { SyncState } from '../src/types/index.ts';
import {
  type SecretsManifest,
  isPlainObject,
  scanForSecretLeaks,
} from '../src/validation/index.ts';

const REPO_ROOT_FOR_TEST = resolve(import.meta.dirname, '..');
const tempDirs: string[] = [];

function makeTempDir(): string {
  const dir = mkdtempSync(join(tmpdir(), 'holiday-sentinel-test-'));
  tempDirs.push(dir);
  return dir;
}

afterEach(() => {
  while (tempDirs.length > 0) {
    const dir = tempDirs.pop();
    if (dir) {
      rmSync(dir, { recursive: true, force: true });
    }
  }
});

function buildMatchingMetadata(baseline: SyncState): UpstreamMetadataSnapshot {
  return {
    docId: baseline.docId,
    title: baseline.title,
    headRevisionId: baseline.headRevisionId,
    docsApiRevisionId: baseline.docsApiRevisionId ?? 'rev-api-243',
    modifiedTime: baseline.modifiedTime,
    headContentRevisionModifiedTime: baseline.headContentRevisionModifiedTime ?? baseline.modifiedTime,
    tabs: baseline.tabs.map((tab) => ({
      tabId: tab.tabId,
      index: tab.index,
      title: tab.title,
    })),
    comments: [],
    companionDocs: baseline.companionDocs.map((comp) => ({
      docId: comp.docId,
      title: comp.title,
      headRevisionId: comp.headRevisionId,
      modifiedTime: comp.modifiedTime,
      shared: comp.shared,
    })),
  };
}

describe('Project Sync Sentinel — CLI Options & Guardrails (parseSyncCliArgs)', () => {
  it('defaults sentinel to false and forces clean-tree-safe read-only flags when --sentinel is passed', () => {
    const defaults = parseSyncCliArgs([]);
    expect(defaults.sentinel).toBe(false);
    expect(defaults.updateTimestamp).toBe(true);
    expect(defaults.skipGates).toBe(false);
    expect(defaults.redact).toBe(true);

    const sentinelArgs = parseSyncCliArgs([
      '--sentinel',
      '--json',
      '--now',
      '2026-12-10T18:00:00Z',
    ]);
    expect(sentinelArgs.sentinel).toBe(true);
    expect(sentinelArgs.json).toBe(true);
    expect(sentinelArgs.now).toBe('2026-12-10T18:00:00Z');
    expect(sentinelArgs.updateTimestamp).toBe(false);
    expect(sentinelArgs.skipGates).toBe(true);
    expect(sentinelArgs.redact).toBe(true);
    expect(sentinelArgs.publishDrive).toBe(false);
  });

  it('rejects --sentinel combined with --publish-drive, --no-redact, --unredacted, or --update-timestamp', () => {
    expect(() => parseSyncCliArgs(['--sentinel', '--publish-drive'])).toThrow(/--publish-drive/);
    expect(() => parseSyncCliArgs(['--publish-drive', '--sentinel'])).toThrow(/--publish-drive/);
    expect(() => parseSyncCliArgs(['--sentinel', '--no-redact'], { ciEnv: false })).toThrow(
      /--no-redact|--unredacted/,
    );
    expect(() => parseSyncCliArgs(['--no-redact', '--sentinel'], { ciEnv: false })).toThrow(
      /--no-redact|--unredacted/,
    );
    expect(() => parseSyncCliArgs(['--sentinel', '--unredacted'], { ciEnv: false })).toThrow(
      /--unredacted/,
    );
    expect(() => parseSyncCliArgs(['--unredacted', '--sentinel'], { ciEnv: false })).toThrow(
      /--unredacted/,
    );
    expect(() => parseSyncCliArgs(['--sentinel', '--update-timestamp'])).toThrow(
      /--update-timestamp/,
    );
    expect(() => parseSyncCliArgs(['--update-timestamp', '--sentinel'])).toThrow(
      /--update-timestamp/,
    );
    expect(() => parseSyncCliArgs(['--unredacted'])).toThrow(/Unknown flag/);
  });
});

describe('Project Sync Sentinel — 3-State Machine (runSentinelPoll)', () => {
  it('State 1 (STOP_CRON_TRIP_COMPLETED): short-circuits past 2027-01-03T23:59:59-08:00 with zero upstream calls and zero file writes', async () => {
    const tempDir = makeTempDir();
    const cacheDir = join(tempDir, '.sync-cache');
    const syncStateFile = join(tempDir, 'sync-state.json');
    const originalSyncStateText = `${JSON.stringify(syncStateBaseline, null, 2)}\n`;
    writeFileSync(syncStateFile, originalSyncStateText, 'utf8');

    const fetchMetadataSnapshot = vi.fn<WorkspaceSyncClient['fetchMetadataSnapshot']>(async () => {
      throw new Error('Upstream metadata poll must never run after TRIP_COMPLETED');
    });
    const fetchTabMarkdown = vi.fn<WorkspaceSyncClient['fetchTabMarkdown']>(async () => {
      throw new Error('Upstream tab read must never run after TRIP_COMPLETED');
    });

    const report = await runSentinelPoll({
      baseline: syncStateBaseline,
      client: { fetchMetadataSnapshot, fetchTabMarkdown },
      cacheDir,
      now: '2027-01-04T08:00:00.000Z', // 2027-01-04 00:00:00-08:00 (1s past cutoff)
    });

    expect(report.mode).toBe('sentinel');
    expect(report.action).toBe('STOP_CRON_TRIP_COMPLETED');
    expect(report.shouldCancelCron).toBe(true);
    expect(report.shouldIngest).toBe(false);
    expect(report.shouldShip).toBe(false);
    expect(report.upstreamPolled).toBe(false);
    expect(report.workingTreeMutated).toBe(false);
    expect(report.cadence.status).toBe('TRIP_COMPLETED');
    expect(report.syncReport).toBeNull();
    expect(report.nextSteps.some((step) => step.includes('manage_task'))).toBe(true);

    expect(fetchMetadataSnapshot).not.toHaveBeenCalled();
    expect(fetchTabMarkdown).not.toHaveBeenCalled();
    expect(existsSync(cacheDir)).toBe(false);
    expect(readFileSync(syncStateFile, 'utf8')).toBe(originalSyncStateText);

    const brief = formatSentinelBrief(report);
    expect(brief).toContain('STOP_CRON_TRIP_COMPLETED');
    expect(brief).toContain('Upstream Polled:** `false`');
    expect(brief).toContain('manage_task');
  });

  it('State 2 (NOOP_UNCHANGED): polls read-only and leaves data/sync-state.json byte-for-byte unchanged even when baseline lacks real SHA-256 digests', async () => {
    const tempDir = makeTempDir();
    const cacheDir = join(tempDir, '.sync-cache');
    const syncStateFile = join(tempDir, 'sync-state.json');

    const baselineWithoutRealDigests: SyncState = {
      ...syncStateBaseline,
      contentSha256: 'pending-initial-hash',
      tabs: syncStateBaseline.tabs.map((tab) => ({
        ...tab,
        contentSha256: 'pending-tab-hash',
      })),
    };
    const originalSyncStateText = `${JSON.stringify(baselineWithoutRealDigests, null, 2)}\n`;
    writeFileSync(syncStateFile, originalSyncStateText, 'utf8');

    const fetchMetadataSnapshot = vi.fn<WorkspaceSyncClient['fetchMetadataSnapshot']>(async () =>
      buildMatchingMetadata(baselineWithoutRealDigests),
    );
    const fetchTabMarkdown = vi.fn<WorkspaceSyncClient['fetchTabMarkdown']>(
      async (_docId, tabId) => `# Tab ${tabId}\nUnchanged body\n`,
    );

    const report = await runSentinelPoll({
      baseline: baselineWithoutRealDigests,
      client: { fetchMetadataSnapshot, fetchTabMarkdown },
      cacheDir,
      knownPlaces: places,
      now: '2026-12-06T18:00:00.000Z',
    });

    expect(report.mode).toBe('sentinel');
    expect(report.action).toBe('NOOP_UNCHANGED');
    expect(report.shouldCancelCron).toBe(false);
    expect(report.shouldIngest).toBe(false);
    expect(report.shouldShip).toBe(false);
    expect(report.upstreamPolled).toBe(true);
    expect(report.workingTreeMutated).toBe(false);
    expect(report.syncReport).not.toBeNull();
    expect(report.syncReport?.status).toBe('UNCHANGED');
    expect(report.syncReport?.hasChanges).toBe(false);
    expect(report.syncReport?.updatedSyncStateTimestamp).toBe(false);
    expect(report.syncReport?.redacted).toBe(true);
    expect(fetchMetadataSnapshot).toHaveBeenCalledTimes(1);

    // Tracked sync-state.json must never be touched by sentinel polls
    expect(readFileSync(syncStateFile, 'utf8')).toBe(originalSyncStateText);
    // latest-sync-brief.md / latest-sync-report.json are only written on CHANGED
    expect(existsSync(join(cacheDir, 'latest-sync-brief.md'))).toBe(false);
    expect(existsSync(join(cacheDir, 'latest-sync-report.json'))).toBe(false);

    const brief = formatSentinelBrief(report);
    expect(brief).toContain('NOOP_UNCHANGED');
    expect(brief).toContain('Working Tree Mutated:** `false`');
    expect(brief).toContain('verify:drive');
  });

  it('State 3 (INGEST_AND_SHIP): writes redacted .sync-cache/ brief & report with zero secret leaks and keeps data/sync-state.json untouched', async () => {
    const tempDir = makeTempDir();
    const cacheDir = join(tempDir, '.sync-cache');
    const syncStateFile = join(tempDir, 'sync-state.json');
    const originalSyncStateText = `${JSON.stringify(syncStateBaseline, null, 2)}\n`;
    writeFileSync(syncStateFile, originalSyncStateText, 'utf8');

    const syntheticConfCode = ['SEN', '987', '654'].join('-');
    const syntheticRate = ['$', '389', '.50'].join('');
    const syntheticEticket = ['001', '2233445566'].join('');
    const syntheticManifest: SecretsManifest = {
      confirmationCodes: [syntheticConfCode],
      eTickets: [syntheticEticket],
      dollarAmounts: [syntheticRate],
      corporateIdNotes: [],
      privateUrls: [],
    };

    const priorTab0 = '# Section 4: Dining\n- Existing Confirmed Dinner\n';
    const liveTab0 = [
      '# Section 4: Dining',
      '- Existing Confirmed Dinner',
      `- **Bouchon Bistro** — Mon Dec 28 · 7:00 PM · Conf #${syntheticConfCode} · Total ${syntheticRate} · eTicket ${syntheticEticket}`,
      '',
    ].join('\n');
    const tab1 = '# Appendix: Dining & Activity Guides\n- Unchanged guide item\n';

    const changedMeta: UpstreamMetadataSnapshot = {
      ...buildMatchingMetadata(syncStateBaseline),
      headRevisionId: '244',
      docsApiRevisionId: 'rev-api-244-changed',
      modifiedTime: '2026-12-06T19:15:00.000Z',
      headContentRevisionModifiedTime: '2026-12-06T19:14:59.000Z',
    };

    const client: WorkspaceSyncClient = {
      fetchMetadataSnapshot: vi.fn(async () => changedMeta),
      fetchTabMarkdown: vi.fn(async (_docId, tabId) => (tabId === 't.0' ? liveTab0 : tab1)),
    };

    const report = await runSentinelPoll({
      baseline: syncStateBaseline,
      client,
      cacheDir,
      previousTabMarkdown: {
        't.0': priorTab0,
        't.il0qhttz33gs': tab1,
      },
      knownPlaces: places,
      secretsManifest: syntheticManifest,
      now: '2026-12-06T20:00:00.000Z',
    });

    expect(report.mode).toBe('sentinel');
    expect(report.action).toBe('INGEST_AND_SHIP');
    expect(report.shouldCancelCron).toBe(false);
    expect(report.shouldIngest).toBe(true);
    expect(report.shouldShip).toBe(true);
    expect(report.upstreamPolled).toBe(true);
    expect(report.workingTreeMutated).toBe(false);
    expect(report.syncReport).not.toBeNull();
    expect(report.syncReport?.status).toBe('CHANGED');
    expect(report.syncReport?.hasChanges).toBe(true);
    expect(report.syncReport?.redacted).toBe(true);
    expect(report.syncReport?.updatedSyncStateTimestamp).toBe(false);
    expect(report.syncReport?.liveHeadRevisionId).toBe('244');

    // data/sync-state.json must remain byte-for-byte untouched until semantic ingestion succeeds
    expect(readFileSync(syncStateFile, 'utf8')).toBe(originalSyncStateText);

    // Gitignored .sync-cache artifacts must be written and 100% redacted
    const briefPath = join(cacheDir, 'latest-sync-brief.md');
    const reportPath = join(cacheDir, 'latest-sync-report.json');
    expect(existsSync(briefPath)).toBe(true);
    expect(existsSync(reportPath)).toBe(true);
    expect(readdirSync(cacheDir)).toContain('latest-sync-brief.md');
    expect(readdirSync(cacheDir)).toContain('latest-sync-report.json');

    const briefContent = readFileSync(briefPath, 'utf8');
    const reportJsonContent = readFileSync(reportPath, 'utf8');
    expect(briefContent).not.toContain(syntheticConfCode);
    expect(briefContent).not.toContain(syntheticRate);
    expect(briefContent).not.toContain(syntheticEticket);
    expect(reportJsonContent).not.toContain(syntheticConfCode);
    expect(reportJsonContent).not.toContain(syntheticRate);
    expect(reportJsonContent).not.toContain(syntheticEticket);

    const leakScan = scanForSecretLeaks([cacheDir], syntheticManifest);
    expect(leakScan.findings).toEqual([]);
    expect(leakScan.clean).toBe(true);

    const formatted = formatSentinelBrief(report);
    expect(formatted).toContain('INGEST_AND_SHIP');
    expect(formatted).toContain('Daily Google Doc Sync Brief — CHANGED');
    expect(formatted).not.toContain(syntheticConfCode);
  });
});

describe('Project Sync Sentinel — Package Script & CLI Subprocess Contract', () => {
  it('exposes "sync:sentinel" in package.json with --sentinel --json', () => {
    const pkgParsed: unknown = JSON.parse(
      readFileSync(resolve(REPO_ROOT_FOR_TEST, 'package.json'), 'utf8'),
    );
    expect(isPlainObject(pkgParsed)).toBe(true);
    if (!isPlainObject(pkgParsed)) {
      return;
    }
    const rawScripts = pkgParsed['scripts'];
    expect(isPlainObject(rawScripts)).toBe(true);
    if (!isPlainObject(rawScripts)) {
      return;
    }
    expect(rawScripts['sync:sentinel']).toBe('tsx scripts/sync-check.ts --sentinel --json');
  });

  it('executes scripts/sync-check.ts --sentinel --json past 2027-01-03 without calling upstream or modifying sync-state.json', () => {
    const syncStateFile = resolve(REPO_ROOT_FOR_TEST, 'data/sync-state.json');
    const beforeBytes = readFileSync(syncStateFile, 'utf8');

    const stdout = execFileSync(
      process.execPath,
      [
        '--import',
        'tsx',
        resolve(REPO_ROOT_FOR_TEST, 'scripts/sync-check.ts'),
        '--sentinel',
        '--json',
        '--now',
        '2027-01-04T08:00:00Z',
      ],
      { cwd: REPO_ROOT_FOR_TEST, encoding: 'utf8' },
    );

    expect(readFileSync(syncStateFile, 'utf8')).toBe(beforeBytes);

    const parsed: unknown = JSON.parse(stdout);
    expect(isPlainObject(parsed)).toBe(true);
    if (!isPlainObject(parsed)) {
      return;
    }
    expect(parsed['mode']).toBe('sentinel');
    expect(parsed['action']).toBe('STOP_CRON_TRIP_COMPLETED');
    expect(parsed['shouldCancelCron']).toBe(true);
    expect(parsed['upstreamPolled']).toBe(false);
    expect(parsed['workingTreeMutated']).toBe(false);
    expect(parsed['syncReport']).toBeNull();
  });
});
