import { mkdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import type { Place, SyncState } from '../types/index.ts';
import type { SecretsManifest } from '../validation/secret-leak-scanner.ts';
import { formatChiefOfStaffSyncBrief } from './brief-formatter.ts';
import {
  type SyncCadenceOptions,
  type SyncCadenceReport,
  evaluateSyncCadence,
} from './cadence.ts';
import { type UpstreamSyncReport, runUpstreamSyncCheck } from './diff-engine.ts';
import type { WorkspaceSyncClient } from './workspace-client.ts';

export type SyncCadenceResult = SyncCadenceReport;
export type SyncCheckReport = UpstreamSyncReport;

export type SentinelAction =
  | 'STOP_CRON_TRIP_COMPLETED'
  | 'NOOP_UNCHANGED'
  | 'INGEST_AND_SHIP';

export interface SentinelPollReport {
  readonly mode: 'sentinel';
  readonly action: SentinelAction;
  readonly shouldCancelCron: boolean;
  readonly shouldIngest: boolean;
  readonly shouldShip: boolean;
  readonly upstreamPolled: boolean;
  readonly workingTreeMutated: boolean;
  readonly checkedAt: string;
  readonly cadence: SyncCadenceResult;
  readonly syncReport: SyncCheckReport | null;
  readonly summary: string;
  readonly nextSteps: readonly string[];
}

export interface RunSentinelPollOptions {
  readonly baseline: SyncState;
  readonly client: WorkspaceSyncClient;
  readonly cacheDir?: string;
  readonly previousTabMarkdown?: Readonly<Record<string, string>>;
  readonly knownPlaces?: readonly Place[];
  readonly secretsManifest?: SecretsManifest;
  readonly dryRun?: boolean;
  readonly now?: Date | string;
  readonly cadenceOptions?: SyncCadenceOptions;
}

export async function runSentinelPoll(
  options: RunSentinelPollOptions,
): Promise<SentinelPollReport> {
  const {
    baseline,
    client,
    cacheDir,
    previousTabMarkdown,
    knownPlaces = [],
    secretsManifest,
    dryRun = false,
    now = new Date(),
    cadenceOptions,
  } = options;

  const nowDate = typeof now === 'string' ? new Date(now) : now;
  const cadence = evaluateSyncCadence(baseline, nowDate, cadenceOptions);
  const checkedAt = cadence.evaluatedAt;

  // Short-circuit post-trip cutoff BEFORE spawning any upstream Workspace CLI calls or writing files.
  if (cadence.status === 'TRIP_COMPLETED') {
    return {
      mode: 'sentinel',
      action: 'STOP_CRON_TRIP_COMPLETED',
      shouldCancelCron: true,
      shouldIngest: false,
      shouldShip: false,
      upstreamPolled: false,
      workingTreeMutated: false,
      checkedAt,
      cadence,
      syncReport: null,
      summary: `Trip sync window concluded at ${cadence.syncActiveUntil}; skipped upstream polling and requested standing cron cancellation.`,
      nextSteps: [
        'Call manage_task(Action="list") to locate the recurring Holiday Trip 2026 sync sentinel cron task ID.',
        'Call manage_task(Action="kill", TaskId="<sentinel-task-id>") to stop the standing cron cleanly.',
        'Post a brief trip-completed closure note to the user (zero repo files modified).',
      ],
    };
  }

  // Strictly read-only, redacted poll; omit syncStatePath and force updateTimestamp: false
  // so data/sync-state.json is NEVER mutated during sentinel polling.
  const syncReport = await runUpstreamSyncCheck({
    baseline,
    client,
    cacheDir,
    previousTabMarkdown,
    knownPlaces,
    secretsManifest,
    dryRun,
    updateTimestamp: false,
    redact: true,
    now: nowDate,
    cadenceOptions,
  });

  if (!syncReport.hasChanges) {
    const nextSteps: string[] = [
      'Leave data/sync-state.json and git working tree untouched (zero-churn no-op).',
      'Do not commit and do not run npm run ship.',
    ];
    if (syncReport.cadence.crossedPacificCalendarDay) {
      nextSteps.push(
        'Optional daily parity check (run at most once daily on the designated morning Pacific tick at `16:00Z` / `08:00 PT` while `cadence.crossedPacificCalendarDay === true`, not on every 2-hour tick): run read-only `npm run verify:drive -- --json` and `npm run verify:pages -- --json` and alert the user only if parity fails.',
      );
    }

    return {
      mode: 'sentinel',
      action: 'NOOP_UNCHANGED',
      shouldCancelCron: false,
      shouldIngest: false,
      shouldShip: false,
      upstreamPolled: true,
      workingTreeMutated: false,
      checkedAt: syncReport.checkedAt,
      cadence: syncReport.cadence,
      syncReport,
      summary: `Upstream Master Google Doc and Companion Doc remain unchanged at rev ${syncReport.liveHeadRevisionId} (0 tracked files modified).`,
      nextSteps,
    };
  }

  // Upstream CHANGED: persist redacted brief & report to gitignored .sync-cache/ unless dryRun is active,
  // while keeping data/sync-state.json untouched until semantic ingestion completes.
  const cacheWritten = Boolean(cacheDir && !dryRun);
  if (cacheDir && !dryRun) {
    mkdirSync(cacheDir, { recursive: true });
    const redactedBrief = formatChiefOfStaffSyncBrief(syncReport);
    writeFileSync(resolve(cacheDir, 'latest-sync-brief.md'), `${redactedBrief}\n`, 'utf8');
    writeFileSync(
      resolve(cacheDir, 'latest-sync-report.json'),
      `${JSON.stringify(syncReport, null, 2)}\n`,
      'utf8',
    );
  }

  const driftSummary =
    syncReport.driftReasons.length > 0
      ? syncReport.driftReasons.join('; ')
      : `rev ${syncReport.baselineHeadRevisionId} -> rev ${syncReport.liveHeadRevisionId}`;

  const summary = cacheWritten
    ? `Upstream drift detected (${driftSummary}); redacted diff written to .sync-cache/ — proceed with semantic ingestion and 4-step npm run ship.`
    : `Upstream drift detected (${driftSummary}); ${dryRun ? 'dry-run mode skipped .sync-cache/ writes' : 'cacheDir omitted so .sync-cache/ writes were skipped'} — re-run without --dry-run (with cacheDir) to persist redacted diffs before semantic ingestion and 4-step npm run ship.`;

  const inspectStep = cacheWritten
    ? 'Inspect `.sync-cache/latest-sync-brief.md`, `.sync-cache/latest-sync-report.json`, and strictly read-only upstream tabs (`gdocs readonly` / `gdrive readonly` ONLY).'
    : 'Inspect the redacted `syncReport` output above (no `.sync-cache/` files were written while `dryRun` is enabled or `cacheDir` is omitted) and strictly read-only upstream tabs (`gdocs readonly` / `gdrive readonly` ONLY).';

  return {
    mode: 'sentinel',
    action: 'INGEST_AND_SHIP',
    shouldCancelCron: false,
    shouldIngest: true,
    shouldShip: true,
    upstreamPolled: true,
    workingTreeMutated: false,
    checkedAt: syncReport.checkedAt,
    cadence: syncReport.cadence,
    syncReport,
    summary,
    nextSteps: [
      'Confirm `git status --porcelain` is clean before editing (abort and alert the user if unexpected local edits exist).',
      inspectStep,
      'Follow `docs/sentinel-runbook.md` (12-step ingestion checklist covering verified HTTPS Google Maps URLs, Taiwan Mandarin `zh-TW` with English proper names, `BookingVault` re-encryption, `data/sync-state.json`, and `wiki/` updates).',
      'Run `npm run check`, commit cleanly on `main`, execute 4-step `npm run ship`, and sync the `Holiday_Trip_Companion.html` chat preview artifact.',
    ],
  };
}

export function formatSentinelBrief(report: SentinelPollReport): string {
  const lines: string[] = [
    `# Project Sync Sentinel — ${report.action}`,
    '',
    `- **Checked At:** ${report.checkedAt}`,
    `- **Cadence Status:** \`${report.cadence.status}\` (window until \`${report.cadence.syncActiveUntil}\`)`,
    `- **Upstream Polled:** \`${String(report.upstreamPolled)}\``,
    `- **Working Tree Mutated:** \`${String(report.workingTreeMutated)}\``,
    `- **Flags:** \`shouldCancelCron=${String(report.shouldCancelCron)}\` | \`shouldIngest=${String(report.shouldIngest)}\` | \`shouldShip=${String(report.shouldShip)}\``,
    `- **Summary:** ${report.summary}`,
  ];

  if (report.nextSteps.length > 0) {
    lines.push('', '## Next Steps');
    for (const step of report.nextSteps) {
      lines.push(`- ${step}`);
    }
  }

  if (report.syncReport !== null && report.action === 'INGEST_AND_SHIP') {
    lines.push('', '---', '', formatChiefOfStaffSyncBrief(report.syncReport));
  }

  return lines.join('\n');
}
