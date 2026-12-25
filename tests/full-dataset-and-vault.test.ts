import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  ZION_TRAIL_MAP_DATA,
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
  it('validates all 135 places, 7 legs, 16 dayPlans, 6 flights, 5 hotel stays / 16 rooms, 2 rental cars, 18 dining slots, 5 ticketed attractions, 9 guide sections, and zh-TW standards with 0 errors', async () => {
    const pin = loadLocalVaultPin();
    let knownVaultItemIds: ReadonlySet<string> | undefined;
    const zionDict: Record<string, unknown> = { zionTrailMap: ZION_TRAIL_MAP_DATA };
    let additionalLocalizedDictionaries: readonly Record<string, unknown>[] = [zionDict];
    if (pin) {
      const unlocked = await unlockVault(encryptedVaultEnvelope, pin);
      knownVaultItemIds = new Set(Object.keys(unlocked.records));
      additionalLocalizedDictionaries = [zionDict, unlocked.records];
      expect(knownVaultItemIds.size).toBe(46);
      expect(knownVaultItemIds.has('vault-hotel-jw-polin')).toBe(true);
      expect(knownVaultItemIds.has('vault-hotel-jw-shengfu')).toBe(true);
      expect(knownVaultItemIds.has('vault-hotel-jw-likuan')).toBe(true);
      expect(knownVaultItemIds.has('vault-car-avis-las-2')).toBe(true);
      expect(knownVaultItemIds.has('vault-meal-terrace-pointe-cafe')).toBe(true);
      expect(knownVaultItemIds.has('vault-meal-tableau')).toBe(true);
      expect(knownVaultItemIds.has('vault-meal-soho')).toBe(true);
      expect(knownVaultItemIds.has('vault-meal-momofuku')).toBe(false);
      expect(knownVaultItemIds.has('vault-show-dune-part-three')).toBe(true);
      expect(knownVaultItemIds.has('vault-show-avengers-doomsday')).toBe(true);
      expect(knownVaultItemIds.has('vault-meal-enka-izakaya')).toBe(true);
      expect(knownVaultItemIds.has('vault-meal-scout-dec25-breakfast')).toBe(true);
      expect(knownVaultItemIds.has('vault-tour-muir-woods-parking')).toBe(true);
      expect(knownVaultItemIds.has('vault-meal-le-garage')).toBe(true);
      expect(knownVaultItemIds.has('vault-meal-dtf-dec27')).toBe(false);
      expect(knownVaultItemIds.has('vault-note-master-gdoc')).toBe(true);
    }

    // Incorrect passcode must always be rejected with VaultAuthError
    await expect(
      unlockVault(encryptedVaultEnvelope, 'wrong-passcode-canary'),
    ).rejects.toBeInstanceOf(VaultAuthError);

    const validation = validateDataset(tripDataset, places, {
      expectedPlaceCount: 135,
      knownVaultItemIds,
      enforceFullTripInvariants: true,
      additionalLocalizedDictionaries,
    });

    expect(validation.errors).toEqual([]);
    expect(validation.valid).toBe(true);
    expect(places.length).toBe(135);
    expect(placesById.size).toBe(135);
    const jwMarriott = placesById.get('jw-marriott-las-vegas-resort-and-spa');
    expect(jwMarriott?.name.en).toBe('JW Marriott Las Vegas Resort & Spa');
    expect(jwMarriott?.name['zh-TW']).toBe('JW Marriott Las Vegas Resort & Spa');
    expect(jwMarriott?.googleMapsUrl).toMatch(/^https:\/\/www\.google\.com\/maps\//);
    expect(jwMarriott?.vaultRefIds).toEqual([
      'vault-hotel-jw-polin',
      'vault-hotel-jw-shengfu',
      'vault-hotel-jw-likuan',
    ]);
    const vdara = placesById.get('vdara-hotel-and-spa');
    expect(vdara?.name.en).toBe('Vdara Hotel & Spa');
    expect(vdara?.name['zh-TW']).toBe('Vdara Hotel & Spa');
    expect(vdara?.googleMapsUrl).toMatch(/^https:\/\/www\.google\.com\/maps\//);
    const soho = placesById.get('soho-japanese-restaurant');
    expect(soho?.name.en).toBe('Soho Japanese Restaurant');
    expect(soho?.name['zh-TW']).toBe('Soho Japanese Restaurant');
    expect(soho?.googleMapsUrl).toMatch(/^https:\/\/www\.google\.com\/maps\//);
    expect(soho?.vaultRefIds).toEqual(['vault-meal-soho']);
    const laLaNoodle = placesById.get('la-la-noodle-park-mgm');
    expect(laLaNoodle?.name.en).toBe('La La Noodle');
    expect(laLaNoodle?.name['zh-TW']).toBe('La La Noodle');
    expect(laLaNoodle?.googleMapsUrl).toMatch(/^https:\/\/www\.google\.com\/maps\//);
    expect(placesById.get('momofuku-las-vegas')?.vaultRefIds).toBeUndefined();
    expect(tripDataset.hotelStays.length).toBe(5);
    expect(tripDataset.hotelStays.reduce((sum, s) => sum + s.rooms.length, 0)).toBe(16);
    expect(tripDataset.rentalCars.length).toBe(2);
    expect(tripDataset.diningPlan.length).toBe(18);
    expect(tripDataset.ticketedAttractions.length).toBe(5);
    expect(tripDataset.guideSections.length).toBe(9);
    expect(tripDataset.guideEntries.length).toBe(74);
    expect(tripDataset.actionAlerts.length).toBe(5);
    expect(tripDataset.actionAlerts.filter((a) => a.status === 'open').length).toBe(4);
    expect(tripDataset.actionAlerts.map((a) => a.id)).toEqual([
      'alert-02-second-vehicle-flights-nua-id',
      'alert-03-kabuto-allergy-and-wynn-credits',
      'alert-04-antelope-waivers-and-navigation',
      'alert-09-park-mgm-dec27-waiver-and-jw-extension',
      'alert-08-muir-woods-voucher-and-driver',
    ]);
    expect(tripDataset.chronologicalCutoffs.length).toBe(12);
    expect(
      tripDataset.chronologicalCutoffs.some((c) => c.id === 'cutoff-11-muir-woods-parking'),
    ).toBe(true);
    expect(
      tripDataset.chronologicalCutoffs.some((c) => c.id === 'cutoff-05-momofuku'),
    ).toBe(false);
    expect(
      tripDataset.chronologicalCutoffs.some((c) => c.id === 'cutoff-03-zion-nua-window'),
    ).toBe(false);
    expect(tripDataset.unresolvedComments).toEqual([]);
  });

  it('models Park MGM -> ARIA smoke-free route and Dec 26 car-free Zion shuttle plan in both en and zh-TW', () => {
    const smokeFree = tripDataset.parkMgmAriaSmokeFreeRoute;
    expect(smokeFree.companionDocId).toBe(
      'sha256:15e15c8b6fdc7598161b419abfe3dcabcdfa077636a3bc2ef2cc5adfa0b8ad87',
    );
    expect(smokeFree.companionDocShared).toBe(false);
    expect(smokeFree.destinationPlaceIds).toEqual([
      'momofuku-las-vegas',
      '1228-main',
      'din-tai-fung-aria',
      'blossom-aria',
    ]);
    expect(smokeFree.tramStationPlaceIds).toContain('vdara-hotel-and-spa');
    expect(smokeFree.routeMapImage?.src).toBe('./images/park-mgm-smoke-free-route.webp');
    expect(smokeFree.cosmopolitanMomofukuNote.en).toContain('Level 2 Skybridge');
    expect(smokeFree.cosmopolitanMomofukuNote.en).toContain('8:00 AM–12:00 AM');
    expect(smokeFree.cosmopolitanMomofukuNote.en).toContain('Cancelled Dec 20');
    expect(smokeFree.artsDistrict1228Note?.en).toContain('1228 Main');
    expect(smokeFree.routes.length).toBe(2);
    const route1En = smokeFree.routes[0]?.steps.map((s) => s.en).join(' ') ?? '';
    const route1Zh = smokeFree.routes[0]?.steps.map((s) => s['zh-TW']).join(' ') ?? '';
    expect(route1En).toContain('DO NOT');
    expect(route1En).toContain('Vdara');
    expect(route1En).toContain('Lobby Bar');
    expect(route1En).toContain('Lift Bar');
    expect(route1En).toContain('Radiance');
    expect(route1Zh).toContain('不要在');
    expect(route1Zh).toContain('Vdara');
    const route2En = smokeFree.routes[1]?.steps.map((s) => s.en).join(' ') ?? '';
    expect(route2En).toContain('ARIA Place');

    const shuttle = tripDataset.dec26ZionShuttlePlan;
    expect(shuttle.date).toBe('2026-12-26');
    expect(shuttle.title.en).toContain('Superseded');
    expect(shuttle.criticalLastBusWarning.en).toContain('5:45 PM');
    expect(shuttle.criticalLastBusWarning['zh-TW']).toContain('5:45');
    expect(shuttle.steps.length).toBeGreaterThanOrEqual(4);
  });

  it('filters schedules accurately across the exact 4 TravelerGroup slices and falls back to all for removed group IDs', () => {
    expect(
      tripDataset.travelerGroups.map((g) => ({
        id: g.id,
        shortLabel: g.shortLabel,
      })),
    ).toEqual([
      { id: 'all', shortLabel: { en: 'All (7)', 'zh-TW': '全部 (7)' } },
      { id: 'dec26-zion', shortLabel: { en: 'Dec 26 Zion (5)', 'zh-TW': 'Dec 26 Zion (5)' } },
      {
        id: 'dec26-antelope',
        shortLabel: { en: 'Dec 26 Antelope (2)', 'zh-TW': 'Dec 26 Antelope (2)' },
      },
      {
        id: 'couples-dec19-21',
        shortLabel: { en: 'SF & Amber 12/19-21 (2)', 'zh-TW': 'SF & Amber 12/19-21 (2)' },
      },
    ]);

    const allSlice = filterItineraryByGroup(tripDataset, 'all');
    expect(allSlice.dayPlans.length).toBe(16);
    expect(allSlice.dayPlans.some((d) => d.date === '2027-02-22')).toBe(true);
    expect(allSlice.flights.length).toBe(6);

    // After rev 326 early Zion checkout Dec 25, Sat Dec 26 is a unified rest day at JW Marriott Las Vegas
    const dec26Plan = allSlice.dayPlans.find((d) => d.date === '2026-12-26');
    expect(dec26Plan?.isSplitDay).toBe(false);
    expect(dec26Plan?.lodgingPlaceId).toBe('jw-marriott-las-vegas-resort-and-spa');

    const zionDec26 = filterItineraryByGroup(tripDataset, 'dec26-zion');
    expect(zionDec26.hotelStays.some((s) => s.id === 'stay-3-red-cliffs-zion')).toBe(true);

    const antelopeDec26 = filterItineraryByGroup(tripDataset, 'dec26-antelope');
    expect(antelopeDec26.ticketedAttractions.map((t) => t.id)).toEqual(['tour-antelope-canyon-x']);

    const couples = filterItineraryByGroup(tripDataset, 'couples-dec19-21');
    expect(couples.dayPlans.map((d) => d.date)).toEqual([
      '2026-12-19',
      '2026-12-20',
      '2026-12-21',
    ]);
    expect(couples.flights.map((f) => f.flightNumber)).toEqual(['AS 718']);

    // Removed household group IDs gracefully fall back to 'all'
    for (const removedId of [
      'household-bay-area',
      'household-tampa',
      'household-mom',
      'mom-likuan',
    ]) {
      const fallbackView = filterItineraryByGroup(tripDataset, removedId);
      expect(fallbackView.groupId).toBe('all');
      expect(fallbackView.dayPlans.length).toBe(16);
    }
  });

  it('records SyncState baseline at headRevisionId 326 (2026-12-25T20:08:31.236Z) with SHA-256 Doc ID, 0 unresolved comments, real 64-hex SHA-256 digests, Stay 4 JW Marriott Las Vegas Resort & Spa (Dec 25–27), early Zion checkout, Red Rock Grill cancelled Dec 25, Dec 26 Summerlin Rest Day, Park MGM Dec 27–28 waiver pending alert, Soho Japanese Restaurant Dec 21 review note, 74 guides, and Le Garage Fri Jan 1 4:30 PM seating', () => {
    expect(syncStateBaseline.docId).toBe(
      'sha256:3455733282c960b5d298a894947bbd5e3b4d63e804abf49ed7181a2181681dd2',
    );
    expect(syncStateBaseline.headRevisionId).toBe('326');
    expect(syncStateBaseline.modifiedTime).toBe('2026-12-25T20:08:31.236Z');
    expect(syncStateBaseline.unresolvedComments).toEqual([]);
    expect(syncStateBaseline.syncActiveUntil).toBe('2027-01-03T23:59:59-08:00');
    expect(syncStateBaseline.contentSha256).toMatch(/^[a-f0-9]{64}$/);
    expect(syncStateBaseline.tabs.length).toBe(2);
    expect(syncStateBaseline.tabs[1]?.title).toBe('Appendix: Dining & Activity Guides');
    for (const tab of syncStateBaseline.tabs) {
      expect(tab.contentSha256).toMatch(/^[a-f0-9]{64}$/);
    }

    const jwStay = tripDataset.hotelStays.find((s) => s.id === 'stay-4-jw-marriott-las-vegas');
    expect(jwStay?.stayNumber).toBe(4);
    expect(jwStay?.placeId).toBe('jw-marriott-las-vegas-resort-and-spa');
    expect(jwStay?.rooms.length).toBe(3);
    expect(jwStay?.rooms.map((r) => r.vaultItemId)).toEqual([
      'vault-hotel-jw-polin',
      'vault-hotel-jw-shengfu',
      'vault-hotel-jw-likuan',
    ]);
    const redRockBooking = tripDataset.diningPlan.find((m) => m.id === 'meal-09-red-rock-grill');
    expect(redRockBooking?.statusBadge.en).toContain('Cancelled (Dec 25)');
    const dec26Dinner = tripDataset.diningPlan.find((m) => m.id === 'meal-10-oscars-cafe');
    expect(dec26Dinner?.placeId).toBe('jw-marriott-las-vegas-resort-and-spa');
    expect(dec26Dinner?.publicNotes.en).toContain('TBD — Summerlin / Las Vegas');
    const antelopeTour = tripDataset.ticketedAttractions.find(
      (t) => t.id === 'tour-antelope-canyon-x',
    );
    expect(antelopeTour?.timingSummary.en).toContain('IMPACT (Dec 25)');
    const parkMgmWaiverAlert = tripDataset.actionAlerts.find(
      (a) => a.id === 'alert-09-park-mgm-dec27-waiver-and-jw-extension',
    );
    expect(parkMgmWaiverAlert?.status).toBe('open');
    expect(parkMgmWaiverAlert?.priority).toBe('critical');

    const sohoBooking = tripDataset.diningPlan.find((m) => m.id === 'meal-05-soho-japanese');
    expect(sohoBooking?.chronologicalOrder).toBe(5);
    expect(sohoBooking?.date).toBe('2026-12-21');
    expect(sohoBooking?.timeLabel).toBe('5:30 PM PT');
    expect(sohoBooking?.placeId).toBe('soho-japanese-restaurant');
    expect(sohoBooking?.backupPlaceIds).toEqual([]);
    expect(sohoBooking?.publicNotes.en).toContain('not authentic Japanese');
    expect(sohoBooking?.publicNotes['zh-TW']).toContain('非道地日本料理');
    expect(sohoBooking?.vaultItemId).toBe('vault-meal-soho');
    expect(tripDataset.diningPlan.some((m) => m.id === 'meal-03-momofuku')).toBe(false);
    for (const removedGuideId of [
      'guide-strip-soho',
      'guide-strip-momofuku',
      'guide-strip-sushisamba',
      'guide-strip-morimoto',
      'guide-korean-nalsso',
    ]) {
      expect(tripDataset.guideEntries.some((g) => g.id === removedGuideId)).toBe(false);
    }

    const terracePointeBooking = tripDataset.diningPlan.find(
      (m) => m.id === 'meal-02-terrace-pointe-cafe',
    );
    expect(terracePointeBooking?.chronologicalOrder).toBe(2);
    expect(terracePointeBooking?.date).toBe('2026-12-20');
    expect(terracePointeBooking?.timeLabel).toBe('8:30 AM PT');
    expect(terracePointeBooking?.vaultItemId).toBe('vault-meal-terrace-pointe-cafe');
    const dec20Day = tripDataset.dayPlans.find((d) => d.date === '2026-12-20');
    const dec20Breakfast = dec20Day?.items.find((i) => i.id === 'ti-2026-12-20-wynn-breakfast');
    expect(dec20Breakfast?.startTime24h).toBe('08:30');
    expect(dec20Breakfast?.bookingStatus).toBe('confirmed');
    expect(dec20Breakfast?.placeId).toBe('terrace-pointe-cafe-wynn');

    const tableauBooking = tripDataset.diningPlan.find((m) => m.id === 'meal-04-tableau');
    expect(tableauBooking?.chronologicalOrder).toBe(4);
    expect(tableauBooking?.date).toBe('2026-12-21');
    expect(tableauBooking?.timeLabel).toBe('8:30 AM PT');
    expect(tableauBooking?.vaultItemId).toBe('vault-meal-tableau');
    const dec21Day = tripDataset.dayPlans.find((d) => d.date === '2026-12-21');
    const dec21Breakfast = dec21Day?.items.find((i) => i.id === 'ti-2026-12-21-tableau-breakfast');
    expect(dec21Breakfast?.startTime24h).toBe('08:30');
    expect(dec21Breakfast?.bookingStatus).toBe('confirmed');
    expect(dec21Breakfast?.placeId).toBe('tableau-wynn');
    const dec21Dinner = dec21Day?.items.find((i) => i.id === 'ti-2026-12-21-soho-japanese');
    expect(dec21Dinner?.startTime24h).toBe('17:30');
    expect(dec21Dinner?.bookingStatus).toBe('confirmed');
    expect(dec21Dinner?.placeId).toBe('soho-japanese-restaurant');
    expect(dec21Dinner?.vaultItemIds).toEqual(['vault-meal-soho']);
    expect(placesById.get('terrace-pointe-cafe-wynn')?.vaultRefIds).toEqual([
      'vault-meal-terrace-pointe-cafe',
    ]);
    expect(placesById.get('tableau-wynn')?.vaultRefIds).toEqual(['vault-meal-tableau']);

    const zionStay = tripDataset.hotelStays.find((s) => s.id === 'stay-3-red-cliffs-zion');
    const zionRoom2 = zionStay?.rooms.find((r) => r.vaultItemId === 'vault-hotel-zion-2');
    expect(zionRoom2?.roomType.en).toBe('1 Bedroom Suite (1 King, Sofa bed, Patio)');
    expect(zionRoom2?.roomType['zh-TW']).toBe(
      '1 Bedroom Suite (1 King, Sofa bed, Patio)（單臥室露台套房）',
    );
    expect(zionRoom2?.rateEligibilityReminder?.en).toContain('Upgrade Confirmed (Dec 18)');
    expect(zionRoom2?.rateEligibilityReminder?.['zh-TW']).toContain('升等已確認（12/18）');

    const scoutBreakfastBooking = tripDataset.diningPlan.find(
      (m) => m.id === 'meal-08b-scout-christmas-breakfast',
    );
    expect(scoutBreakfastBooking?.date).toBe('2026-12-25');
    expect(scoutBreakfastBooking?.timeLabel).toBe('7:30 AM MT');
    expect(scoutBreakfastBooking?.vaultItemId).toBe('vault-meal-scout-dec25-breakfast');
    const dec25Day = tripDataset.dayPlans.find((d) => d.date === '2026-12-25');
    const scoutBreakfastItem = dec25Day?.items.find(
      (i) => i.id === 'ti-2026-12-25-scout-breakfast',
    );
    expect(scoutBreakfastItem?.startTime24h).toBe('07:30');
    expect(placesById.get('bonrue-bakery')?.operationalStatus).toBe('holiday-schedule-warning');
    expect(placesById.get('bit-and-spur')?.operationalStatus).toBe('seasonal-closed');
    expect(placesById.get('kings-landing-bistro')?.operationalStatus).toBe('seasonal-closed');
    expect(placesById.get('springdale-shuttle-stop-5')?.operationalStatus).toBe('open');
    expect(
      tripDataset.guideSections.some((s) => s.id === 'zionTransitStrategy'),
    ).toBe(true);

    const leGarageBooking = tripDataset.diningPlan.find(
      (m) => m.id === 'meal-15-le-garage-sausalito',
    );
    expect(leGarageBooking?.timeLabel).toBe('4:30 PM PT');
    const jan1Day = tripDataset.dayPlans.find((d) => d.date === '2027-01-01');
    const leGarageItem = jan1Day?.items.find((i) => i.id === 'ti-2027-01-01-le-garage');
    expect(leGarageItem?.startTime24h).toBe('16:30');
    expect(leGarageItem?.timeLabel.en).toBe('4:30 PM PT');
    expect(leGarageItem?.timeLabel['zh-TW']).toBe('16:30 PT');
    expect(placesById.get('le-garage-sausalito')?.statusBadge?.en).toContain('4:30 PM');
    expect(placesById.get('le-garage-sausalito')?.statusBadge?.['zh-TW']).toContain('16:30');
    const leGarageGuide = tripDataset.guideEntries.find((g) => g.id === 'guide-sonoma-le-garage');
    expect(leGarageGuide?.categoryLabel.en).toContain('4:30 PM');
    expect(leGarageGuide?.categoryLabel['zh-TW']).toContain('16:30');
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

  it('contains zero stroller or senior-movement/mobility/accessibility terms in public dataset prose, place tags, or UI_LABELS', async () => {
    const { UI_LABELS } = await import('../src/utils/i18n.ts');
    const FORBIDDEN_PATTERNS: readonly { readonly label: string; readonly regex: RegExp }[] = [
      { label: 'stroller', regex: /\bstroller/iu },
      { label: 'wheelchair', regex: /\bwheelchair/iu },
      { label: 'step-free', regex: /\bstep-free\b/iu },
      { label: 'senior-friendly', regex: /\bsenior-friendly\b/iu },
      { label: 'stroller-friendly', regex: /\bstroller-friendly\b/iu },
      { label: 'not-stroller-friendly', regex: /\bnot-stroller-friendly\b/iu },
      { label: 'senior (prose)', regex: /\bseniors?\b/iu },
      { label: '嬰兒推車', regex: /嬰兒推車/u },
      { label: '推車', regex: /推車/u },
      { label: '嬰兒車', regex: /嬰兒車/u },
      { label: '輪椅', regex: /輪椅/u },
      { label: '無障礙', regex: /無障礙/u },
      { label: '長輩友善', regex: /長輩友善/u },
      { label: '長輩動線', regex: /長輩動線/u },
      { label: '長輩', regex: /長輩/u },
      { label: '免爬坡', regex: /免爬坡/u },
      { label: '♿', regex: /♿/u },
      { label: '🦯', regex: /🦯/u },
    ];

    const violations: string[] = [];

    const walkStrings = (node: unknown, path: string): void => {
      if (typeof node === 'string') {
        // Internal unrendered TravelerMember.ageGroup metadata ('adult' | 'senior' | 'child') is explicitly retained
        if (path.endsWith('.ageGroup')) {
          return;
        }
        for (const { label, regex } of FORBIDDEN_PATTERNS) {
          if (regex.test(node)) {
            violations.push(`${path} matched "${label}": ${node}`);
          }
        }
        return;
      }
      if (Array.isArray(node)) {
        node.forEach((item, idx) => walkStrings(item, `${path}[${idx}]`));
        return;
      }
      if (node !== null && typeof node === 'object') {
        for (const [key, value] of Object.entries(node)) {
          walkStrings(value, `${path}.${key}`);
        }
      }
    };

    walkStrings(tripDataset, 'tripDataset');
    walkStrings(places, 'places');
    walkStrings(UI_LABELS, 'UI_LABELS');
    walkStrings(ZION_TRAIL_MAP_DATA, 'ZION_TRAIL_MAP_DATA');

    expect(violations).toEqual([]);
  });
});
