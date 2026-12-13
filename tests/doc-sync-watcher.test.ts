import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import vm from 'node:vm';
import { describe, expect, it } from 'vitest';
import { scanForSecretLeaks } from '../src/validation/index.ts';

const REPO_ROOT = resolve(import.meta.dirname, '..');
const WATCHER_SCRIPT_PATH = resolve(REPO_ROOT, 'scripts/google-apps-script/doc-sync-watcher.gs');
const WATCHER_SOURCE = readFileSync(WATCHER_SCRIPT_PATH, 'utf8');

interface MockTrigger {
  readonly id: string;
  readonly handlerFunction: string;
  readonly intervalMinutes: number | null;
  getHandlerFunction(): string;
}

interface SentEmail {
  readonly to: string;
  readonly subject: string;
  readonly body: string;
}

interface HarnessOptions {
  readonly activeDocId?: string | null;
  readonly initialProperties?: Readonly<Record<string, string>>;
  readonly initialTriggers?: readonly { readonly id: string; readonly handlerFunction: string }[];
  readonly fileTitle?: string;
  readonly fileUrl?: string;
  readonly lastUpdatedIso?: string;
  readonly ownerEmail?: string;
  readonly nowIso?: string;
}

interface WatcherApi {
  readonly resolveTargetDocId: () => string;
  readonly installWatcher: () => Record<string, unknown>;
  readonly uninstallWatcher: () => Record<string, unknown>;
  readonly checkMasterDocForSync: () => Record<string, unknown>;
  readonly testSendNotification: () => Record<string, unknown>;
}

interface WatcherHarness {
  readonly api: WatcherApi;
  readonly properties: Map<string, string>;
  readonly triggers: MockTrigger[];
  readonly sentEmails: SentEmail[];
  readonly logs: string[];
  readonly driveLookupIds: string[];
  setLastUpdatedIso(iso: string): void;
  setNowIso(iso: string): void;
}

function formatPacificMockDate(date: Date, timeZone: string): string {
  const formatter = new Intl.DateTimeFormat('en-US', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
    timeZoneName: 'short',
  });
  const parts = formatter.formatToParts(date);
  const pick = (type: Intl.DateTimeFormatPartTypes): string =>
    parts.find((part) => part.type === type)?.value ?? '';
  return `${pick('year')}-${pick('month')}-${pick('day')} ${pick('hour')}:${pick('minute')}:${pick('second')} ${pick('timeZoneName')}`;
}

function assertWatcherRecord(value: unknown, label: string): Record<string, unknown> {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    throw new Error(`Expected object return value from ${label}.`);
  }
  const result: Record<string, unknown> = {};
  for (const [key, entry] of Object.entries(value)) {
    result[key] = entry;
  }
  return result;
}

