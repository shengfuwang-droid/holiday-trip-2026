import type {
  DayPlan,
  Leg,
  Locale,
  LocalizedText,
  Place,
  PlaceRegion,
  TimelineItem,
  TravelerGroup,
  TravelerGroupId,
  TravelerId,
} from '../types/index.ts';
import { CALENDAR_WEEKDAY_LABELS, UI_LABELS, formatWeekHeading } from './i18n.ts';

export type ItineraryViewMode = 'week' | 'day';

export function normalizeItineraryViewMode(value: unknown): ItineraryViewMode {
  if (value === 'day') {
    return 'day';
  }
  return 'week';
}

export type CalendarRegionTone = 'vegas' | 'zion' | 'page' | 'bay' | 'sonoma';

export type WeekdayIndex = 0 | 1 | 2 | 3 | 4 | 5 | 6;

export interface CalendarHighlight {
  readonly id: string;
  readonly kind: TimelineItem['kind'];
  readonly bookingStatus: TimelineItem['bookingStatus'];
  readonly timeBadge: LocalizedText;
  readonly label: LocalizedText;
}

export type CalendarDayBadgeKind = 'couples-only' | 'split' | null;

export interface CalendarDaySummary {
  readonly date: string;
  readonly dayNumber: number;
  readonly legNumber: number | null;
  readonly weekdayIndex: WeekdayIndex;
  readonly shortDateLabel: LocalizedText;
  readonly holidayLabel?: LocalizedText;
  readonly isSplitDay: boolean;
  readonly dayBadgeKind: CalendarDayBadgeKind;
  readonly isExtendedReturn: boolean;
  readonly regionTone: CalendarRegionTone;
  readonly routeLabel: LocalizedText;
  readonly hasHotelStay: boolean;
  readonly lodgingLabel: LocalizedText;
  readonly highlights: readonly CalendarHighlight[];
  readonly anchorPlace: Place;
}

export type CalendarCellSlot =
  | {
      readonly kind: 'day';
      readonly weekdayIndex: WeekdayIndex;
      readonly date: string;
      readonly summary: CalendarDaySummary;
    }
  | {
      readonly kind: 'padding';
      readonly weekdayIndex: WeekdayIndex;
      readonly date: string;
      readonly shortDateLabel: LocalizedText;
    };

export interface CalendarWeekGroup {
  readonly id: string;
  readonly weekNumber: number;
  readonly weekStartDate: string;
  readonly weekEndDate: string;
  readonly title: LocalizedText;
  readonly slots: readonly CalendarCellSlot[];
  readonly activeDays: readonly CalendarDaySummary[];
}

export interface CalendarSummaryModel {
  readonly groupId: TravelerGroupId;
  readonly weeks: readonly CalendarWeekGroup[];
  readonly extendedReturnDays: readonly CalendarDaySummary[];
}

export interface BuildCalendarSummaryOptions {
  readonly dayPlans: readonly DayPlan[];
  readonly legs: readonly Leg[];
  readonly placesById: ReadonlyMap<string, Place>;
  readonly groupId: TravelerGroupId;
  readonly coreStartDate?: string;
}

const EN_MONTH_SHORT = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
] as const;

const MS_PER_DAY = 86_400_000;

function toWeekdayIndex(utcDay: number): WeekdayIndex {
  if (
    utcDay === 0 ||
    utcDay === 1 ||
    utcDay === 2 ||
    utcDay === 3 ||
    utcDay === 4 ||
    utcDay === 5 ||
    utcDay === 6
  ) {
    return utcDay;
  }
  return 0;
}

function parseIsoUtcMidday(dateIso: string): Date {
  const parts = dateIso.split('-');
  const year = Number(parts[0] ?? 2026);
  const month = Number(parts[1] ?? 1);
  const day = Number(parts[2] ?? 1);
  return new Date(Date.UTC(year, month - 1, day, 12, 0, 0));
}

