import { execFileSync, spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { places, syncStateBaseline } from '../src/data/index.ts';
import {
  COMPANION_SMOKE_FREE_DOC_ID,
  MASTER_DOC_ID,
  ReadOnlyViolationError,
  assertReadOnlyWorkspaceCommand,
  createCliWorkspaceSyncClient,
  detectSensitiveVaultCategories,
  evaluateSyncCadence,
  executeReadOnlyWorkspaceCommand,
  formatChiefOfStaffSyncBrief,
  hasConfiguredSyncDocIds,
  parseSyncCliArgs,
  redactSensitiveSyncText,
  runUpstreamSyncCheck,
} from '../src/sync/index.ts';
import {
  type SecretsManifest,
  scanForSecretLeaks,
} from '../src/validation/secret-leak-scanner.ts';
import type { SyncState } from '../src/types/index.ts';

const tempDirs: string[] = [];

function makeTempDir(): string {
  const dir = mkdtempSync(join(tmpdir(), 'holiday-sync-test-'));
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

describe('Seam 1: Read-only Google Workspace CLI guardrail (assertReadOnlyWorkspaceCommand)', () => {
  it('permits allowlisted gdrive readonly and gdocs readonly commands targeting Master and Companion Docs', () => {
    expect(() =>
      assertReadOnlyWorkspaceCommand('gdrive', ['readonly', 'info', MASTER_DOC_ID, '--json']),
    ).not.toThrow();

    expect(() =>
      assertReadOnlyWorkspaceCommand('gdrive', [
        'readonly',
        'revisions',
        COMPANION_SMOKE_FREE_DOC_ID,
        '--json',
      ]),
    ).not.toThrow();

    expect(() =>
      assertReadOnlyWorkspaceCommand('gdrive', [
        'readonly',
        'list-comments',
        MASTER_DOC_ID,
        '--json',
      ]),
    ).not.toThrow();

    expect(() =>
      assertReadOnlyWorkspaceCommand('gdocs', ['readonly', 'list-tabs', MASTER_DOC_ID, '--json']),
    ).not.toThrow();

    expect(() =>
      assertReadOnlyWorkspaceCommand('gdocs', [
        'readonly',
        'read',
        MASTER_DOC_ID,
        '--tab',
        't.0',
        '--comments=false',
      ]),
    ).not.toThrow();
  });

  it.each([
    ['gdrive', ['mutate', 'update', MASTER_DOC_ID, '/tmp/payload.md']],
    ['gdrive', ['mutate', 'trash', MASTER_DOC_ID]],
    ['gdrive', ['mutate', 'share', COMPANION_SMOKE_FREE_DOC_ID, '--type', 'anyone']],
    ['gdrive', ['mutate', 'add-comment', MASTER_DOC_ID, 'Hello']],
    ['gdrive', ['mutate', 'reply-comment', MASTER_DOC_ID, 'doco.kJ4K7BKtuXFsDvENuWTLNA', 'Done']],
    ['gdrive', ['mutate', 'resolve-comment', MASTER_DOC_ID, 'doco.kJ4K7BKtuXFsDvENuWTLNA']],
    ['gdocs', ['mutate', 'write', MASTER_DOC_ID, '/tmp/text.txt']],
    ['gdocs', ['mutate', 'sed', MASTER_DOC_ID, '-e', 's/foo/bar/']],
    ['gdocs', ['mutate', 'import-md', '--update', MASTER_DOC_ID, 'file.md']],
    ['gdocs', ['mutate', 'create', '--title', 'Clone']],
    ['gdocs', ['mutate', 'delete', MASTER_DOC_ID, '--confirm']],
    ['gdocs', ['mutate', 'delete-doc', MASTER_DOC_ID]],
    ['gdocs', ['mutate', 'delete-comment', MASTER_DOC_ID, 'doco.kJ4K7BKtuXFsDvENuWTLNA']],
    ['gdocs', ['mutate', 'batch', MASTER_DOC_ID, '-f', 'ops.json']],
    ['gdocs', ['mutate', 'sync', MASTER_DOC_ID, 'local.md']],
    // Sneaky attempts passing mutating verbs inside readonly namespace or non-workspace binaries
    ['gdocs', ['readonly', 'sed', MASTER_DOC_ID]],
    ['gdocs', ['readonly', 'read', MASTER_DOC_ID, '--update']],
    ['gdrive', ['readonly', 'trash', MASTER_DOC_ID]],
    ['bash', ['-c', `gdrive readonly info ${MASTER_DOC_ID}`]],
  ])('rejects mutating or unauthorized command %s %j with ReadOnlyViolationError', (binary, args) => {
    expect(() => assertReadOnlyWorkspaceCommand(binary, args)).toThrow(ReadOnlyViolationError);
  });

  it.each([
    // Non-allowlisted synthetic document IDs
    ['gdrive', ['readonly', 'info', '1SyntheticSupersededDraftDocIdAlpha999999999', '--json']],
    ['gdocs', ['readonly', 'read', '1SyntheticSupersededDraftDocIdBeta8888888888', '--json']],
    // Missing document ID or global Drive listing
    ['gdrive', ['readonly', 'ls', '--json']],
    ['gdrive', ['readonly', 'search', '--name-contains', 'Holiday']],
    ['gdocs', ['readonly', 'read', '--json']],
  ])('rejects non-allowlisted or missing document IDs in %s %j', (binary, args) => {
    expect(() => assertReadOnlyWorkspaceCommand(binary, args)).toThrow(ReadOnlyViolationError);
  });

  it('prevents executeReadOnlyWorkspaceCommand from ever invoking the underlying process executor on violation', async () => {
    let spawned = false;
    await expect(
      executeReadOnlyWorkspaceCommand('gdocs', ['mutate', 'sed', MASTER_DOC_ID], async () => {
        spawned = true;
        return '{}';
      }),
    ).rejects.toThrow(ReadOnlyViolationError);
    expect(spawned).toBe(false);
  });
});

describe('Seam 2: Daily cadence, Pacific day rollover & 2027-01-03 horizon tracker (evaluateSyncCadence)', () => {
  const nov28NoonPstBaseline = {
    ...syncStateBaseline,
    lastCheckedAt: '2026-11-28T20:07:46.577Z', // 2026-11-28 12:07:46.577-08:00 (PST)
  };

  it('reports FRESH within the same Pacific calendar day and < 18-hour window', () => {
    // 2026-11-29T04:07:46.577Z === 2026-11-28 20:07:46.577-08:00 (still Nov 28 PST, 8h elapsed)
    const report = evaluateSyncCadence(nov28NoonPstBaseline, '2026-11-29T04:07:46.577Z');

    expect(report.status).toBe('FRESH');
    expect(report.shouldSyncNow).toBe(false);
    expect(report.crossedPacificCalendarDay).toBe(false);
    expect(report.ageHours).toBe(8);
    expect(report.maxAgeHours).toBe(18);
  });

  it('reports STALE_NEEDS_SYNC on Pacific calendar-day rollover even when < 18 hours elapsed', () => {
    // 2026-11-29T09:07:46.577Z === 2026-11-29 01:07:46.577-08:00 (Nov 29 PST, only 13h elapsed)
    const nextMorningPst = evaluateSyncCadence(nov28NoonPstBaseline, '2026-11-29T09:07:46.577Z');
    expect(nextMorningPst.status).toBe('STALE_NEEDS_SYNC');
    expect(nextMorningPst.shouldSyncNow).toBe(true);
    expect(nextMorningPst.ageHours).toBe(13);
    expect(nextMorningPst.crossedPacificCalendarDay).toBe(true);
  });

  it('reports STALE_NEEDS_SYNC when >= 18 hours have elapsed within the same Pacific calendar day, and through 2027-01-03', () => {
    // 2026-12-20 01:00 PST -> 2026-12-20 19:30 PST (same Pacific day, 18.5h elapsed)
    const sameDayOver18h = evaluateSyncCadence(
      { ...syncStateBaseline, lastCheckedAt: '2026-12-20T09:00:00.000Z' },
      '2026-12-21T03:30:00.000Z',
    );
    expect(sameDayOver18h.status).toBe('STALE_NEEDS_SYNC');
    expect(sameDayOver18h.shouldSyncNow).toBe(true);
    expect(sameDayOver18h.crossedPacificCalendarDay).toBe(false);
    expect(sameDayOver18h.ageHours).toBe(18.5);

    const afterVmResume = evaluateSyncCadence(nov28NoonPstBaseline, '2026-11-30T02:07:46.577Z');
    expect(afterVmResume.status).toBe('STALE_NEEDS_SYNC');
    expect(afterVmResume.shouldSyncNow).toBe(true);
    expect(afterVmResume.ageHours).toBe(30);
    expect(afterVmResume.crossedPacificCalendarDay).toBe(true);

    // Still inside active window at 2027-01-03T23:59:59-08:00 (inclusive)
    const onFinalSecond = evaluateSyncCadence(
      { ...syncStateBaseline, lastCheckedAt: '2027-01-02T12:00:00-08:00' },
      '2027-01-03T23:59:59-08:00',
    );
    expect(onFinalSecond.status).toBe('STALE_NEEDS_SYNC');
    expect(onFinalSecond.shouldSyncNow).toBe(true);
  });

  it('reports TRIP_COMPLETED cleanly once past syncActiveUntil (2027-01-03T23:59:59-08:00)', () => {
    const postTrip = evaluateSyncCadence(nov28NoonPstBaseline, '2027-01-04T00:00:00-08:00');

    expect(postTrip.status).toBe('TRIP_COMPLETED');
    expect(postTrip.shouldSyncNow).toBe(false);
    expect(postTrip.syncActiveUntil).toBe('2027-01-03T23:59:59-08:00');
  });
});

describe('Seam 3: Default secret redaction & BookingVault candidate detection (redactSensitiveSyncText)', () => {
  it('redacts confirmation codes, 13-digit eTickets, hotel rates, partner-badge notes, and private URLs while preserving Plus Codes and flight numbers', () => {
    const syntheticManifest: SecretsManifest = {
      confirmationCodes: ['WYNN8899AA'],
      eTickets: [['016', '77777', '88888'].join('')],
      dollarAmounts: [['$', '425', '.00'].join('')],
      corporateIdNotes: [['Google', 'Global', 'Partner', 'Rate'].join(' ')],
      privateUrls: [['https://mail', 'google', 'com/mail/#all/thread-abc'].join('.')],
    };

    const rawDiffText = [
      'Flight AS 718 / UA 1924 — PNR: K8M4P2, Conf #DTF-445566, Booking WYNN8899AA, FareHarbor #336738714',
      `eTicket ${['016', '77777', '88888'].join('')} and ${['297', '11111', '22222'].join('')}`,
      `Room rate ${['$', '425', '.00'].join('')} (${['$', '212', '/night'].join('')}) — bring ${['corporate', 'ID'].join(' ')} for ${['Google', 'Global', 'Partner', 'Rate'].join(' ')}`,
      `Links: ${['https://mail', 'google', 'com/mail/#all/thread-abc'].join('.')} | ${['https://keep', 'google', 'com/?note=flight'].join('.')} | ${['https://fareharbor.com/waivers?', 'booking', 'Uuid=99aa-bbcc'].join('')}`,
      'Keep intact: Antelope Canyon X Plus Code RM9R+XH Page, Arizona (https://www.google.com/maps/search/?api=1&query=RM9R%2BXH+Page%2C+Arizona)',
    ].join('\n');

    const categories = detectSensitiveVaultCategories(rawDiffText, {
      secretsManifest: syntheticManifest,
    });
    expect(categories).toContain('confirmation-code');
    expect(categories).toContain('eticket-13-digit');
    expect(categories).toContain('hotel-dollar-rate');
    expect(categories).toContain('corporate-id-note');
    expect(categories).toContain('private-gmail-url');
    expect(categories).toContain('private-keep-url');
    expect(categories).toContain('private-waiver-uuid');

    const redacted = redactSensitiveSyncText(rawDiffText, {
      secretsManifest: syntheticManifest,
    });

    expect(redacted).toContain('AS 718');
    expect(redacted).toContain('UA 1924');
    expect(redacted).toContain('RM9R+XH Page, Arizona');
    expect(redacted).not.toContain('K8M4P2');
    expect(redacted).not.toContain('DTF-445566');
    expect(redacted).not.toContain('WYNN8899AA');
    expect(redacted).not.toContain('336738714');

    const dir = makeTempDir();
    writeFileSync(join(dir, 'sync-brief.md'), redacted, 'utf8');
    const leakScan = scanForSecretLeaks([dir], syntheticManifest);
    expect(leakScan.clean).toBe(true);
    expect(leakScan.findings).toEqual([]);
  });

  it('redacts truncated Resy click tracking URLs and AMC-style Order # / bold Ticket Conf # codes structurally without leaking', () => {
    const resyClickUrl = `http://${['newsletter.resy.com', 'ls', 'click'].join('/')}?upn=u001.syntheticTokenEditedBy1Char`;
    const rawLine = [
      `| **Dune: Part Three** | AMC Town Square 18 | **Order \\#9988776655** / Ticket Conf \\#**0199887766** |`,
      `| **Wit & Wisdom** | [Manage Resy](${resyClickUrl}) | Order food ahead at 5040 W Spring Mountain Rd #4 |`,
    ].join('\n');

    const categories = detectSensitiveVaultCategories(rawLine);
    expect(categories).toContain('confirmation-code');
    expect(categories).toContain('private-booking-url');

    const redacted = redactSensitiveSyncText(rawLine);
    expect(redacted).not.toContain('9988776655');
    expect(redacted).not.toContain('0199887766');
    expect(redacted).not.toContain(['newsletter.resy.com', 'ls', 'click'].join('/'));
    expect(redacted).not.toContain('syntheticTokenEditedBy1Char');
    expect(redacted).toContain('Order food ahead at 5040 W Spring Mountain Rd #4');

    const dir = makeTempDir();
    writeFileSync(join(dir, 'sync-brief.md'), redacted, 'utf8');
    const leakScan = scanForSecretLeaks([dir]);
    expect(leakScan.clean).toBe(true);
    expect(leakScan.findings).toEqual([]);
  });

  it('redacts GoMuirWoods voucher/wallet/cancel URLs, Yelp reservation URLs, and Muir Woods barcode tokens structurally without leaking', () => {
    const mwPdfUrl = `https://${['gomuirwoods.com', 'site', 'reviewOrder'].join('/')}/?tuuid=11111111-2222-3333-4444-555555555555&template=1&uuid=aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeeee`;
    const mwWalletUrl = `https://${['gomuirwoods.com', 'parking', 'syntheticWalletToken12345'].join('/')}?uuid=aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeeee`;
    const mwCancelUrl = `https://${['gomuirwoods.com', 'muir', 'cancelToken'].join('/')}/?${['AceBarcode', '[barcode]='].join('')}987654321&Reservation[date_start]=01-01-2027`;
    const yelpResUrl = `https://www.${['yelp.com', 'reservations', 'le-garage-sausalito', 'confirmed', '99999999-8888-7777-6666-555555555555'].join('/')}`;
    const rawLine = [
      `| [**Muir Woods Parking Reservation**](https://gomuirwoods.com/) | **Barcode \\#987654321** ([PDF Voucher](${mwPdfUrl}) | [Wallet Pass](${mwWalletUrl}) | [Cancel](${mwCancelUrl})) |`,
      `| **Le Garage** | [Manage / Cancel Yelp](${yelpResUrl}) | (415) 332-5625 |`,
    ].join('\n');

    const categories = detectSensitiveVaultCategories(rawLine);
    expect(categories).toContain('private-booking-url');
    expect(categories).toContain('confirmation-code');

    const redacted = redactSensitiveSyncText(rawLine);
    expect(redacted).not.toContain('987654321');
    expect(redacted).not.toContain('11111111-2222-3333-4444-555555555555');
    expect(redacted).not.toContain('aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeeee');
    expect(redacted).not.toContain('99999999-8888-7777-6666-555555555555');
    expect(redacted).not.toContain('syntheticWalletToken12345');
    expect(redacted).not.toContain(['AceBarcode', '[barcode]='].join(''));
    expect(redacted).toContain('https://gomuirwoods.com/');
    expect(redacted).toContain('(415) 332-5625');

    const dir = makeTempDir();
    writeFileSync(join(dir, 'muir-yelp-sync-brief.md'), redacted, 'utf8');
    const leakScan = scanForSecretLeaks([dir]);
    expect(leakScan.clean).toBe(true);
    expect(leakScan.findings).toEqual([]);
  });

  it('redacts standalone 4-digit OpenTable confirmation codes like (#1234, 7, on-site) and \\#1234 while preserving flight numbers and 3-digit suite numbers', () => {
    const rawLine = [
      '| Fri, Dec 25 | Scout Bar & Grill Breakfast (#1234, 7, on-site) | Escaped \\#5678 |',
      '| Mon, Dec 21 | Southwest Airlines WN \\#4257 and WN #4257 | 5040 W Spring Mountain Rd #102 / Suite #1004 |',
    ].join('\n');

    const categories = detectSensitiveVaultCategories(rawLine);
    expect(categories).toContain('confirmation-code');

    const redacted = redactSensitiveSyncText(rawLine);
    expect(redacted).not.toContain('1234');
    expect(redacted).not.toContain('5678');
    expect(redacted).toContain('([REDACTED:CONFIRMATION], 7, on-site)');
    expect(redacted).toContain('Escaped [REDACTED:CONFIRMATION]');
    expect(redacted).toContain('WN \\#4257');
    expect(redacted).toContain('WN #4257');
    expect(redacted).toContain('#102');
    expect(redacted).toContain('Suite #1004');
  });

  it('redacts integer dollar Bilt/breakfast/spa credit strings like $60 Bilt credit and $60 Bilt breakfast cleanly without leaking', () => {
    const biltAmount = ['$', '60'].join('');
    const spaAmount = ['$', '100'].join('');
    const rawLine = [
      `| **Sun, Dec 20** | 8:30 AM Terrace Pointe Cafe (2; ${biltAmount} Bilt credit) • ${biltAmount} Bilt breakfast |`,
      `| **Mon, Dec 21** | 8:30 AM Tableau (2; ${biltAmount} breakfast credit) • ${spaAmount} spa credit |`,
    ].join('\n');

    const categories = detectSensitiveVaultCategories(rawLine);
    expect(categories).toContain('hotel-dollar-rate');

    const redacted = redactSensitiveSyncText(rawLine);
    expect(redacted).not.toContain(biltAmount);
    expect(redacted).not.toContain(spaAmount);
    expect(redacted).toContain('[REDACTED:RATE] Bilt credit');
    expect(redacted).toContain('[REDACTED:RATE] Bilt breakfast');
    expect(redacted).toContain('[REDACTED:RATE] breakfast credit');
    expect(redacted).toContain('[REDACTED:RATE] spa credit');

    const dir = makeTempDir();
    writeFileSync(join(dir, 'bilt-credit-sync-brief.md'), redacted, 'utf8');
    const leakScan = scanForSecretLeaks([dir], {
      confirmationCodes: [],
      eTickets: [],
      dollarAmounts: [biltAmount, spaAmount],
      corporateIdNotes: [],
      privateUrls: [],
    });
    expect(leakScan.clean).toBe(true);
    expect(leakScan.findings).toEqual([]);
  });
});

const rev221MockBaseline: SyncState = {
  ...syncStateBaseline,
  headRevisionId: '221',
  docsApiRevisionId:
    'AHj4eMRYKwsg7n7uskv1ASq61lHWyq2o93C0jaStoeh6wZG5xiXtoAcDUhH9w8cvXWLuPNK51uc-Pa-6Pf7Gy9xBJNArAH4TuM-TjHKKqg',
  modifiedTime: '2026-11-28T20:07:46.577Z',
  headContentRevisionModifiedTime: '2026-11-28T19:53:49.390Z',
  lastCheckedAt: '2026-11-28T20:07:46.577Z',
  contentSha256: '67195442da2c4ed5015c30065890141bf236c73127b58eeab338fa1aa18cc01f',
  tabs: [
    {
      tabId: 't.0',
      index: 0,
      title: 'Itinerary: Las Vegas, Zion & Sonoma',
      headingTitle: 'Holiday Itinerary: Las Vegas, Zion National Park & Sonoma',
      contentSha256: 'ec8b4529a549f7919bd98e91ad96fbaa2d1fa9d4427ea5d91dbc5d5138017415',
    },
    {
      tabId: 't.il0qhttz33gs',
      index: 1,
      title: 'Dining & Activity Guides',
      headingTitle: 'Dining, Sightseeing & Activity Guides: Las Vegas, Zion & Sonoma',
      contentSha256: 'f03a0455428aacdf71a1b29cdc717cb4b278997099abef6afc3ab01842dfd38b',
    },
  ],
  unresolvedComments: [
    {
      id: 'doco.kJ4K7BKtuXFsDvENuWTLNA',
      anchorId: 'kix.qhebhdh2xe4n',
      tabId: 't.il0qhttz33gs',
      quotedText: 'Zion Canyon Hot Springs',
      author: 'Shengfu Wang',
      createdTime: '2026-11-28T20:07:46.488Z',
      resolved: false,
      repliesCount: 0,
    },
  ],
};

function buildRev221MockExecutor(tabPayloads?: { readonly tab0?: string; readonly tab1?: string }) {
  const executedCommands: string[] = [];

  const executor = async (binary: 'gdrive' | 'gdocs', args: readonly string[]): Promise<string> => {
    executedCommands.push(`${binary} ${args.join(' ')}`);

    if (binary === 'gdrive' && args[1] === 'info' && args[2] === MASTER_DOC_ID) {
      return JSON.stringify({
        id: MASTER_DOC_ID,
        name: 'Holiday Itinerary: Las Vegas & Zion National Park',
        modifiedTime: '2026-11-28T20:07:46.577Z',
        shared: true,
      });
    }

    if (binary === 'gdrive' && args[1] === 'revisions' && args[2] === MASTER_DOC_ID) {
      return JSON.stringify([
        { id: '189', modifiedTime: '2026-11-28T04:56:18.189Z' },
        { id: '221', modifiedTime: '2026-11-28T19:53:49.390Z' },
      ]);
    }

    if (binary === 'gdrive' && args[1] === 'list-comments' && args[2] === MASTER_DOC_ID) {
      return JSON.stringify([
        {
          id: 'doco.kJ4K7BKtuXFsDvENuWTLNA',
          anchor: 'kix.qhebhdh2xe4n',
          author: { displayName: 'Shengfu Wang' },
          content: '@ariel@example.test @mom@example.test @polin@example.test',
          createdTime: '2026-11-28T20:07:46.488Z',
          modifiedTime: '2026-11-28T20:07:46.488Z',
          quotedFileContent: { value: 'Zion Canyon Hot Springs' },
        },
      ]);
    }

    if (binary === 'gdocs' && args[1] === 'list-tabs' && args[2] === MASTER_DOC_ID) {
      return JSON.stringify([
        { tabId: 't.0', title: 'Itinerary: Las Vegas, Zion & Sonoma', index: 0 },
        { tabId: 't.il0qhttz33gs', title: 'Dining & Activity Guides', index: 1 },
      ]);
    }

    if (binary === 'gdocs' && args[1] === 'read' && args[2] === MASTER_DOC_ID && args.includes('--json')) {
      return JSON.stringify({
        documentId: MASTER_DOC_ID,
        title: 'Holiday Itinerary: Las Vegas & Zion National Park',
        revisionId: rev221MockBaseline.docsApiRevisionId,
        tabs: [
          { tabProperties: { tabId: 't.0', title: 'Itinerary: Las Vegas, Zion & Sonoma', index: 0 } },
          { tabProperties: { tabId: 't.il0qhttz33gs', title: 'Dining & Activity Guides', index: 1 } },
        ],
      });
    }

    if (binary === 'gdocs' && args[1] === 'read' && args[2] === MASTER_DOC_ID && args.includes('t.0')) {
      return tabPayloads?.tab0 ?? '# Tab 0 Baseline\n';
    }

    if (
      binary === 'gdocs' &&
      args[1] === 'read' &&
      args[2] === MASTER_DOC_ID &&
      args.includes('t.il0qhttz33gs')
    ) {
      return tabPayloads?.tab1 ?? '# Tab 1 Baseline\n';
    }

    if (binary === 'gdrive' && args[1] === 'info' && args[2] === COMPANION_SMOKE_FREE_DOC_ID) {
      return JSON.stringify({
        id: COMPANION_SMOKE_FREE_DOC_ID,
        name: '拉斯維加斯 Park MGM 至 Aria 鼎泰豐無煙路線指南',
        modifiedTime: '2026-06-11T01:23:35.992Z',
      });
    }

    if (binary === 'gdrive' && args[1] === 'revisions' && args[2] === COMPANION_SMOKE_FREE_DOC_ID) {
      return JSON.stringify([
        { id: '1', modifiedTime: '2026-06-11T01:23:35.685Z' },
      ]);
    }

    throw new Error(`Unexpected CLI invocation in mock: ${binary} ${args.join(' ')}`);
  };

  return { executor, executedCommands };
}

describe('Seam 4: Unchanged baseline 221 detection, .sync-cache seeding & SyncState SHA-256 hydration', () => {
  it('reports UNCHANGED when upstream matches revision 221 and open comment doco.kJ4K7BKtuXFsDvENuWTLNA, leaving sync-state.json untouched in --dry-run and updating lastCheckedAt otherwise', async () => {
    const dir = makeTempDir();
    const syncStatePath = join(dir, 'sync-state.json');
    const fixedBaseline = {
      ...rev221MockBaseline,
      lastCheckedAt: '2026-11-28T20:07:46.577Z',
    };
    writeFileSync(syncStatePath, `${JSON.stringify(fixedBaseline, null, 2)}\n`, 'utf8');

    const { executor, executedCommands } = buildRev221MockExecutor();
    const client = createCliWorkspaceSyncClient(executor);

    const dryRunReport = await runUpstreamSyncCheck({
      baseline: fixedBaseline,
      client,
      syncStatePath,
      dryRun: true,
      now: '2026-11-29T16:00:00.000Z',
    });

    expect(dryRunReport.status).toBe('UNCHANGED');
    expect(dryRunReport.hasChanges).toBe(false);
    expect(dryRunReport.driftReasons).toEqual([]);
    expect(dryRunReport.commentDiffs).toEqual([]);
    expect(dryRunReport.tabDiffs).toEqual([]);
    expect(executedCommands.every((cmd) => cmd.includes(' readonly '))).toBe(true);

    const afterDryRunOnDisk = JSON.parse(readFileSync(syncStatePath, 'utf8')) as {
      lastCheckedAt: string;
    };
    expect(afterDryRunOnDisk.lastCheckedAt).toBe('2026-11-28T20:07:46.577Z');

    const liveUpdateReport = await runUpstreamSyncCheck({
      baseline: fixedBaseline,
      client,
      syncStatePath,
      dryRun: false,
      now: '2026-11-29T16:00:00.000Z',
    });

    expect(liveUpdateReport.status).toBe('UNCHANGED');
    expect(liveUpdateReport.updatedSyncStateTimestamp).toBe(true);
    const afterUpdateOnDisk = JSON.parse(readFileSync(syncStatePath, 'utf8')) as {
      headRevisionId: string;
      lastCheckedAt: string;
    };
    expect(afterUpdateOnDisk.headRevisionId).toBe('221');
    expect(afterUpdateOnDisk.lastCheckedAt).toBe('2026-11-29T16:00:00.000Z');
  });

  it('seeds .sync-cache baseline snapshots & hydrates real SHA-256 hashes on an UNCHANGED run, then diffs subsequent CHANGED runs with zero false-positive secret diffs', async () => {
    const dir = makeTempDir();
    const cacheDir = join(dir, '.sync-cache');
    const syncStatePath = join(dir, 'sync-state.json');

    const unhydratedBaseline = {
      ...rev221MockBaseline,
      lastCheckedAt: '2026-11-28T20:07:46.577Z',
      contentSha256: 'rev-221-placeholder',
      tabs: rev221MockBaseline.tabs.map((t) => ({ ...t, contentSha256: null })),
    };
    writeFileSync(syncStatePath, `${JSON.stringify(unhydratedBaseline, null, 2)}\n`, 'utf8');

    const rawRev221Tab0 = [
      '# Holiday Itinerary',
      '## Flights',
      `- AS 718 — Conf #K8M4P2, Fare ${['$', '210', '.00'].join('')}`,
      '## Dining',
      '- Sun Dec 27 · 6:00 PM: **Blossom** vs **Din Tai Fung** pending.',
    ].join('\n');
    const rawRev221Tab1 = '# Guides\n## Zion\n- **Zion Canyon Hot Springs**\n';

    const { executor } = buildRev221MockExecutor({
      tab0: rawRev221Tab0,
      tab1: rawRev221Tab1,
    });

    const seedReport = await runUpstreamSyncCheck({
      baseline: unhydratedBaseline,
      client: createCliWorkspaceSyncClient(executor),
      syncStatePath,
      cacheDir,
      dryRun: false,
      now: '2026-11-29T06:00:00.000Z',
    });

    expect(seedReport.status).toBe('UNCHANGED');
    expect(seedReport.snapshotFilesWritten.length).toBe(2);
    expect(scanForSecretLeaks([cacheDir]).clean).toBe(true);

    const hydratedOnDisk = JSON.parse(readFileSync(syncStatePath, 'utf8')) as {
      contentSha256: string;
      tabs: { contentSha256: string | null }[];
    };
    expect(hydratedOnDisk.contentSha256).toMatch(/^[a-f0-9]{64}$/);
    expect(hydratedOnDisk.tabs[0]?.contentSha256).toMatch(/^[a-f0-9]{64}$/);
    expect(hydratedOnDisk.tabs[1]?.contentSha256).toMatch(/^[a-f0-9]{64}$/);

    // Now simulate rev 222 where Flights line (with secret #K8M4P2) is UNCHANGED, and ONLY Dining changed!
    const rawRev222Tab0 = [
      '# Holiday Itinerary',
      '## Flights',
      `- AS 718 — Conf #K8M4P2, Fare ${['$', '210', '.00'].join('')}`,
      '## Dining',
      `- Sun Dec 27 · 6:00 PM: Confirmed **Din Tai Fung** — Conf #NEW-998877`,
    ].join('\n');

    const changedClient = createCliWorkspaceSyncClient(async (bin, args) => {
      if (bin === 'gdrive' && args[1] === 'info' && args[2] === MASTER_DOC_ID) {
        return JSON.stringify({
          id: MASTER_DOC_ID,
          name: 'Holiday Itinerary: Las Vegas & Zion National Park',
          modifiedTime: '2026-12-02T10:00:00.000Z',
          shared: true,
        });
      }
      if (bin === 'gdrive' && args[1] === 'revisions' && args[2] === MASTER_DOC_ID) {
        return JSON.stringify([{ id: '222', modifiedTime: '2026-12-02T10:00:00.000Z' }]);
      }
      if (bin === 'gdocs' && args[1] === 'read' && args[2] === MASTER_DOC_ID && args.includes('t.0')) {
        return rawRev222Tab0;
      }
      return executor(bin, args);
    });

    const hydratedState = JSON.parse(readFileSync(syncStatePath, 'utf8'));
    const diffReport = await runUpstreamSyncCheck({
      baseline: hydratedState,
      client: changedClient,
      cacheDir,
      knownPlaces: places,
      now: '2026-12-02T10:05:00.000Z',
    });

    expect(diffReport.status).toBe('CHANGED');
    const tab0Diff = diffReport.tabDiffs.find((t) => t.tabId === 't.0');
    // Unchanged "## Flights" section MUST NOT appear as a false-positive diff!
    expect(tab0Diff?.modifiedSections.map((s) => s.heading)).toEqual(['Dining']);
    expect(diffReport.vaultCandidates.some((v) => v.categories.includes('confirmation-code'))).toBe(
      true,
    );
    expect(scanForSecretLeaks([cacheDir]).clean).toBe(true);
  });

  it('recomputes stale combined contentSha256 from current tab digests on UNCHANGED runs even when tabs already have valid hashes and no tab fetch occurs', async () => {
    const dir = makeTempDir();
    const syncStatePath = join(dir, 'sync-state.json');

    const staleCombinedHash = '0'.repeat(64);
    const expectedCombinedHash = createHash('sha256')
      .update(
        rev221MockBaseline.tabs.map((t) => `${t.tabId}:${t.contentSha256 ?? ''}`).join('\n'),
        'utf8',
      )
      .digest('hex');
    expect(expectedCombinedHash).not.toBe(staleCombinedHash);

    const baselineWithStaleCombined: SyncState = {
      ...rev221MockBaseline,
      contentSha256: staleCombinedHash,
      lastCheckedAt: '2026-11-28T20:07:46.577Z',
    };
    writeFileSync(syncStatePath, `${JSON.stringify(baselineWithStaleCombined, null, 2)}\n`, 'utf8');

    const { executor } = buildRev221MockExecutor();
    const report = await runUpstreamSyncCheck({
      baseline: baselineWithStaleCombined,
      client: createCliWorkspaceSyncClient(executor),
      syncStatePath,
      dryRun: false,
      now: '2026-11-29T18:00:00.000Z',
    });

    expect(report.status).toBe('UNCHANGED');
    expect(report.updatedSyncStateTimestamp).toBe(true);

    const persisted = JSON.parse(readFileSync(syncStatePath, 'utf8')) as {
      contentSha256: string;
      lastCheckedAt: string;
    };
    expect(persisted.contentSha256).toBe(expectedCombinedHash);
    expect(persisted.lastCheckedAt).toBe('2026-11-29T18:00:00.000Z');
  });
});

describe('Seam 5: Revision bump, tab markdown diff, comment resolution/reply, snapshot export & Chief-of-Staff brief', () => {
  const baselineTab0 = [
    '# Holiday Itinerary: Las Vegas, Zion National Park & Sonoma',
    '',
    '## Section 4: Confirmed Dining Plan',
    '- Sun Dec 27 · 6:00 PM: **Blossom** vs **Din Tai Fung** overlap pending family decision.',
  ].join('\n');

  const baselineTab1 = [
    '# Dining, Sightseeing & Activity Guides: Las Vegas, Zion & Sonoma',
    '',
    '## Section 2: Zion Area Sights',
    '- **Zion Canyon Hot Springs** — family soak option in La Verkin.',
  ].join('\n');

  const updatedTab0 = [
    '# Holiday Itinerary: Las Vegas, Zion National Park & Sonoma',
    '',
    '## Section 4: Confirmed Dining Plan',
    `- Sun Dec 27 · 6:00 PM: Confirmed **Din Tai Fung** (cancelled Blossom) — Conf #DTF-778899, Deposit ${['$', '150', '.00'].join('')}, eTicket ${['016', '55555', '44444'].join('')}.`,
    '- Mon Dec 28 · 7:00 PM: Added **Oscars Steakhouse Downtown** for 7 guests (needs map link).',
  ].join('\n');

  const updatedTab1 = [
    '# Dining, Sightseeing & Activity Guides: Las Vegas, Zion & Sonoma',
    '',
    '## Section 2: Zion Area Sights',
    '- **Zion Canyon Hot Springs** — confirmed 4:00 PM soak after trail walk.',
    '- **Desert Pearl Bistro** — https://maps.apple.com/?q=Desert+Pearl+Bistro',
  ].join('\n');

  function buildRev222ChangedClient(options?: {
    commentResolved?: boolean;
    customTab0?: string;
    customTab1?: string;
  }) {
    const resolved = options?.commentResolved ?? true;
    return createCliWorkspaceSyncClient(async (binary, args) => {
      if (binary === 'gdrive' && args[1] === 'info' && args[2] === MASTER_DOC_ID) {
        return JSON.stringify({
          id: MASTER_DOC_ID,
          name: 'Holiday Itinerary: Las Vegas & Zion National Park',
          modifiedTime: '2026-12-01T18:30:00.000Z',
          shared: true,
        });
      }
      if (binary === 'gdrive' && args[1] === 'revisions' && args[2] === MASTER_DOC_ID) {
        return JSON.stringify([
          { id: '221', modifiedTime: '2026-11-28T19:53:49.390Z' },
          { id: '222', modifiedTime: '2026-12-01T18:25:00.000Z' },
        ]);
      }
      if (binary === 'gdrive' && args[1] === 'list-comments' && args[2] === MASTER_DOC_ID) {
        return JSON.stringify([
          {
            id: 'doco.kJ4K7BKtuXFsDvENuWTLNA',
            anchor: 'kix.qhebhdh2xe4n',
            author: { displayName: 'Shengfu Wang' },
            content: '@ariel@example.test @mom@example.test @polin@example.test',
            createdTime: '2026-11-28T20:07:46.488Z',
            modifiedTime: '2026-12-01T18:30:00.000Z',
            quotedFileContent: { value: 'Zion Canyon Hot Springs' },
            resolved,
            replies: [
              {
                id: 'reply-hot-springs-1',
                author: { displayName: 'Ariel Chen' },
                content: '4:00 PM works great for the kids — Conf #ZCHS-99112!',
                createdTime: '2026-12-01T18:29:50.000Z',
                ...(resolved ? { action: 'resolve' } : {}),
              },
            ],
          },
          {
            id: 'doco.NEW_SONOMA_COMMENT',
            anchor: 'kix.sonoma99',
            author: { displayName: 'Wanning TSENG' },
            content: 'Should we reserve Layla for Jan 1 brunch?',
            createdTime: '2026-12-01T18:28:00.000Z',
            modifiedTime: '2026-12-01T18:28:00.000Z',
            quotedFileContent: { value: 'Layla at MacArthur Place' },
            resolved: false,
          },
        ]);
      }
      if (binary === 'gdocs' && args[1] === 'list-tabs' && args[2] === MASTER_DOC_ID) {
        return JSON.stringify([
          { tabId: 't.0', title: 'Itinerary: Las Vegas, Zion & Sonoma', index: 0 },
          { tabId: 't.il0qhttz33gs', title: 'Dining & Activity Guides', index: 1 },
        ]);
      }
      if (binary === 'gdocs' && args[1] === 'read' && args[2] === MASTER_DOC_ID && args.includes('--json')) {
        return JSON.stringify({
          documentId: MASTER_DOC_ID,
          title: 'Holiday Itinerary: Las Vegas & Zion National Park',
          revisionId: 'AHj4eMR-rev-222',
          tabs: [
            { tabProperties: { tabId: 't.0', title: 'Itinerary: Las Vegas, Zion & Sonoma', index: 0 } },
            { tabProperties: { tabId: 't.il0qhttz33gs', title: 'Dining & Activity Guides', index: 1 } },
          ],
        });
      }
      if (binary === 'gdocs' && args[1] === 'read' && args[2] === MASTER_DOC_ID && args.includes('t.0')) {
        return options?.customTab0 ?? updatedTab0;
      }
      if (binary === 'gdocs' && args[1] === 'read' && args[2] === MASTER_DOC_ID && args.includes('t.il0qhttz33gs')) {
        return options?.customTab1 ?? updatedTab1;
      }
      if (binary === 'gdrive' && args[1] === 'info' && args[2] === COMPANION_SMOKE_FREE_DOC_ID) {
        return JSON.stringify({
          id: COMPANION_SMOKE_FREE_DOC_ID,
          name: '拉斯維加斯 Park MGM 至 Aria 鼎泰豐無煙路線指南',
          modifiedTime: '2026-06-11T01:23:35.992Z',
          shared: true, // Simulate owner enabling sharing!
        });
      }
      if (binary === 'gdrive' && args[1] === 'revisions' && args[2] === COMPANION_SMOKE_FREE_DOC_ID) {
        return JSON.stringify([{ id: '1', modifiedTime: '2026-06-11T01:23:35.685Z' }]);
      }
      throw new Error(`Unexpected CLI call: ${binary} ${args.join(' ')}`);
    });
  }

  it('exports snapshots to .sync-cache, computes section & comment diffs, flags candidate venues & vault items, and redacts secrets by default', async () => {
    const dir = makeTempDir();
    const cacheDir = join(dir, '.sync-cache');

    const report = await runUpstreamSyncCheck({
      baseline: rev221MockBaseline,
      client: buildRev222ChangedClient({ commentResolved: true }),
      cacheDir,
      previousTabMarkdown: {
        't.0': baselineTab0,
        't.il0qhttz33gs': baselineTab1,
      },
      knownPlaces: places,
      now: '2026-12-01T19:00:00.000Z',
    });

    expect(report.status).toBe('CHANGED');
    expect(report.hasChanges).toBe(true);
    expect(report.liveHeadRevisionId).toBe('222');
    expect(report.snapshotFilesWritten.length).toBe(2);
    for (const snapPath of report.snapshotFilesWritten) {
      expect(existsSync(snapPath)).toBe(true);
    }

    // Comment diffs: doco.kJ4K7BKtuXFsDvENuWTLNA resolved with 1 reply + new Sonoma comment
    const hotSpringsDiff = report.commentDiffs.find(
      (c) => c.commentId === 'doco.kJ4K7BKtuXFsDvENuWTLNA',
    );
    expect(hotSpringsDiff?.changeType).toBe('resolved');
    expect(hotSpringsDiff?.currentRepliesCount).toBe(1);
    expect(hotSpringsDiff?.latestReplySummary).toContain('[REDACTED:CONFIRMATION]');
    expect(hotSpringsDiff?.latestReplySummary).not.toContain('ZCHS-99112');

    const newCommentDiff = report.commentDiffs.find(
      (c) => c.commentId === 'doco.NEW_SONOMA_COMMENT',
    );
    expect(newCommentDiff?.changeType).toBe('added');

    // Companion doc sharing change detected
    expect(report.companionDocDiffs).toHaveLength(1);
    expect(report.companionDocDiffs[0]?.currentShared).toBe(true);

    // Candidate new venues (Oscars Steakhouse Downtown lacks Google Maps; Desert Pearl Bistro has Apple Maps hazard)
    const oscars = report.candidateNewVenues.find((v) => v.name === 'Oscars Steakhouse Downtown');
    expect(oscars).toBeDefined();
    expect(oscars?.hasGoogleMapsUrlInDoc).toBe(false);

    const desertPearl = report.candidateNewVenues.find((v) => v.name === 'Desert Pearl Bistro');
    expect(desertPearl?.appleMapsHazardDetected).toBe(true);

    // Vault candidates detected & redacted
    expect(report.vaultCandidates.length).toBeGreaterThan(0);
    expect(report.vaultCandidates[0]?.categories).toEqual(
      expect.arrayContaining(['confirmation-code', 'eticket-13-digit', 'hotel-dollar-rate']),
    );

    // Structured Chief-of-Staff brief contains zero leaked secrets and points to npm run ship
    const brief = formatChiefOfStaffSyncBrief(report);
    expect(brief).toContain('CHANGED');
    expect(brief).toContain('Oscars Steakhouse Downtown');
    expect(brief).toContain('doco.kJ4K7BKtuXFsDvENuWTLNA');
    expect(brief).toContain('npm run ship');
    expect(brief).not.toContain('DTF-778899');
    expect(brief).not.toContain('ZCHS-99112');

    const briefPath = join(cacheDir, 'sync-brief.md');
    writeFileSync(briefPath, brief, 'utf8');
    const leakScan = scanForSecretLeaks([cacheDir]);
    expect(leakScan.clean).toBe(true);
    expect(leakScan.findings).toEqual([]);
  });

  it('never leaks markdown-escaped bold confirmation codes (**\\#...**) or bold dollar totals (**$...**) into candidateNewVenues or formatted briefs', async () => {
    const dir = makeTempDir();
    const cacheDir = join(dir, '.sync-cache');

    const escapedConfCode = '99887766';
    const dollarTotal = ['$', '543', '.21'].join('');
    const boldEscapedConfSpan = `**\\#${escapedConfCode}**`;
    const boldDollarSpan = `**${dollarTotal}**`;

    const syntheticManifest: SecretsManifest = {
      confirmationCodes: [`#${escapedConfCode}`, escapedConfCode],
      eTickets: [],
      dollarAmounts: [dollarTotal],
      corporateIdNotes: [],
      privateUrls: [],
    };

    const hotelDiffTab0 = [
      '# Holiday Itinerary: Las Vegas, Zion National Park & Sonoma',
      '',
      '## Section 2: Confirmed Hotels',
      `| Room 2 | **The Reserve at Park MGM** | ${boldEscapedConfSpan} | ${boldDollarSpan} (Pet fee removed Nov 30) |`,
      `| Extra Stop | **Sunset Desert Bakery** | ${boldEscapedConfSpan} | ${boldDollarSpan} |`,
    ].join('\n');

    const report = await runUpstreamSyncCheck({
      baseline: rev221MockBaseline,
      client: buildRev222ChangedClient({
        commentResolved: true,
        customTab0: hotelDiffTab0,
        customTab1: baselineTab1,
      }),
      cacheDir,
      previousTabMarkdown: {
        't.0': baselineTab0,
        't.il0qhttz33gs': baselineTab1,
      },
      knownPlaces: places,
      secretsManifest: syntheticManifest,
      now: '2026-12-01T19:00:00.000Z',
    });

    const candidateNames = report.candidateNewVenues.map((v) => v.name);
    expect(candidateNames).toContain('Sunset Desert Bakery');
    expect(candidateNames.some((n) => n.includes(escapedConfCode))).toBe(false);
    expect(candidateNames.some((n) => n.includes(dollarTotal) || n.includes('543'))).toBe(false);

    const brief = formatChiefOfStaffSyncBrief(report);
    expect(brief).toContain('Sunset Desert Bakery');
    expect(brief).not.toContain(escapedConfCode);
    expect(brief).not.toContain(dollarTotal);

    writeFileSync(join(cacheDir, 'latest-sync-brief.md'), `${brief}\n`, 'utf8');
    writeFileSync(
      join(cacheDir, 'latest-sync-report.json'),
      `${JSON.stringify(report, null, 2)}\n`,
      'utf8',
    );

    const leakScan = scanForSecretLeaks([cacheDir], syntheticManifest);
    expect(leakScan.findings).toEqual([]);
    expect(leakScan.clean).toBe(true);
  });

  it('detects unresolved reply updates on doco.kJ4K7BKtuXFsDvENuWTLNA and honors redact: false (--no-redact) for local terminal inspection', async () => {
    const report = await runUpstreamSyncCheck({
      baseline: rev221MockBaseline,
      client: buildRev222ChangedClient({ commentResolved: false }),
      previousTabMarkdown: {
        't.0': baselineTab0,
        't.il0qhttz33gs': baselineTab1,
      },
      knownPlaces: places,
      redact: false,
      now: '2026-12-01T19:00:00.000Z',
    });

    const hotSpringsDiff = report.commentDiffs.find(
      (c) => c.commentId === 'doco.kJ4K7BKtuXFsDvENuWTLNA',
    );
    expect(hotSpringsDiff?.changeType).toBe('replied');
    expect(hotSpringsDiff?.resolved).toBe(false);
    expect(hotSpringsDiff?.latestReplySummary).toContain('ZCHS-99112');

    const briefUnredacted = formatChiefOfStaffSyncBrief(report);
    expect(briefUnredacted).toContain('DTF-778899');
  });
});

describe('Seam 6: CLI flag parsing & safety defaults (parseSyncCliArgs)', () => {
  it('enables secret redaction and timestamp updates by default, and parses --json, --dry-run, --check-cadence, --publish-drive, and --no-redact', () => {
    const defaults = parseSyncCliArgs([]);
    expect(defaults.redact).toBe(true);
    expect(defaults.dryRun).toBe(false);
    expect(defaults.json).toBe(false);
    expect(defaults.checkCadenceOnly).toBe(false);
    expect(defaults.updateTimestamp).toBe(true);
    expect(defaults.publishDrive).toBe(false);
    expect(defaults.maxAgeHours).toBe(18);

    const custom = parseSyncCliArgs([
      '--dry-run',
      '--json',
      '--check-cadence',
      '--publish-drive',
      '--max-age-hours',
      '12',
      '--now',
      '2026-12-20T16:00:00Z',
    ]);
    expect(custom.dryRun).toBe(true);
    expect(custom.json).toBe(true);
    expect(custom.checkCadenceOnly).toBe(true);
    expect(custom.publishDrive).toBe(true);
    expect(custom.maxAgeHours).toBe(12);
    expect(custom.now).toBe('2026-12-20T16:00:00Z');

    const localUnredacted = parseSyncCliArgs(['--no-redact'], { ciEnv: false });
    expect(localUnredacted.redact).toBe(false);

    expect(() => parseSyncCliArgs(['--no-redact'], { ciEnv: true })).toThrow(/CI/);
    expect(() => parseSyncCliArgs(['--unknown-flag'])).toThrow(/Unknown flag/);
  });
});

function isLiveWorkspaceCliAuthenticated(): boolean {
  if (process.env['GITHUB_ACTIONS'] === 'true') {
    return false;
  }
  const gdriveRes = spawnSync('gdrive', ['auth', 'status'], {
    encoding: 'utf8',
    timeout: 5000,
  });
  const gdocsRes = spawnSync('gdocs', ['auth', 'status'], {
    encoding: 'utf8',
    timeout: 5000,
  });
  const gdriveOut = `${gdriveRes.stdout ?? ''}${gdriveRes.stderr ?? ''}`;
  const gdocsOut = `${gdocsRes.stdout ?? ''}${gdocsRes.stderr ?? ''}`;
  return (
    gdriveRes.status === 0 &&
    gdocsRes.status === 0 &&
    gdriveOut.includes('Logged in') &&
    gdocsOut.includes('Logged in')
  );
}

const REPO_ROOT_FOR_TEST = resolve(import.meta.dirname, '..');
const LIVE_WORKSPACE_READY = isLiveWorkspaceCliAuthenticated();

describe('Seam 7: End-to-end CLI execution (scripts/sync-check.ts)', () => {
  it('runs --check-cadence --json via scripts/sync-check.ts across fresh, stale, and post-2027-01-03 timestamps', () => {
    const staleRaw = execFileSync(
      process.execPath,
      [
        '--import',
        'tsx',
        resolve(REPO_ROOT_FOR_TEST, 'scripts/sync-check.ts'),
        '--check-cadence',
        '--json',
        '--now',
        '2027-01-03T12:00:00-08:00',
      ],
      { cwd: REPO_ROOT_FOR_TEST, encoding: 'utf8' },
    );
    const staleParsed = JSON.parse(staleRaw) as { status: string; shouldSyncNow: boolean };
    expect(staleParsed.status).toBe('STALE_NEEDS_SYNC');
    expect(staleParsed.shouldSyncNow).toBe(true);

    const completedRaw = execFileSync(
      process.execPath,
      [
        '--import',
        'tsx',
        resolve(REPO_ROOT_FOR_TEST, 'scripts/sync-check.ts'),
        '--check-cadence',
        '--json',
        '--now',
        '2027-01-05T12:00:00-08:00',
      ],
      { cwd: REPO_ROOT_FOR_TEST, encoding: 'utf8' },
    );
    const completedParsed = JSON.parse(completedRaw) as { status: string; shouldSyncNow: boolean };
    expect(completedParsed.status).toBe('TRIP_COMPLETED');
    expect(completedParsed.shouldSyncNow).toBe(false);
  });

  it.skipIf(!LIVE_WORKSPACE_READY || !hasConfiguredSyncDocIds())(
    'executes live read-only sync --dry-run --json against Master Itinerary Google Doc (MASTER_DOC_ID in .env) without mutating sync-state.json',
    () => {
      const syncStateFile = resolve(REPO_ROOT_FOR_TEST, 'data/sync-state.json');
      const beforeBytes = readFileSync(syncStateFile, 'utf8');

      const stdout = execFileSync(
        process.execPath,
        [
          '--import',
          'tsx',
          resolve(REPO_ROOT_FOR_TEST, 'scripts/sync-check.ts'),
          '--dry-run',
          '--skip-gates',
          '--json',
        ],
        {
          cwd: REPO_ROOT_FOR_TEST,
          encoding: 'utf8',
          timeout: 25_000,
        },
      );

      const afterBytes = readFileSync(syncStateFile, 'utf8');
      expect(afterBytes).toBe(beforeBytes);

      const report = JSON.parse(stdout) as {
        status: string;
        dryRun: boolean;
        redacted: boolean;
        liveHeadRevisionId: string;
      };
      expect(['UNCHANGED', 'CHANGED']).toContain(report.status);
      expect(report.dryRun).toBe(true);
      expect(report.redacted).toBe(true);
      expect(Number(report.liveHeadRevisionId)).toBeGreaterThanOrEqual(221);
    },
    30_000,
  );
});
