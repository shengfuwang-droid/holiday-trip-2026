import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  encryptedVaultEnvelope,
  places,
  placesById,
  syncStateBaseline,
  tripDataset,
} from '../src/data/index.ts';
import { filterItineraryByGroup } from '../src/utils/filter-itinerary.ts';
import {
  extractSecretsManifestFromVault,
  scanForSecretLeaks,
  validateDataset,
} from '../src/validation/index.ts';
import { VaultAuthError, unlockVault } from '../src/vault/index.ts';

const REPO_ROOT = resolve(import.meta.dirname, '..');

function loadLocalVaultPin(): string | null {
  if (process.env['VAULT_PIN']) {
    return process.env['VAULT_PIN'];
  }
  const envPath = resolve(REPO_ROOT, '.env');
  if (!existsSync(envPath)) {
    return null;
  }
  const lines = readFileSync(envPath, 'utf8').split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (trimmed.startsWith('VAULT_PIN=')) {
      return trimmed.slice('VAULT_PIN='.length).trim();
    }
  }
  return null;
}

describe('Full Holiday Trip Dataset, Filtering, SyncState & Encrypted Vault Integration', () => {
  it('validates all 115 places, 7 legs, 16 dayPlans, 6 flights, 13 hotel rooms, 14 dining slots, 7 guide sections, and zh-TW standards with 0 errors', async () => {
    const pin = loadLocalVaultPin();
    let knownVaultItemIds: ReadonlySet<string> | undefined;
    let additionalLocalizedDictionaries: readonly Record<string, unknown>[] | undefined;
    if (pin) {
      const unlocked = await unlockVault(encryptedVaultEnvelope, pin);
      knownVaultItemIds = new Set(Object.keys(unlocked.records));
      additionalLocalizedDictionaries = [unlocked.records];
      expect(knownVaultItemIds.size).toBe(35);
      expect(knownVaultItemIds.has('vault-note-master-gdoc')).toBe(true);
    }

    // Incorrect passcode must always be rejected with VaultAuthError
    await expect(
      unlockVault(encryptedVaultEnvelope, 'wrong-passcode-canary'),
    ).rejects.toBeInstanceOf(VaultAuthError);

    const validation = validateDataset(tripDataset, places, {
      expectedPlaceCount: 115,
      knownVaultItemIds,
      enforceFullTripInvariants: true,
      additionalLocalizedDictionaries,
    });

    expect(validation.errors).toEqual([]);
    expect(validation.valid).toBe(true);
    expect(places.length).toBe(115);
    expect(placesById.size).toBe(115);
  });

  it('models Park MGM -> ARIA smoke-free route and Dec 26 car-free Zion shuttle plan in both en and zh-TW', () => {
    const smokeFree = tripDataset.parkMgmAriaSmokeFreeRoute;
    expect(smokeFree.companionDocId).toBe(
      'sha256:15e15c8b6fdc7598161b419abfe3dcabcdfa077636a3bc2ef2cc5adfa0b8ad87',
    );
    expect(smokeFree.companionDocShared).toBe(false);
    expect(smokeFree.routes.length).toBe(2);
    const route1En = smokeFree.routes[0]?.steps.map((s) => s.en).join(' ') ?? '';
    const route1Zh = smokeFree.routes[0]?.steps.map((s) => s['zh-TW']).join(' ') ?? '';
    expect(route1En).toContain('DO NOT');
    expect(route1En).toContain('Vdara');
    expect(route1Zh).toContain('不要在');
    expect(route1Zh).toContain('Vdara');

    const shuttle = tripDataset.dec26ZionShuttlePlan;
    expect(shuttle.date).toBe('2026-12-26');
    expect(shuttle.criticalLastBusWarning.en).toContain('5:45 PM');
    expect(shuttle.criticalLastBusWarning['zh-TW']).toContain('5:45');
    expect(shuttle.steps.length).toBeGreaterThanOrEqual(4);
  });

  it('filters schedules accurately across all 7 TravelerGroup slices and household aliases', () => {
    const couples = filterItineraryByGroup(tripDataset, 'couples-dec19-21');
    expect(couples.dayPlans.map((d) => d.date)).toEqual([
      '2026-12-19',
      '2026-12-20',
      '2026-12-21',
    ]);

    const zionDec26 = filterItineraryByGroup(tripDataset, 'dec26-zion');
    expect(zionDec26.dayPlans.map((d) => d.date)).toEqual(['2026-12-26']);
    const zionTitles = zionDec26.dayPlans[0]?.items.map((i) => i.title.en).join(' ') ?? '';
    expect(zionTitles).toContain('Shuttle');
    expect(zionTitles).not.toContain('Antelope Canyon X Hiking Tour');

    const antelopeDec26 = filterItineraryByGroup(tripDataset, 'dec26-antelope');
    expect(antelopeDec26.dayPlans.map((d) => d.date)).toEqual(['2026-12-26']);
    const antelopeTitles =
      antelopeDec26.dayPlans[0]?.items.map((i) => i.title.en).join(' ') ?? '';
    expect(antelopeTitles).toContain('Antelope Canyon X');

    const momSlice = filterItineraryByGroup(tripDataset, 'household-mom');
    const momFlightNumbers = momSlice.flights.map((f) => f.flightNumber);
    expect(momFlightNumbers).toEqual(['WN #4257', 'UA 1924', 'JX 011']);
    expect(momSlice.dayPlans.some((d) => d.date === '2027-02-22')).toBe(true);

    // Legacy alias also normalizes cleanly without casts
    const momLegacyAlias = filterItineraryByGroup(tripDataset, 'mom-likuan');
    expect(momLegacyAlias.groupId).toBe('household-mom');

    const tampaSlice = filterItineraryByGroup(tripDataset, 'household-tampa');
    const tampaFlights = tampaSlice.flights.map((f) => f.flightNumber);
    expect(tampaFlights).toEqual(['WN #4257', 'UA 1924', 'UA 742']);
    expect(tampaSlice.dayPlans.some((d) => d.date === '2027-02-22')).toBe(false);
  });

  it('records SyncState baseline at headRevisionId 221 (2026-11-28T20:07:46.577Z) with SHA-256 Doc ID and real 64-hex SHA-256 digests', () => {
    expect(syncStateBaseline.docId).toBe(
      'sha256:3455733282c960b5d298a894947bbd5e3b4d63e804abf49ed7181a2181681dd2',
    );
    expect(syncStateBaseline.headRevisionId).toBe('221');
    expect(syncStateBaseline.modifiedTime).toBe('2026-11-28T20:07:46.577Z');
    expect(syncStateBaseline.unresolvedComments[0]?.id).toBe('doco.kJ4K7BKtuXFsDvENuWTLNA');
    expect(syncStateBaseline.syncActiveUntil).toBe('2027-01-03T23:59:59-08:00');
    expect(syncStateBaseline.contentSha256).toMatch(/^[a-f0-9]{64}$/);
    expect(syncStateBaseline.tabs.length).toBe(2);
    for (const tab of syncStateBaseline.tabs) {
      expect(tab.contentSha256).toMatch(/^[a-f0-9]{64}$/);
    }
  });

  it('proves zero secret leaks across all git-tracked files and public source/data directories', async () => {
    const pin = loadLocalVaultPin();
    const manifest = pin
      ? extractSecretsManifestFromVault(await unlockVault(encryptedVaultEnvelope, pin))
      : undefined;

    const trackedOutput = execFileSync('git', ['ls-files'], {
      cwd: REPO_ROOT,
      encoding: 'utf8',
    });
    const trackedFiles = trackedOutput
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter((line) => line.length > 0)
      .map((rel) => resolve(REPO_ROOT, rel));

    const publicDirs = [
      resolve(REPO_ROOT, 'src'),
      resolve(REPO_ROOT, 'data/sync-state.json'),
    ];
    const distDir = resolve(REPO_ROOT, 'dist');
    if (existsSync(distDir)) {
      publicDirs.push(distDir);
    }

    const scanResult = scanForSecretLeaks(
      [...trackedFiles, ...publicDirs],
      manifest,
      { repoRoot: REPO_ROOT },
    );
    expect(scanResult.findings).toEqual([]);
    expect(scanResult.clean).toBe(true);
  });
});