function formatIsoUtc(dt: Date): string {
  const y = String(dt.getUTCFullYear()).padStart(4, '0');
  const m = String(dt.getUTCMonth() + 1).padStart(2, '0');
  const d = String(dt.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function addUtcDays(dateIso: string, deltaDays: number): string {
  const dt = parseIsoUtcMidday(dateIso);
  dt.setUTCDate(dt.getUTCDate() + deltaDays);
  return formatIsoUtc(dt);
}

function getWeekSundayIso(dateIso: string): string {
  const dt = parseIsoUtcMidday(dateIso);
  const weekday = dt.getUTCDay();
  dt.setUTCDate(dt.getUTCDate() - weekday);
  return formatIsoUtc(dt);
}

function formatShortMonthDay(dateIso: string): LocalizedText {
  const dt = parseIsoUtcMidday(dateIso);
  const monthIdx = dt.getUTCMonth();
  const dayNum = dt.getUTCDate();
  const enMonth = EN_MONTH_SHORT[monthIdx] ?? 'Jan';
  return {
    en: `${enMonth} ${dayNum}`,
    'zh-TW': `${monthIdx + 1}/${dayNum}`,
  };
}

function formatShortDateWeekday(dateIso: string, includeYear: boolean): LocalizedText {
  const dt = parseIsoUtcMidday(dateIso);
  const year = dt.getUTCFullYear();
  const monthIdx = dt.getUTCMonth();
  const dayNum = dt.getUTCDate();
  const wd = toWeekdayIndex(dt.getUTCDay());
  const enMonth = EN_MONTH_SHORT[monthIdx] ?? 'Jan';
  const weekdayLabel = CALENDAR_WEEKDAY_LABELS[wd] ?? UI_LABELS.weekdaySun;
  const enWd = weekdayLabel.en;
  const zhWd = weekdayLabel['zh-TW'];

  if (includeYear) {
    return {
      en: `${enWd}, ${enMonth} ${dayNum}, ${year}`,
      'zh-TW': `${year}/${monthIdx + 1}/${dayNum}（${zhWd}）`,
    };
  }
  return {
    en: `${enWd}, ${enMonth} ${dayNum}`,
    'zh-TW': `${monthIdx + 1}/${dayNum}（${zhWd}）`,
  };
}

export function mapPlaceRegionToCalendarTone(region: PlaceRegion): CalendarRegionTone {
  switch (region) {
    case 'las-vegas':
      return 'vegas';
    case 'zion-utah':
      return 'zion';
    case 'page-az':
      return 'page';
    case 'sonoma-ca':
      return 'sonoma';
    case 'airports':
      return 'bay';
  }
}

export function isCouplesPreTripDay(day: DayPlan): boolean {
  return day.travelerGroups.includes('couples-dec19-21');
}

export function resolveDayBadgeKind(day: DayPlan): CalendarDayBadgeKind {
  if (isCouplesPreTripDay(day)) {
    return 'couples-only';
  }
  if (day.isSplitDay) {
    return 'split';
  }
  return null;
}

export function isCouplesOnlyBooking(
  travelerGroups: readonly TravelerGroup[],
  itemTravelerGroups: readonly TravelerGroupId[],
  travelerIds: readonly TravelerId[],
): boolean {
  if (!itemTravelerGroups.includes('couples-dec19-21') || travelerIds.length === 0) {
    return false;
  }
  const couplesMembers = travelerGroups.find((g) => g.id === 'couples-dec19-21')?.memberIds;
  if (!couplesMembers || couplesMembers.length === 0) {
    return false;
  }
  const couplesMemberSet: ReadonlySet<TravelerId> = new Set(couplesMembers);
  return travelerIds.every((id) => couplesMemberSet.has(id));
}

function isZionAntelopeSplitDay(day: DayPlan): boolean {
  return (
    day.travelerGroups.includes('dec26-zion') ||
    day.travelerGroups.includes('dec26-antelope')
  );
}

function hasCompetingSplitGroups(day: DayPlan): boolean {
  return day.isSplitDay && day.travelerGroups.filter((g) => g !== 'all').length >= 2;
}

export function resolveCalendarRegionTone(
  day: DayPlan,
  leg: Leg | undefined,
  placesById: ReadonlyMap<string, Place>,
  groupId: TravelerGroupId,
): CalendarRegionTone {
  if (hasCompetingSplitGroups(day) && groupId !== 'all') {
    for (const item of day.items) {
      if (
        (item.kind === 'tour' ||
          item.kind === 'shuttle' ||
          item.kind === 'activity' ||
          item.kind === 'drive') &&
        item.placeId
      ) {
        const itemPlace = placesById.get(item.placeId);
        if (itemPlace) {
          return mapPlaceRegionToCalendarTone(itemPlace.region);
        }
      }
    }
  }

  if (day.lodgingPlaceId) {
    const lodgingPlace = placesById.get(day.lodgingPlaceId);
    if (lodgingPlace) {
      return mapPlaceRegionToCalendarTone(lodgingPlace.region);
    }
  }

  if (leg?.lodgingPlaceId) {
    const legPlace = placesById.get(leg.lodgingPlaceId);
    if (legPlace) {
      return mapPlaceRegionToCalendarTone(legPlace.region);
    }
  }

  for (let idx = day.items.length - 1; idx >= 0; idx -= 1) {
    const item = day.items[idx];
    if (!item || item.kind === 'hotel-checkout') {
      continue;
    }
    if (item.placeId) {
      const itemPlace = placesById.get(item.placeId);
      if (itemPlace) {
        return mapPlaceRegionToCalendarTone(itemPlace.region);
      }
    }
  }

  return 'bay';
}

function buildConciseRouteLabel(day: DayPlan, groupId: TravelerGroupId): LocalizedText {
  if (isZionAntelopeSplitDay(day)) {
    if (groupId === 'dec26-zion') {
      return UI_LABELS.calendarRouteDec26Zion;
    }
    if (groupId === 'dec26-antelope') {
      return UI_LABELS.calendarRouteDec26Antelope;
    }
    return UI_LABELS.calendarRouteDec26All;
  }
  return day.regionLabel;
}

function buildConciseLodgingLabel(day: DayPlan): LocalizedText {
  const cleanEn = day.lodgingLabel.en.replace(/\s*\([^)]*\)\s*$/u, '').trim();
  const cleanZh = day.lodgingLabel['zh-TW'].replace(/\s*[（(][^）)]*[）)]\s*$/u, '').trim();
  return {
    en: cleanEn.length > 0 ? cleanEn : day.lodgingLabel.en,
    'zh-TW': cleanZh.length > 0 ? cleanZh : day.lodgingLabel['zh-TW'],
  };
}