function createWatcherHarness(options: HarnessOptions = {}): WatcherHarness {
  const properties = new Map<string, string>(Object.entries(options.initialProperties ?? {}));
  const triggers: MockTrigger[] = (options.initialTriggers ?? []).map((seed) => ({
    id: seed.id,
    handlerFunction: seed.handlerFunction,
    intervalMinutes: null,
    getHandlerFunction: () => seed.handlerFunction,
  }));
  const sentEmails: SentEmail[] = [];
  const logs: string[] = [];
  const driveLookupIds: string[] = [];

  const activeDocId = options.activeDocId === undefined ? 'mock-bound-doc-id' : options.activeDocId;
  const fileTitle = options.fileTitle ?? 'Holiday Trip 2026 Master Itinerary';
  const fileUrl = options.fileUrl ?? 'https://example.invalid/mock-master-doc';
  const ownerEmail = options.ownerEmail ?? 'trip-owner@example.test';
  let currentLastUpdatedIso = options.lastUpdatedIso ?? '2026-12-13T18:00:00.000Z';
  let currentNowMs = Date.parse(options.nowIso ?? '2026-12-13T18:30:00.000Z');
  let triggerCounter = 0;

  const MockDate = Object.assign(
    function MockDateConstructor(...args: readonly unknown[]): Date {
      if (args.length === 0) {
        return new Date(currentNowMs);
      }
      if (args.length === 1 && (typeof args[0] === 'string' || typeof args[0] === 'number')) {
        return new Date(args[0]);
      }
      return new Date(currentNowMs);
    },
    {
      now: (): number => currentNowMs,
      parse: (value: string): number => Date.parse(value),
      UTC: Date.UTC,
    },
  );

  const scriptPropertiesApi = {
    getProperty(key: string): string | null {
      return properties.get(key) ?? null;
    },
    setProperty(key: string, value: string): void {
      properties.set(key, value);
    },
    deleteProperty(key: string): void {
      properties.delete(key);
    },
  };

  const sandbox: Record<string, unknown> = {
    Date: MockDate,
    Logger: {
      log(message: unknown): void {
        logs.push(String(message));
      },
    },
    DocumentApp: {
      getActiveDocument(): { getId(): string } | null {
        if (activeDocId === null) {
          return null;
        }
        return {
          getId: () => activeDocId,
        };
      },
    },
    DriveApp: {
      getFileById(id: string) {
        driveLookupIds.push(id);
        return {
          getLastUpdated: () => new Date(currentLastUpdatedIso),
          getName: () => fileTitle,
          getUrl: () => fileUrl,
        };
      },
    },
    PropertiesService: {
      getScriptProperties: () => scriptPropertiesApi,
    },
    ScriptApp: {
      getProjectTriggers: () => [...triggers],
      deleteTrigger(target: MockTrigger): void {
        const index = triggers.findIndex((entry) => entry.id === target.id);
        if (index >= 0) {
          triggers.splice(index, 1);
        }
      },
      newTrigger(handlerFunction: string) {
        let intervalMinutes: number | null = null;
        return {
          timeBased() {
            return {
              everyMinutes(minutes: number) {
                intervalMinutes = minutes;
                return {
                  create(): MockTrigger {
                    triggerCounter += 1;
                    const created: MockTrigger = {
                      id: `trigger-${triggerCounter}`,
                      handlerFunction,
                      intervalMinutes,
                      getHandlerFunction: () => handlerFunction,
                    };
                    triggers.push(created);
                    return created;
                  },
                };
              },
            };
          },
        };
      },
    },
    Session: {
      getEffectiveUser: () => ({
        getEmail: () => ownerEmail,
      }),
    },
    MailApp: {
      sendEmail(payload: { readonly to: string; readonly subject: string; readonly body: string }): void {
        sentEmails.push({
          to: payload.to,
          subject: payload.subject,
          body: payload.body,
        });
      },
    },
    Utilities: {
      formatDate(date: Date, timeZone: string, _format: string): string {
        return formatPacificMockDate(date, timeZone);
      },
    },
  };

  const context = vm.createContext(sandbox);
  vm.runInContext(WATCHER_SOURCE, context, {
    filename: 'doc-sync-watcher.gs',
  });

  const invoke = (fnName: string): unknown => {
    const candidate = context[fnName];
    if (typeof candidate !== 'function') {
      throw new Error(`Expected global Apps Script function "${fnName}" to be defined.`);
    }
    return candidate();
  };

  const api: WatcherApi = {
    resolveTargetDocId: () => {
      const value = invoke('resolveTargetDocId');
      if (typeof value !== 'string') {
        throw new Error('Expected resolveTargetDocId() to return a string.');
      }
      return value;
    },
    installWatcher: () => assertWatcherRecord(invoke('installWatcher'), 'installWatcher'),
    uninstallWatcher: () => assertWatcherRecord(invoke('uninstallWatcher'), 'uninstallWatcher'),
    checkMasterDocForSync: () =>
      assertWatcherRecord(invoke('checkMasterDocForSync'), 'checkMasterDocForSync'),
    testSendNotification: () =>
      assertWatcherRecord(invoke('testSendNotification'), 'testSendNotification'),
  };

  return {
    api,
    properties,
    triggers,
    sentEmails,
    logs,
    driveLookupIds,
    setLastUpdatedIso(iso: string): void {
      currentLastUpdatedIso = iso;
    },
    setNowIso(iso: string): void {
      currentNowMs = Date.parse(iso);
    },
  };
}

