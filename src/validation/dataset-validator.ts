import type {
  GuideSectionId,
  LocalizedText,
  Place,
  TravelerGroupId,
  TripDataset,
} from '../types/index.ts';
import { isPlainObject } from './type-guards.ts';

export interface ValidateDatasetOptions {
  readonly expectedPlaceCount?: number;
  readonly knownVaultItemIds?: ReadonlySet<string>;
  readonly enforceFullTripInvariants?: boolean;
  readonly additionalLocalizedDictionaries?: readonly Record<string, unknown>[];
}

export interface ValidationResult {
  readonly valid: boolean;
  readonly errors: readonly string[];
  readonly stats: {
    readonly placeCount: number;
    readonly legCount: number;
    readonly dayPlanCount: number;
    readonly timelineItemCount: number;
    readonly guideEntryCount: number;
    readonly actionAlertCount: number;
    readonly localizedFieldCount: number;
  };
}

const VALID_GOOGLE_MAPS_PREFIXES = [
  'https://www.google.com/maps/',
  'https://maps.google.com/',
] as const;

// Strictly Simplified-only Hanzi (zero overlap with valid Taiwan Traditional Hanzi).
const SIMPLIFIED_ONLY_HANZI_REGEX =
  /[维宾馆饭订确认预号机车东马电导门开关时间点线级园峡圣乔罗兰赌场厅楼层费员儿乐汤烧韩铁桥岛湾摆这无规划赁驳烟]/u;

const BANNED_ZH_TW_PHRASES: readonly { readonly phrase: string; readonly replacement: string }[] = [
  { phrase: '賓館', replacement: '飯店' },
  { phrase: '確認號', replacement: '訂位代號 / 訂房代號' },
  { phrase: '預訂號', replacement: '訂位代號 / 訂房代號' },
  { phrase: '客票號', replacement: '電子機票' },
  { phrase: '租賃汽車', replacement: '租車' },
  { phrase: '班車', replacement: '接駁車' },
  { phrase: '擺渡車', replacement: '接駁車' },
  { phrase: '去這裡', replacement: '導航 / Google 地圖導航' },
  { phrase: '路線規劃', replacement: '導航 / Google 地圖導航' },
  { phrase: '無煙通道', replacement: '無菸路線' },
  { phrase: '無煙路線', replacement: '無菸路線（菸草煙霧請用「菸」）' },
  { phrase: '全館禁煙', replacement: '全館禁菸' },
  { phrase: '全棟禁煙', replacement: '全館禁菸 / 全棟禁菸' },
  { phrase: '全面禁煙', replacement: '全面禁菸' },
  { phrase: '推車友好', replacement: '嬰兒推車友善' },
  { phrase: '老人友好', replacement: '長輩友善' },
  { phrase: '寵物友好', replacement: '寵物友善' },
  { phrase: '家庭友好', replacement: '親子友善' },
  { phrase: '退改截止', replacement: '免費取消期限' },
];

const REQUIRED_CANONICAL_ZH_TW_TERMS: readonly string[] = [
  '飯店',
  '訂位代號',
  '訂房代號',
  '電子機票',
  '租車',
  '接駁車',
  '導航',
  '無菸路線',
  '全館禁菸',
  '嬰兒推車友善',
  '長輩友善',
  '免費取消期限',
];

const REQUIRED_TRAVELER_GROUP_IDS: readonly TravelerGroupId[] = [
  'all',
  'couples-dec19-21',
  'dec26-zion',
  'dec26-antelope',
  'household-bay-area',
  'household-tampa',
  'household-mom',
];

const REQUIRED_GUIDE_SECTIONS: readonly GuideSectionId[] = [
  'vegasActivities',
  'zionSights',
  'vegasStripValleyDining',
  'vegasKoreanDining',
  'wynnGuide',
  'sonomaActivitiesWineries',
  'sonomaBackupDining',
];