const TIMEZONE_SUFFIX_RE =
  /\b((?:AZ\/)?(?:M[SD]?T|P[SD]?T|E[SD]?T|C[SD]?T|H[SD]?T|AK[SD]?T|UTC))\s*$/i;
const MERIDIEM_RE = /\b([AP]M)\b/i;

export function shortenTimeBadge(raw: string, locale: Locale): string {
  const trimmed = raw.trim();
  if (locale === 'en') {
    const showMatch = /Doors\s*\/\s*([^/]+?)\s*Show/i.exec(trimmed);
    if (showMatch?.[1]) {
      return showMatch[1].trim();
    }
    const checkoutMatch = /Check-Out by\s+([0-9:]+\s*[AP]M(?:\s*[A-Z/]{2,6})?)/i.exec(trimmed);
    if (checkoutMatch?.[1]) {
      return `By ${checkoutMatch[1].trim()}`;
    }
  } else {
    const showMatchZh = /入場[／/]\s*([0-9]{1,2}:[0-9]{2})\s*開演/u.exec(trimmed);
    if (showMatchZh?.[1]) {
      return showMatchZh[1].trim();
    }
    const checkoutMatchZh = /([0-9]{1,2}:[0-9]{2}(?:\s*[A-Z/]{2,6})?)\s*前退房/u.exec(trimmed);
    if (checkoutMatchZh?.[1]) {
      return `${checkoutMatchZh[1].trim()} 前`;
    }
  }

  const noParens = trimmed.replace(/\s*[（(][^）)]*[）)]/gu, '').trim();
  const arrowLeft = noParens.split('→')[0]?.trim() ?? noParens;
  const rangeParts = arrowLeft.split(/\s*[–—-]\s*/);
  const rawStart = (rangeParts[0] ?? arrowLeft)
    .replace(/\s+(?:Mon|Tue|Wed|Thu|Fri|Sat|Sun)\b.*$/i, '')
    .trim();

  if (rawStart.length === 0) {
    return trimmed;
  }

  if (rangeParts.length <= 1) {
    return rawStart;
  }

  const rawEnd = (rangeParts[rangeParts.length - 1] ?? '').trim();
  let result = rawStart;

  if (/\d/.test(result) && !MERIDIEM_RE.test(result)) {
    const endMeridiem = MERIDIEM_RE.exec(rawEnd);
    if (endMeridiem?.[1]) {
      result = `${result} ${endMeridiem[1].toUpperCase()}`;
    }
  }

  if (/\d/.test(result) && !TIMEZONE_SUFFIX_RE.test(result)) {
    const endTz = TIMEZONE_SUFFIX_RE.exec(rawEnd);
    if (endTz?.[1]) {
      result = `${result} ${endTz[1]}`;
    }
  }

  return result;
}