describe('Google Apps Script Master Doc sync watcher (doc-sync-watcher.gs)', () => {
  it('installWatcher resolves container-bound Doc ID, deduplicates old triggers, seeds LAST_SEEN_UPDATED_ISO, and registers a 15-minute trigger', () => {
    const harness = createWatcherHarness({
      activeDocId: 'bound-master-doc-id',
      lastUpdatedIso: '2026-12-13T18:05:00.000Z',
      initialTriggers: [
        { id: 'old-watcher-1', handlerFunction: 'checkMasterDocForSync' },
        { id: 'old-watcher-2', handlerFunction: 'checkMasterDocForSync' },
        { id: 'unrelated-trigger', handlerFunction: 'someOtherHandler' },
      ],
    });

    const installResult = harness.api.installWatcher();

    expect(installResult['status']).toBe('INSTALLED');
    expect(installResult['docId']).toBe('bound-master-doc-id');
    expect(installResult['checkIntervalMinutes']).toBe(15);
    expect(harness.driveLookupIds).toEqual(['bound-master-doc-id']);
    expect(harness.properties.get('LAST_SEEN_UPDATED_ISO')).toBe('2026-12-13T18:05:00.000Z');
    expect(harness.sentEmails).toHaveLength(0);

    const watcherTriggers = harness.triggers.filter(
      (trigger) => trigger.handlerFunction === 'checkMasterDocForSync',
    );
    expect(watcherTriggers).toHaveLength(1);
    expect(watcherTriggers[0]?.intervalMinutes).toBe(15);

    // Unrelated project triggers remain untouched
    expect(harness.triggers.some((trigger) => trigger.handlerFunction === 'someOtherHandler')).toBe(
      true,
    );

    const logOutput = harness.logs.join('\n');
    expect(logOutput).toContain('Holiday Trip 2026 Master Itinerary');
    expect(logOutput).toContain('15 minutes');
    expect(logOutput).toContain('2027-01-03 23:59 PT');
    expect(logOutput).toContain('trip-owner@example.test');
  });

  it('checkMasterDocForSync returns UNCHANGED and sends 0 emails when getLastUpdated() has not changed', () => {
    const harness = createWatcherHarness({
      lastUpdatedIso: '2026-12-13T18:05:00.000Z',
      nowIso: '2026-12-13T18:20:00.000Z',
    });

    harness.api.installWatcher();
    const tick = harness.api.checkMasterDocForSync();

    expect(tick).toEqual({
      status: 'UNCHANGED',
      updatedIso: '2026-12-13T18:05:00.000Z',
    });
    expect(harness.sentEmails).toHaveLength(0);
  });

  it('checkMasterDocForSync sends exactly 1 email when getLastUpdated() advances and 0 duplicate emails on repeat ticks', () => {
    const harness = createWatcherHarness({
      lastUpdatedIso: '2026-12-13T18:05:00.000Z',
      nowIso: '2026-12-13T18:20:00.000Z',
    });

    harness.api.installWatcher();

    // Advance upstream Doc timestamp
    harness.setLastUpdatedIso('2026-12-13T19:15:30.000Z');
    harness.setNowIso('2026-12-13T19:30:00.000Z');

    const firstTick = harness.api.checkMasterDocForSync();
    expect(firstTick).toEqual({
      status: 'NOTIFIED',
      updatedIso: '2026-12-13T19:15:30.000Z',
    });
    expect(harness.sentEmails).toHaveLength(1);
    expect(harness.properties.get('LAST_SEEN_UPDATED_ISO')).toBe('2026-12-13T19:15:30.000Z');
    expect(harness.properties.get('LAST_NOTIFIED_UPDATED_ISO')).toBe('2026-12-13T19:15:30.000Z');

    const email = harness.sentEmails[0];
    expect(email?.to).toBe('trip-owner@example.test');
    expect(email?.subject).toBe('[Wang Family Trip 2026] Base Doc Updated — Reply "sync" to Publish');
    expect(email?.body).toContain('Holiday Trip 2026 Master Itinerary');
    expect(email?.body).toContain('2026-12-13 11:15:30 PST');
    expect(email?.body).toContain('https://example.invalid/mock-master-doc');
    expect(email?.body).toContain('https://shengfuwang-droid.github.io/holiday-trip-2026/');
    expect(email?.body).toContain(
      'Open your Antigravity Holiday Trip 2026 chat and reply "sync" to ingest changes and publish to GitHub Pages & Google Drive.',
    );

    // Second tick at the same timestamp sends 0 duplicate emails
    const secondTick = harness.api.checkMasterDocForSync();
    expect(secondTick).toEqual({
      status: 'UNCHANGED',
      updatedIso: '2026-12-13T19:15:30.000Z',
    });
    expect(harness.sentEmails).toHaveLength(1);

    // Even if LAST_SEEN_UPDATED_ISO were reset while LAST_NOTIFIED_UPDATED_ISO matches, still 0 duplicates
    harness.properties.set('LAST_SEEN_UPDATED_ISO', '2026-12-13T18:05:00.000Z');
    const dedupTick = harness.api.checkMasterDocForSync();
    expect(dedupTick).toEqual({
      status: 'UNCHANGED',
      updatedIso: '2026-12-13T19:15:30.000Z',
    });
    expect(harness.sentEmails).toHaveLength(1);
  });

  it('checkMasterDocForSync auto-uninstalls all watcher triggers and sends 1 closure notice after 2027-01-03T23:59:59-08:00', () => {
    const harness = createWatcherHarness({
      lastUpdatedIso: '2027-01-02T20:00:00.000Z',
      nowIso: '2027-01-03T23:59:59-08:00',
    });

    harness.api.installWatcher();
    expect(
      harness.triggers.filter((trigger) => trigger.handlerFunction === 'checkMasterDocForSync'),
    ).toHaveLength(1);

    // 1 second past trip end cutoff (2027-01-04 00:00:00 PT)
    harness.setNowIso('2027-01-04T00:00:00-08:00');
    const result = harness.api.checkMasterDocForSync();

    expect(result).toEqual({ status: 'STOPPED_TRIP_COMPLETED' });
    expect(
      harness.triggers.filter((trigger) => trigger.handlerFunction === 'checkMasterDocForSync'),
    ).toHaveLength(0);
    expect(harness.properties.has('LAST_SEEN_UPDATED_ISO')).toBe(false);
    expect(harness.properties.has('LAST_NOTIFIED_UPDATED_ISO')).toBe(false);
    expect(harness.sentEmails).toHaveLength(1);
    expect(harness.sentEmails[0]?.to).toBe('trip-owner@example.test');
    expect(harness.sentEmails[0]?.body).toContain(
      'Holiday Trip 2026 sync watcher automatically disabled after Jan 3, 2027',
    );
  });

  it('resolves MASTER_DOC_ID from ScriptProperties in standalone mode when DocumentApp.getActiveDocument() returns null', () => {
    const standaloneHarness = createWatcherHarness({
      activeDocId: null,
      initialProperties: {
        MASTER_DOC_ID: 'standalone-configured-doc-id',
      },
      lastUpdatedIso: '2026-12-14T16:00:00.000Z',
    });

    expect(standaloneHarness.api.resolveTargetDocId()).toBe('standalone-configured-doc-id');

    const installResult = standaloneHarness.api.installWatcher();
    expect(installResult['docId']).toBe('standalone-configured-doc-id');
    expect(standaloneHarness.driveLookupIds).toEqual(['standalone-configured-doc-id']);

    // uninstallWatcher preserves MASTER_DOC_ID for standalone re-installation
    standaloneHarness.api.uninstallWatcher();
    expect(standaloneHarness.properties.get('MASTER_DOC_ID')).toBe('standalone-configured-doc-id');

    // Missing both active document and MASTER_DOC_ID throws helpful setup error
    const unconfiguredHarness = createWatcherHarness({
      activeDocId: null,
    });
    expect(() => unconfiguredHarness.api.installWatcher()).toThrow(/MASTER_DOC_ID/);
  });

  it('testSendNotification sends a manual test email without modifying stored watermarks', () => {
    const harness = createWatcherHarness({
      lastUpdatedIso: '2026-12-13T18:05:00.000Z',
    });

    harness.api.installWatcher();
    harness.setLastUpdatedIso('2026-12-13T20:00:00.000Z');

    const testResult = harness.api.testSendNotification();
    expect(testResult['status']).toBe('TEST_SENT');
    expect(harness.sentEmails).toHaveLength(1);
    expect(harness.sentEmails[0]?.subject).toContain('[TEST]');
    // Watermark remains at install baseline so next real tick still detects the change
    expect(harness.properties.get('LAST_SEEN_UPDATED_ISO')).toBe('2026-12-13T18:05:00.000Z');
  });

  it('static safety check: doc-sync-watcher.gs contains zero mutating Doc/Drive calls and zero leaked secrets', () => {
    const forbiddenMutators = ['mutate', 'setText', 'replaceText', 'setContent', 'setSharing'];
    for (const token of forbiddenMutators) {
      expect(WATCHER_SOURCE).not.toMatch(new RegExp(`\\b${token}\\b`, 'i'));
    }

    const leakScan = scanForSecretLeaks([WATCHER_SCRIPT_PATH], undefined, {
      repoRoot: REPO_ROOT,
    });
    expect(leakScan.clean).toBe(true);
    expect(leakScan.findings).toEqual([]);
  });
});
