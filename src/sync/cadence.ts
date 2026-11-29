import type { SyncState } from '../types/index.ts';

export type SyncCadenceStatus = 'FRESH' | 'STALE_NEEDS_SYNC' | 'TRIP_COMPLETED';

export interface SyncCadenceOptions {
  readonly maxAgeHours?: number;
}

export interface SyncCadenceReport {
  readonly status: SyncCadenceStatus;
  readonly shouldSyncNow: boolean;
  readonly lastCheckedAt: string;
  readonly evaluatedAt: string;
  readonly syncActiveUntil: string;
  readonly ageHours: number;
  readonly maxAgeHours: number;
  readonly crossedPacificCalendarDay: boolean;
  readonly summary: string;
}

const DEFAULT_MAX_AGE_HOURS = 18;
const MS_PER_HOUR = 3_600_000;

const PACIFIC_DAY_FORMATTER = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'America/Los_Angeles',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

function formatPacificDay(ms: number): string {
  return PACIFIC_DAY_FORMATTER.format(new Date(ms));
}

export function evaluateSyncCadence(
  syncState: SyncState,
  now: Date | string = new Date(),
  options?: SyncCadenceOptions,
): SyncCadenceReport {
  const maxAgeHours = options?.maxAgeHours ?? DEFAULT_MAX_AGE_HOURS;
  const nowDate = typeof now === 'string' ? new Date(now) : now;
  const nowMs = nowDate.getTime();
  if (!Number.isFinite(nowMs)) {
    throw new Error(`Invalid evaluation timestamp passed to evaluateSyncCadence: "${String(now)}"`);
  }

  const activeUntilMs = Date.parse(syncState.syncActiveUntil);
  if (!Number.isFinite(activeUntilMs)) {
    throw new Error(`Invalid syncActiveUntil in SyncState: "${syncState.syncActiveUntil}"`);
  }

  const lastCheckedMs = Date.parse(syncState.lastCheckedAt);
  const ageHoursRaw = Number.isFinite(lastCheckedMs)
    ? Math.max(0, (nowMs - lastCheckedMs) / MS_PER_HOUR)
    : Number.POSITIVE_INFINITY;
  const ageHours = Number.isFinite(ageHoursRaw) ? Math.round(ageHoursRaw * 100) / 100 : 999_999;

  const crossedPacificCalendarDay = Number.isFinite(lastCheckedMs)
    ? formatPacificDay(nowMs) > formatPacificDay(lastCheckedMs)
    : true;

  const evaluatedAt = nowDate.toISOString();

  if (nowMs > activeUntilMs) {
    return {
      status: 'TRIP_COMPLETED',
      shouldSyncNow: false,
      lastCheckedAt: syncState.lastCheckedAt,
      evaluatedAt,
      syncActiveUntil: syncState.syncActiveUntil,
      ageHours,
      maxAgeHours,
      crossedPacificCalendarDay,
      summary: `Active daily sync window concluded at ${syncState.syncActiveUntil}; no automated polling required.`,
    };
  }

  if (!Number.isFinite(lastCheckedMs) || crossedPacificCalendarDay || ageHoursRaw >= maxAgeHours) {
    const staleReason = !Number.isFinite(lastCheckedMs)
      ? 'lastCheckedAt is missing or invalid'
      : crossedPacificCalendarDay && ageHoursRaw < maxAgeHours
        ? `crossed Pacific calendar day since ${syncState.lastCheckedAt} (${ageHours}h elapsed)`
        : `last sync check (${syncState.lastCheckedAt}) is ${ageHours}h old (>= ${maxAgeHours}h window)`;
    return {
      status: 'STALE_NEEDS_SYNC',
      shouldSyncNow: true,
      lastCheckedAt: syncState.lastCheckedAt,
      evaluatedAt,
      syncActiveUntil: syncState.syncActiveUntil,
      ageHours,
      maxAgeHours,
      crossedPacificCalendarDay,
      summary: `Daily sync required (${staleReason}; Antigravity VM timers pause while idle). Run "npm run sync" now.`,
    };
  }

  return {
    status: 'FRESH',
    shouldSyncNow: false,
    lastCheckedAt: syncState.lastCheckedAt,
    evaluatedAt,
    syncActiveUntil: syncState.syncActiveUntil,
    ageHours,
    maxAgeHours,
    crossedPacificCalendarDay,
    summary: `Sync check is fresh (same Pacific calendar day, ${ageHours}h old < ${maxAgeHours}h window; active through ${syncState.syncActiveUntil}).`,
  };
}