function cleanHighlightLabelEn(raw: string): string {
  return raw
    .replace(/^\[[^\]]+\]\s*/u, '')
    .replace(
      /^(?:Extended Return Flight|Return Flight|Flight Arrival|Flight|Welcome Family Dinner|Reunited Family Dinner|Christmas Eve Dinner|Christmas Day Dinner|New Year's Eve Dinner|Dinner|Breakfast|Show|Hotel Check-In):\s*/iu,
      '',
    )
    .replace(/\s*\((?:On-Site\s*·\s*)?7 Guests\)/giu, '')
    .replace(/\s*·\s*7 Guests\)/giu, ')')
    .trim();
}

function cleanHighlightLabelZh(raw: string): string {
  return raw
    .replace(/^\[[^\]]+\]\s*/u, '')
    .replace(
      /^(?:全家團圓迎賓晚餐|全家團圓晚餐|平安夜晚餐|聖誕節大餐|跨年大餐|沉浸式演出|返程航班|航班抵達|航班|晚餐|早餐|早午餐)：\s*/u,
      '',
    )
    .replace(/[（(]7\s*位[）)]/gu, '')
    .replace(/\s*·\s*7\s*位([）)])/gu, (_match, closeParen: string) => closeParen)
    .trim();
}

function scoreTimelineItem(
  item: TimelineItem,
  day: DayPlan,
  tourOrFlightPlaceIds: ReadonlySet<string>,
  maxHighlights: number,
): number {
  if (item.kind === 'flight') {
    return 100;
  }
  if (item.kind === 'show' || item.kind === 'tour') {
    return 95;
  }
  if (item.kind === 'drive') {
    if (
      item.placeId &&
      tourOrFlightPlaceIds.has(item.placeId) &&
      day.items.length > maxHighlights
    ) {
      return 62;
    }
    return 90;
  }
  if (
    item.kind === 'dining' &&
    (item.bookingStatus === 'confirmed' || item.bookingStatus === 'conflict')
  ) {
    return 85;
  }
  if (item.kind === 'shuttle' && item.bookingStatus === 'confirmed') {
    return 80;
  }
  if (item.kind === 'rental-car' && item.bookingStatus === 'confirmed') {
    return 75;
  }
  if (
    item.kind === 'hotel-checkout' &&
    (day.regionLabel.en.includes('→') || item.bookingStatus === 'unbooked')
  ) {
    return 70;
  }
  if (item.kind === 'activity' && item.bookingStatus === 'confirmed') {
    return 65;
  }
  if (item.kind === 'activity' || item.kind === 'shuttle' || item.kind === 'dining') {
    return 60;
  }
  return 20;
}

export function selectDayHighlights(
  day: DayPlan,
  maxHighlights = 3,
): readonly CalendarHighlight[] {
  if (day.items.length === 0) {
    return [];
  }

  const tourOrFlightPlaceIds = new Set<string>();
  for (const item of day.items) {
    if ((item.kind === 'tour' || item.kind === 'flight') && item.placeId) {
      tourOrFlightPlaceIds.add(item.placeId);
    }
  }

  const scored = day.items.map((item, index) => ({
    item,
    index,
    score: scoreTimelineItem(item, day, tourOrFlightPlaceIds, maxHighlights),
  }));

  const highCommitmentCount = scored.filter((entry) => entry.score >= 70).length;
  const nonRoutineCount = scored.filter((entry) => entry.score >= 60).length;

  const eligible = scored.filter((entry) => {
    if (entry.score <= 20) {
      return nonRoutineCount < 2;
    }
    if (entry.score === 60 && highCommitmentCount >= 2) {
      return false;
    }
    return true;
  });

  const pool = eligible.length > 0 ? eligible : scored;
  const topByScore = [...pool]
    .sort((a, b) => b.score - a.score || a.index - b.index)
    .slice(0, maxHighlights)
    .sort((a, b) => a.index - b.index);

  return topByScore.map(({ item }) => ({
    id: item.id,
    kind: item.kind,
    bookingStatus: item.bookingStatus,
    timeBadge: {
      en: shortenTimeBadge(item.timeLabel.en, 'en'),
      'zh-TW': shortenTimeBadge(item.timeLabel['zh-TW'], 'zh-TW'),
    },
    label: {
      en: cleanHighlightLabelEn(item.title.en),
      'zh-TW': cleanHighlightLabelZh(item.title['zh-TW']),
    },
  }));
}