const REQUIRED_DAY_DATES: readonly string[] = [
  '2026-12-19',
  '2026-12-20',
  '2026-12-21',
  '2026-12-22',
  '2026-12-23',
  '2026-12-24',
  '2026-12-25',
  '2026-12-26',
  '2026-12-27',
  '2026-12-28',
  '2026-12-29',
  '2026-12-30',
  '2026-12-31',
  '2027-01-01',
  '2027-01-02',
  '2027-02-22',
];

function isLocalizedText(value: unknown): value is LocalizedText {
  if (!isPlainObject(value)) {
    return false;
  }
  const keys = Object.keys(value);
  return (
    keys.length === 2 &&
    typeof value['en'] === 'string' &&
    typeof value['zh-TW'] === 'string'
  );
}

function containsAppleMapsUrl(text: string): boolean {
  const lower = text.toLowerCase();
  return lower.includes('maps.apple.com') || lower.includes('apple.com/maps');
}

function isValidHttpsGoogleMapsUrl(url: string): boolean {
  if (!VALID_GOOGLE_MAPS_PREFIXES.some((prefix) => url.startsWith(prefix))) {
    return false;
  }
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function validateStaticTextContent(content: string, sourceLabel: string): readonly string[] {
  const errors: string[] = [];

  if (containsAppleMapsUrl(content)) {
    errors.push(`Apple Maps link detected in ${sourceLabel}.`);
  }

  if (/https?:\/\/fonts\.(?:googleapis|gstatic)\.com/i.test(content)) {
    errors.push(
      `External Google Fonts URL detected in ${sourceLabel}; offline PWA & CSP-clean HTML must use local/system font stacks only.`,
    );
  }

  const simplifiedMatch = content.match(SIMPLIFIED_ONLY_HANZI_REGEX);
  if (simplifiedMatch) {
    errors.push(
      `Simplified Chinese character "${simplifiedMatch[0]}" detected in ${sourceLabel}.`,
    );
  }

  for (const banned of BANNED_ZH_TW_PHRASES) {
    if (content.includes(banned.phrase)) {
      errors.push(
        `Banned non-Taiwanese term "${banned.phrase}" in ${sourceLabel}; use "${banned.replacement}" instead.`,
      );
    }
  }

  return errors;
}

export function validateDataset(
  dataset: TripDataset,
  places: readonly Place[],
  options?: ValidateDatasetOptions,
): ValidationResult {
  const errors: string[] = [];
  const expectedPlaceCount = options?.expectedPlaceCount ?? 115;
  const enforceFullTrip = options?.enforceFullTripInvariants ?? true;
  const knownVaultItemIds = options?.knownVaultItemIds;

  if (places.length !== expectedPlaceCount) {
    errors.push(`Expected ${expectedPlaceCount} Place records, found ${places.length}.`);
  }

  const placeMap = new Map<string, Place>();
  for (const place of places) {
    if (!place.id || place.id.trim().length === 0) {
      errors.push('Encountered a Place with an empty id.');
      continue;
    }
    if (placeMap.has(place.id)) {
      errors.push(`Duplicate place ID detected: "${place.id}".`);
    }
    placeMap.set(place.id, place);

    if (containsAppleMapsUrl(place.googleMapsUrl)) {
      errors.push(`Apple Maps URL forbidden on place "${place.id}": ${place.googleMapsUrl}`);
    }
    if (!isValidHttpsGoogleMapsUrl(place.googleMapsUrl)) {
      errors.push(
        `Place "${place.id}" lacks a valid HTTPS Google Maps URL (received "${place.googleMapsUrl}").`,
      );
    }
  }

  const checkPlaceRef = (placeId: string | null | undefined, context: string): void => {
    if (!placeId) {
      return;
    }
    if (!placeMap.has(placeId)) {
      errors.push(`Broken placeId reference "${placeId}" at ${context}.`);
    }
  };

  const checkVaultRef = (vaultItemId: string | undefined, context: string): void => {
    if (!vaultItemId || !knownVaultItemIds) {
      return;
    }
    if (!knownVaultItemIds.has(vaultItemId)) {
      errors.push(`Broken vaultItemId reference "${vaultItemId}" at ${context}.`);
    }
  };

  // Place vaultRefIds
  for (const place of places) {
    for (const refId of place.vaultRefIds ?? []) {
      checkVaultRef(refId, `Place(${place.id}).vaultRefIds`);
    }
  }

  // Legs
  const legIds = new Set<string>();
  for (const leg of dataset.legs) {
    if (legIds.has(leg.id)) {
      errors.push(`Duplicate leg ID: "${leg.id}".`);
    }
    legIds.add(leg.id);
    checkPlaceRef(leg.lodgingPlaceId, `Leg(${leg.id}).lodgingPlaceId`);
  }

  // DayPlans & TimelineItems
  let timelineItemCount = 0;
  const timelineIds = new Set<string>();
  const pendingTimelineConflicts: { readonly sourceId: string; readonly partnerId: string }[] = [];

  for (const day of dataset.dayPlans) {
    if (!legIds.has(day.legId)) {
      errors.push(`DayPlan(${day.id}) references unknown legId "${day.legId}".`);
    }
    checkPlaceRef(day.lodgingPlaceId, `DayPlan(${day.id}).lodgingPlaceId`);
    for (const vId of day.lodgingVaultItemIds) {
      checkVaultRef(vId, `DayPlan(${day.id}).lodgingVaultItemIds`);
    }

    for (const item of day.items) {
      timelineItemCount += 1;
      if (timelineIds.has(item.id)) {
        errors.push(`Duplicate TimelineItem ID: "${item.id}".`);
      }
      timelineIds.add(item.id);
      checkPlaceRef(item.placeId, `TimelineItem(${item.id}).placeId`);
      for (const relId of item.relatedPlaceIds ?? []) {
        checkPlaceRef(relId, `TimelineItem(${item.id}).relatedPlaceIds`);
      }
      for (const vId of item.vaultItemIds ?? []) {
        checkVaultRef(vId, `TimelineItem(${item.id}).vaultItemIds`);
      }
      if (item.conflictPartnerTimelineId) {
        pendingTimelineConflicts.push({
          sourceId: item.id,
          partnerId: item.conflictPartnerTimelineId,
        });
      }
    }
  }

  for (const conflict of pendingTimelineConflicts) {
    if (!timelineIds.has(conflict.partnerId)) {
      errors.push(
        `TimelineItem(${conflict.sourceId}) references unknown conflictPartnerTimelineId "${conflict.partnerId}".`,
      );
    }
  }

  // Flights
  for (const flight of dataset.flights) {
    checkPlaceRef(flight.originPlaceId, `Flight(${flight.id}).originPlaceId`);
    checkPlaceRef(flight.destinationPlaceId, `Flight(${flight.id}).destinationPlaceId`);
    checkVaultRef(flight.vaultItemId, `Flight(${flight.id}).vaultItemId`);
  }

  // Hotel Stays & Rooms
  for (const stay of dataset.hotelStays) {
    checkPlaceRef(stay.placeId, `HotelStay(${stay.id}).placeId`);
    for (const room of stay.rooms) {
      checkVaultRef(room.vaultItemId, `HotelStay(${stay.id}).room[${room.roomIndex}].vaultItemId`);
    }
  }

  // Rental Car
  checkPlaceRef(dataset.rentalCar.placeId, 'rentalCar.placeId');
  checkVaultRef(dataset.rentalCar.vaultItemId, 'rentalCar.vaultItemId');

  // Dec 26 Shuttle Plan
  for (const step of dataset.dec26ZionShuttlePlan.steps) {
    for (const pid of step.placeIds) {
      checkPlaceRef(pid, `dec26ZionShuttlePlan.step[${step.stepNumber}].placeIds`);
    }
  }

  // Smoke-Free Route Guide
  checkPlaceRef(
    dataset.parkMgmAriaSmokeFreeRoute.originPlaceId,
    'parkMgmAriaSmokeFreeRoute.originPlaceId',
  );
  for (const pid of dataset.parkMgmAriaSmokeFreeRoute.destinationPlaceIds) {
    checkPlaceRef(pid, 'parkMgmAriaSmokeFreeRoute.destinationPlaceIds');
  }
  for (const pid of dataset.parkMgmAriaSmokeFreeRoute.tramStationPlaceIds) {
    checkPlaceRef(pid, 'parkMgmAriaSmokeFreeRoute.tramStationPlaceIds');
  }

  // Dining Plan
  const diningIds = new Set(dataset.diningPlan.map((d) => d.id));
  for (const reservation of dataset.diningPlan) {
    checkPlaceRef(reservation.placeId, `DiningReservation(${reservation.id}).placeId`);
    for (const bId of reservation.backupPlaceIds) {
      checkPlaceRef(bId, `DiningReservation(${reservation.id}).backupPlaceIds`);
    }
    checkVaultRef(reservation.vaultItemId, `DiningReservation(${reservation.id}).vaultItemId`);
    if (reservation.conflictPartnerId && !diningIds.has(reservation.conflictPartnerId)) {
      errors.push(
        `DiningReservation(${reservation.id}) references unknown conflictPartnerId "${reservation.conflictPartnerId}".`,
      );
    }
  }

  // Ticketed Attractions
  for (const attr of dataset.ticketedAttractions) {
    checkPlaceRef(attr.placeId, `TicketedAttraction(${attr.id}).placeId`);
    checkVaultRef(attr.vaultItemId, `TicketedAttraction(${attr.id}).vaultItemId`);
  }

  // Unresolved Comments
  const commentIds = new Set<string>();
  for (const comment of dataset.unresolvedComments) {
    commentIds.add(comment.id);
    checkPlaceRef(comment.placeId, `UnresolvedDocComment(${comment.id}).placeId`);
    checkVaultRef(comment.vaultItemId, `UnresolvedDocComment(${comment.id}).vaultItemId`);
  }

  // Guide Entries
  for (const entry of dataset.guideEntries) {
    checkPlaceRef(entry.placeId, `GuideEntry(${entry.id}).placeId`);
    for (const secId of entry.secondaryPlaceIds ?? []) {
      checkPlaceRef(secId, `GuideEntry(${entry.id}).secondaryPlaceIds`);
    }
    if (entry.unresolvedCommentId && !commentIds.has(entry.unresolvedCommentId)) {
      errors.push(
        `GuideEntry(${entry.id}) references unknown unresolvedCommentId "${entry.unresolvedCommentId}".`,
      );
    }
  }

  // Action Alerts & Cutoffs
  for (const alert of dataset.actionAlerts) {
    for (const pid of alert.placeIds) {
      checkPlaceRef(pid, `ActionAlert(${alert.id}).placeIds`);
    }
    for (const vId of alert.vaultItemIds ?? []) {
      checkVaultRef(vId, `ActionAlert(${alert.id}).vaultItemIds`);
    }
    if (alert.unresolvedCommentId && !commentIds.has(alert.unresolvedCommentId)) {
      errors.push(
        `ActionAlert(${alert.id}) references unknown unresolvedCommentId "${alert.unresolvedCommentId}".`,
      );
    }
  }
  for (const cutoff of dataset.chronologicalCutoffs) {
    checkPlaceRef(cutoff.placeId, `ChronologicalCutoff(${cutoff.id}).placeId`);
    for (const vId of cutoff.vaultItemIds ?? []) {
      checkVaultRef(vId, `ChronologicalCutoff(${cutoff.id}).vaultItemIds`);
    }
  }

  // Recursive Bilingual & zh-TW Inspection
  let localizedFieldCount = 0;
  const allZhTwCorpus: string[] = [];

  const inspectNode = (node: unknown, path: string): void => {
    if (typeof node === 'string') {
      if (containsAppleMapsUrl(node)) {
        errors.push(`Apple Maps link detected in string at ${path}.`);
      }
      return;
    }
    if (typeof node !== 'object' || node === null) {
      return;
    }
    if (isLocalizedText(node)) {
      localizedFieldCount += 1;
      if (node.en.trim().length === 0) {
        errors.push(`Empty English ("en") text at ${path}.`);
      }
      if (node['zh-TW'].trim().length === 0) {
        errors.push(`Empty Traditional Chinese ("zh-TW") text at ${path}.`);
      }
      if (containsAppleMapsUrl(node.en) || containsAppleMapsUrl(node['zh-TW'])) {
        errors.push(`Apple Maps link detected inside LocalizedText at ${path}.`);
      }

      const zh = node['zh-TW'];
      allZhTwCorpus.push(zh);

      const simplifiedMatch = zh.match(SIMPLIFIED_ONLY_HANZI_REGEX);
      if (simplifiedMatch) {
        errors.push(
          `Simplified Chinese character "${simplifiedMatch[0]}" detected in zh-TW at ${path}: "${zh}".`,
        );
      }

      for (const banned of BANNED_ZH_TW_PHRASES) {
        if (zh.includes(banned.phrase)) {
          errors.push(
            `Banned non-Taiwanese term "${banned.phrase}" at ${path}; use "${banned.replacement}" instead.`,
          );
        }
      }
      return;
    }

    if (Array.isArray(node)) {
      for (let i = 0; i < node.length; i += 1) {
        inspectNode(node[i], `${path}[${i}]`);
      }
      return;
    }

    if (isPlainObject(node)) {
      for (const key of Object.keys(node)) {
        inspectNode(node[key], `${path}.${key}`);
      }
    }
  };

  inspectNode(places, 'places');
  inspectNode(dataset, 'dataset');
  for (const [idx, dict] of (options?.additionalLocalizedDictionaries ?? []).entries()) {
    inspectNode(dict, `uiDictionary[${idx}]`);
  }

  if (enforceFullTrip) {
    const combinedZh = allZhTwCorpus.join('\n');
    for (const term of REQUIRED_CANONICAL_ZH_TW_TERMS) {
      if (!combinedZh.includes(term)) {
        errors.push(`Required canonical Taiwan Mandarin term "${term}" missing from zh-TW corpus.`);
      }
    }

    // 7 Legs
    if (dataset.legs.length !== 7) {
      errors.push(`Expected 7 Legs, found ${dataset.legs.length}.`);
    }

    // DayPlan dates
    const dayDates = new Set(dataset.dayPlans.map((d) => d.date));
    for (const reqDate of REQUIRED_DAY_DATES) {
      if (!dayDates.has(reqDate)) {
        errors.push(`Required DayPlan date "${reqDate}" is missing.`);
      }
    }

    // 6 Flights
    if (dataset.flights.length !== 6) {
      errors.push(`Expected 6 FlightSegments, found ${dataset.flights.length}.`);
    }

    // 4 Hotel Stays / 13 Rooms
    if (dataset.hotelStays.length !== 4) {
      errors.push(`Expected 4 HotelStays, found ${dataset.hotelStays.length}.`);
    }
    const totalRooms = dataset.hotelStays.reduce((sum, s) => sum + s.rooms.length, 0);
    if (totalRooms !== 13) {
      errors.push(`Expected 13 total HotelRoomAssignments across 4 stays, found ${totalRooms}.`);
    }

    // 14 Dining Reservations
    if (dataset.diningPlan.length !== 14) {
      errors.push(`Expected 14 chronological diningPlan rows, found ${dataset.diningPlan.length}.`);
    }

    // 2 Ticketed Attractions
    if (dataset.ticketedAttractions.length !== 2) {
      errors.push(
        `Expected 2 ticketedAttractions (Sphere & Antelope Canyon X), found ${dataset.ticketedAttractions.length}.`,
      );
    }

    // 7 TravelerGroups
    const groupIds = new Set(dataset.travelerGroups.map((g) => g.id));
    for (const reqGroup of REQUIRED_TRAVELER_GROUP_IDS) {
      if (!groupIds.has(reqGroup)) {
        errors.push(`Missing required TravelerGroup "${reqGroup}".`);
      }
    }

    // 7 Guide Sections populated
    for (const secId of REQUIRED_GUIDE_SECTIONS) {
      const count = dataset.guideEntries.filter((g) => g.sectionId === secId).length;
      if (count === 0) {
        errors.push(`Guide section "${secId}" has 0 GuideEntry records.`);
      }
    }

    // Unresolved comment doco.kJ4K7BKtuXFsDvENuWTLNA
    if (!commentIds.has('doco.kJ4K7BKtuXFsDvENuWTLNA')) {
      errors.push('Missing unresolved Google Doc comment "doco.kJ4K7BKtuXFsDvENuWTLNA".');
    }

    // Specific 2026-11-28 Venue Findings checks
    const requireStatus = (id: string, expected: Place['operationalStatus']): Place | undefined => {
      const p = placeMap.get(id);
      if (!p) {
        errors.push(`Required verified venue "${id}" is missing.`);
        return undefined;
      }
      if (p.operationalStatus !== expected) {
        errors.push(
          `Venue "${id}" must have operationalStatus "${expected}", found "${p.operationalStatus}".`,
        );
      }
      return p;
    };

    requireStatus('jardin-encore', 'permanently-closed');
    requireStatus('awakening-wynn-theater', 'permanently-closed');
    requireStatus('castle-dome-cafe-zion-lodge', 'seasonal-closed');
    requireStatus('sonoma-traintown-railroad', 'seasonal-closed');
    requireStatus('zion-visitor-center-junior-ranger', 'holiday-schedule-warning');
    requireStatus('larson-family-winery', 'holiday-schedule-warning');
    requireStatus('wit-and-wisdom-sonoma', 'holiday-schedule-warning');

    const schulz = requireStatus('charles-m-schulz-museum', 'holiday-schedule-warning');
    if (schulz) {
      if (!schulz.statusSummary.en.includes('12:00 PM') || !schulz.statusSummary.en.includes('3:00 PM')) {
        errors.push(
          'charles-m-schulz-museum English statusSummary must document 12:00 PM & 3:00 PM NYE balloon drops.',
        );
      }
      if (!schulz.statusSummary['zh-TW'].includes('12:00') || !schulz.statusSummary['zh-TW'].includes('3:00')) {
        errors.push(
          'charles-m-schulz-museum zh-TW statusSummary must document 12:00 & 3:00 NYE balloon drops.',
        );
      }
    }

    const antelope = placeMap.get('antelope-canyon-x-taadidiin-tours');
    if (!antelope) {
      errors.push('Required venue "antelope-canyon-x-taadidiin-tours" is missing.');
    } else {
      if (antelope.plusCode !== 'RM9R+XH Page, Arizona') {
        errors.push(
          `antelope-canyon-x-taadidiin-tours must carry plusCode "RM9R+XH Page, Arizona" (received "${String(antelope.plusCode)}").`,
        );
      }
      if (
        !antelope.coordinates ||
        Math.abs(antelope.coordinates.lat - 36.819938) > 0.0001 ||
        Math.abs(antelope.coordinates.lng - -111.308563) > 0.0001
      ) {
        errors.push(
          'antelope-canyon-x-taadidiin-tours must carry verified coordinates (36.819938, -111.308563).',
        );
      }
      if (!antelope.appleMapsHazardWarning) {
        errors.push('antelope-canyon-x-taadidiin-tours must include appleMapsHazardWarning.');
      }
    }

    const emerald = placeMap.get('lower-emerald-pool-trailhead');
    if (!emerald) {
      errors.push('Required venue "lower-emerald-pool-trailhead" is missing.');
    } else {
      if (
        !emerald.accessAndStrollerNote.en.toLowerCase().includes('reopened') ||
        !emerald.accessAndStrollerNote['zh-TW'].includes('重新開放')
      ) {
        errors.push(
          'lower-emerald-pool-trailhead must note the Stop 5 pedestrian bridge reopening in both en and zh-TW.',
        );
      }
    }
  }

  return {
    valid: errors.length === 0,
    errors,
    stats: {
      placeCount: places.length,
      legCount: dataset.legs.length,
      dayPlanCount: dataset.dayPlans.length,
      timelineItemCount,
      guideEntryCount: dataset.guideEntries.length,
      actionAlertCount: dataset.actionAlerts.length,
      localizedFieldCount,
    },
  };
}