const REGIONAL_FALLBACK_PLACE_ID: Readonly<Record<CalendarRegionTone, string>> = {
  vegas: 'harry-reid-international-airport-las',
  zion: 'red-cliffs-lodge-zion',
  page: 'antelope-canyon-x-taadidiin-tours',
  sonoma: 'the-lodge-at-sonoma-resort',
  bay: 'sfo-airport',
};

export function resolveDayAnchorPlace(
  day: DayPlan,
  leg: Leg | undefined,
  placesById: ReadonlyMap<string, Place>,
  groupId: TravelerGroupId,
  regionTone: CalendarRegionTone,
): Place {
  const lodgingPlace = day.lodgingPlaceId ? placesById.get(day.lodgingPlaceId) : undefined;

  if (hasCompetingSplitGroups(day) && groupId !== 'all') {
    for (const item of day.items) {
      if (
        (item.kind === 'tour' ||
          item.kind === 'shuttle' ||
          item.kind === 'activity' ||
          item.kind === 'drive') &&
        item.placeId
      ) {
        const excursionPlace = placesById.get(item.placeId);
        if (excursionPlace && (!lodgingPlace || excursionPlace.region !== lodgingPlace.region)) {
          return excursionPlace;
        }
      }
    }
  }

  if (lodgingPlace) {
    return lodgingPlace;
  }

  // Prefer flight / tour / show / drive venue before routine morning checkout
  for (const item of day.items) {
    if (
      (item.kind === 'flight' ||
        item.kind === 'tour' ||
        item.kind === 'show' ||
        item.kind === 'drive') &&
      item.placeId
    ) {
      const found = placesById.get(item.placeId);
      if (found) {
        return found;
      }
    }
  }

  for (const item of day.items) {
    if (item.placeId) {
      const found = placesById.get(item.placeId);
      if (found) {
        return found;
      }
    }
    for (const relId of item.relatedPlaceIds ?? []) {
      const rel = placesById.get(relId);
      if (rel) {
        return rel;
      }
    }
  }

  if (leg?.lodgingPlaceId) {
    const legPlace = placesById.get(leg.lodgingPlaceId);
    if (legPlace) {
      return legPlace;
    }
  }

  const regionalFallback = placesById.get(REGIONAL_FALLBACK_PLACE_ID[regionTone]);
  if (regionalFallback) {
    return regionalFallback;
  }

  const firstAny = placesById.values().next().value;
  if (firstAny) {
    return firstAny;
  }

  throw new Error(
    `Cannot resolve verified Google Maps anchor Place for DayPlan(${day.date}): placesById is empty.`,
  );
}

function buildDaySummary(
  day: DayPlan,
  leg: Leg | undefined,
  placesById: ReadonlyMap<string, Place>,
  groupId: TravelerGroupId,
): CalendarDaySummary {
  const dt = parseIsoUtcMidday(day.date);
  const weekdayIndex = toWeekdayIndex(dt.getUTCDay());
  const isExtendedReturn = Boolean(day.isExtendedReturn);
  const regionTone = resolveCalendarRegionTone(day, leg, placesById, groupId);
  const anchorPlace = resolveDayAnchorPlace(day, leg, placesById, groupId, regionTone);

  return {
    date: day.date,
    dayNumber: day.dayNumber,
    legNumber: leg ? leg.legNumber : null,
    weekdayIndex,
    shortDateLabel: formatShortDateWeekday(day.date, isExtendedReturn),
    holidayLabel: day.holidayLabel,
    isSplitDay: day.isSplitDay,
    dayBadgeKind: resolveDayBadgeKind(day),
    isExtendedReturn,
    regionTone,
    routeLabel: buildConciseRouteLabel(day, groupId),
    hasHotelStay: day.lodgingPlaceId !== null,
    lodgingLabel: buildConciseLodgingLabel(day),
    highlights: selectDayHighlights(day, 3),
    anchorPlace,
  };
}

function buildWeekRangeLabel(activeDays: readonly CalendarDaySummary[]): LocalizedText {
  const first = activeDays[0];
  const last = activeDays[activeDays.length - 1];
  if (!first || !last) {
    return { en: '', 'zh-TW': '' };
  }
  const firstMd = formatShortMonthDay(first.date);
  if (first.date === last.date) {
    return firstMd;
  }
  const lastMd = formatShortMonthDay(last.date);
  return {
    en: `${firstMd.en} – ${lastMd.en}`,
    'zh-TW': `${firstMd['zh-TW']} – ${lastMd['zh-TW']}`,
  };
}

export function buildCalendarSummary(options: BuildCalendarSummaryOptions): CalendarSummaryModel {
  const { dayPlans, legs, placesById, groupId, coreStartDate = '2026-12-19' } = options;
  const legById = new Map(legs.map((l) => [l.id, l]));

  const coreDays: CalendarDaySummary[] = [];
  const extendedReturnDays: CalendarDaySummary[] = [];

  for (const day of dayPlans) {
    const leg = legById.get(day.legId);
    const summary = buildDaySummary(day, leg, placesById, groupId);
    if (summary.isExtendedReturn) {
      extendedReturnDays.push(summary);
    } else {
      coreDays.push(summary);
    }
  }

  // Group contiguous/core days into US Sunday–Saturday calendar weeks
  const weeksMap = new Map<string, Map<string, CalendarDaySummary>>();
  for (const summary of coreDays) {
    const sundayIso = getWeekSundayIso(summary.date);
    let bucket = weeksMap.get(sundayIso);
    if (!bucket) {
      bucket = new Map<string, CalendarDaySummary>();
      weeksMap.set(sundayIso, bucket);
    }
    bucket.set(summary.date, summary);
  }

  const anchorSundayMs = parseIsoUtcMidday(getWeekSundayIso(coreStartDate)).getTime();
  const sortedWeekSundays = Array.from(weeksMap.keys()).sort((a, b) => a.localeCompare(b));

  const weeks: CalendarWeekGroup[] = sortedWeekSundays.map((sundayIso, idx) => {
    const dayMap = weeksMap.get(sundayIso) ?? new Map<string, CalendarDaySummary>();
    const slots: CalendarCellSlot[] = [];
    const activeDays: CalendarDaySummary[] = [];

    for (let offset = 0; offset < 7; offset += 1) {
      const slotDate = addUtcDays(sundayIso, offset);
      const weekdayIndex = toWeekdayIndex(offset);
      const activeSummary = dayMap.get(slotDate);
      if (activeSummary) {
        slots.push({
          kind: 'day',
          weekdayIndex,
          date: slotDate,
          summary: activeSummary,
        });
        activeDays.push(activeSummary);
      } else {
        slots.push({
          kind: 'padding',
          weekdayIndex,
          date: slotDate,
          shortDateLabel: formatShortMonthDay(slotDate),
        });
      }
    }

    const weekDiff = Math.round(
      (parseIsoUtcMidday(sundayIso).getTime() - anchorSundayMs) / (7 * MS_PER_DAY),
    );
    const weekNumber = weekDiff >= 0 ? weekDiff + 1 : idx + 1;
    const rangeLabel = buildWeekRangeLabel(activeDays);

    return {
      id: `week-${sundayIso}`,
      weekNumber,
      weekStartDate: sundayIso,
      weekEndDate: addUtcDays(sundayIso, 6),
      title: {
        en: formatWeekHeading(weekNumber, rangeLabel.en, 'en'),
        'zh-TW': formatWeekHeading(weekNumber, rangeLabel['zh-TW'], 'zh-TW'),
      },
      slots,
      activeDays,
    };
  });

  return {
    groupId,
    weeks,
    extendedReturnDays,
  };
}
