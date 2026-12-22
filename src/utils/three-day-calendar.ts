import type {
  DayPlan,
  Leg,
  Locale,
  LocalizedText,
  Place,
  TimelineItem,
  TimelineItemKind,
} from '../types/index.ts';
import {
  type CalendarDayBadgeKind,
  type CalendarRegionTone,
  resolveCalendarRegionTone,
  resolveDayAnchorPlace,
  resolveDayBadgeKind,
} from './calendar-summary.ts';
import { CALENDAR_WEEKDAY_LABELS, UI_LABELS } from './i18n.ts';

export type ItineraryViewMode = '3day' | 'week' | 'day';

export const DEFAULT_ITINERARY_VIEW_MODE: ItineraryViewMode = '3day';

export function normalizeItineraryViewMode(value: unknown): ItineraryViewMode {
  if (value === '3day' || value === 'week' || value === 'day') {
    return value;
  }
  return DEFAULT_ITINERARY_VIEW_MODE;
}

export const THREE_DAY_WINDOW_SIZE = 3;
export const MIN_EVENT_SPAN_MINUTES = 45;
export const MINUTES_PER_DAY = 24 * 60;

export const DEFAULT_START_HOUR = 7;
export const DEFAULT_END_HOUR = 20;

export type ThreeDayEventTone =
  | 'flight'
  | 'transit'
  | 'lodging'
  | 'meal'
  | 'activity'
  | 'alert';

export interface PacificNow {
  readonly dateIso: string;
  readonly minutesFromMidnight: number;
}

export interface ThreeDayWindowShift {
  readonly startIndex: number;
  readonly canPrev: boolean;
  readonly canNext: boolean;
}

export interface TimeRangeMinutes {
  readonly startMinutes: number;
  readonly endMinutes: number;
}

export interface PositionedThreeDayEvent {
  readonly item: TimelineItem;
  readonly startMinutes: number;
  readonly endMinutes: number;
  readonly columnIndex: number;
  readonly columnCount: number;
  readonly tone: ThreeDayEventTone;
  readonly compactTitle: LocalizedText;
}

export interface PackedDayEvents {
  readonly allDayItems: readonly TimelineItem[];
  readonly positionedEvents: readonly PositionedThreeDayEvent[];
}

export interface ThreeDayColumnModel {
  readonly day: DayPlan;
  readonly date: string;
  readonly dayNumber: number;
  readonly dayOfMonth: number;
  readonly weekdayLabel: LocalizedText;
  readonly shortDateLabel: LocalizedText;
  readonly compactRegionLabel: LocalizedText;
  readonly compactLodgingLabel: LocalizedText;
  readonly hasHotelStay: boolean;
  readonly holidayLabel?: LocalizedText;
  readonly dayBadgeKind: CalendarDayBadgeKind;
  readonly regionTone: CalendarRegionTone;
  readonly anchorPlace?: Place;
  readonly isToday: boolean;
  readonly allDayItems: readonly TimelineItem[];
  readonly positionedEvents: readonly PositionedThreeDayEvent[];
}

export interface ThreeDayGridModel {
  readonly windowDays: readonly DayPlan[];
  readonly columns: readonly ThreeDayColumnModel[];
  readonly extendedReturnDays: readonly DayPlan[];
  readonly windowStartIndex: number;
  readonly totalCoreDays: number;
  readonly rangeLabel: LocalizedText;
  readonly startHour: number;
  readonly endHour: number;
  readonly hours: readonly number[];
  readonly canPrev: boolean;
  readonly canNext: boolean;
  readonly todayIso?: string;
  readonly todayInCoreTrip: boolean;
  readonly todayWindowStartIndex: number | null;
  readonly nowMinutes?: number;
}

export interface BuildThreeDayGridExtras {
  readonly legs?: readonly Leg[];
  readonly placesById?: ReadonlyMap<string, Place>;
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

const FALLBACK_DURATION_MINUTES: Readonly<Record<TimelineItemKind, number>> = {
  flight: 120,
  drive: 90,
  'rental-car': 60,
  'hotel-checkin': 60,
  'hotel-checkout': 60,
  dining: 75,
  show: 120,
  tour: 90,
  shuttle: 90,
  activity: 90,
};

const PERIOD_FALLBACK_START_MINUTES: Readonly<Record<TimelineItem['period'], number>> = {
  morning: 9 * 60,
  afternoon: 13 * 60 + 30,
  evening: 18 * 60,
};

function parseIsoUtcMidday(dateIso: string): Date {
  const parts = dateIso.split('-');
  const year = Number(parts[0] ?? 2026);
  const month = Number(parts[1] ?? 1);
  const day = Number(parts[2] ?? 1);
  return new Date(Date.UTC(year, month - 1, day, 12, 0, 0));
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

export function partitionCoreAndExtendedDays(days: readonly DayPlan[]): {
  readonly coreDays: readonly DayPlan[];
  readonly extendedReturnDays: readonly DayPlan[];
} {
  const coreDays: DayPlan[] = [];
  const extendedReturnDays: DayPlan[] = [];
  for (const day of days) {
    if (day.isExtendedReturn) {
      extendedReturnDays.push(day);
    } else {
      coreDays.push(day);
    }
  }
  return { coreDays, extendedReturnDays };
}

export function resolveInitialThreeDayStart(
  coreDays: readonly DayPlan[],
  todayIso?: string,
): number {
  const maxStart = Math.max(0, coreDays.length - THREE_DAY_WINDOW_SIZE);
  if (!todayIso) {
    return 0;
  }
  const matchIdx = coreDays.findIndex((day) => day.date === todayIso);
  if (matchIdx < 0) {
    return 0;
  }
  return Math.min(Math.max(0, matchIdx), maxStart);
}

export function shiftThreeDayWindow(
  currentStart: number,
  delta: number,
  totalCoreDays: number,
): ThreeDayWindowShift {
  const maxStart = Math.max(0, totalCoreDays - THREE_DAY_WINDOW_SIZE);
  const clampedStart = Math.min(Math.max(0, currentStart + delta), maxStart);
  return {
    startIndex: clampedStart,
    canPrev: clampedStart > 0,
    canNext: clampedStart < maxStart,
  };
}

export function getPacificNow(now: Date = new Date()): PacificNow {
  try {
    const formatter = new Intl.DateTimeFormat('en-US', {
      timeZone: 'America/Los_Angeles',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hourCycle: 'h23',
    });
    const parts = formatter.formatToParts(now);
    const getPart = (type: Intl.DateTimeFormatPartTypes): string =>
      parts.find((p) => p.type === type)?.value ?? '';

    const year = getPart('year');
    const month = getPart('month');
    const day = getPart('day');
    const rawHour = Number(getPart('hour'));
    const rawMinute = Number(getPart('minute'));

    if (
      year.length === 4 &&
      month.length === 2 &&
      day.length === 2 &&
      Number.isFinite(rawHour) &&
      Number.isFinite(rawMinute)
    ) {
      const hour = rawHour === 24 ? 0 : Math.min(23, Math.max(0, rawHour));
      const minute = Math.min(59, Math.max(0, rawMinute));
      return {
        dateIso: `${year}-${month}-${day}`,
        minutesFromMidnight: hour * 60 + minute,
      };
    }
  } catch {
    // Fall back to UTC-8 approximation only if Intl timezone data is unavailable
  }

  const pstMs = now.getTime() - 8 * 60 * 60 * 1000;
  const fallback = new Date(pstMs);
  const y = String(fallback.getUTCFullYear()).padStart(4, '0');
  const m = String(fallback.getUTCMonth() + 1).padStart(2, '0');
  const d = String(fallback.getUTCDate()).padStart(2, '0');
  return {
    dateIso: `${y}-${m}-${d}`,
    minutesFromMidnight: fallback.getUTCHours() * 60 + fallback.getUTCMinutes(),
  };
}

export function isAllDayTimelineItem(item: TimelineItem): boolean {
  return item.timeLabel.en.trim().toLowerCase() === 'all day';
}

function parseClockMinutes(clockRaw: string, meridiemRaw?: string): number | null {
  const clockMatch = /^(\d{1,2})(?::(\d{2}))?$/.exec(clockRaw.trim());
  if (!clockMatch || !clockMatch[1]) {
    return null;
  }
  const rawHour = Number(clockMatch[1]);
  const minute = clockMatch[2] !== undefined ? Number(clockMatch[2]) : 0;
  if (!Number.isInteger(rawHour) || !Number.isInteger(minute) || minute < 0 || minute > 59) {
    return null;
  }

  if (meridiemRaw) {
    const meridiem = meridiemRaw.toUpperCase();
    if (rawHour < 1 || rawHour > 12) {
      return null;
    }
    let hour24 = rawHour % 12;
    if (meridiem === 'PM') {
      hour24 += 12;
    }
    return hour24 * 60 + minute;
  }

  if (rawHour < 0 || rawHour > 24 || (rawHour === 24 && minute > 0)) {
    return null;
  }
  return rawHour * 60 + minute;
}

const TIME_RANGE_RE =
  /~?\s*(\d{1,2}(?::\d{2})?)\s*([AP]M)?(?:\s*[A-Z/]{2,6})?\s*[–—-]\s*~?\s*(\d{1,2}(?::\d{2})?)\s*([AP]M)?/i;

function extractExplicitEndMinutes(
  text: string,
  startMinutes: number,
): number | null {
  const match = TIME_RANGE_RE.exec(text);
  if (!match || !match[3]) {
    return null;
  }
  const startMeridiem = match[2]?.toUpperCase();
  const endMeridiem = match[4]?.toUpperCase();
  const resolvedEndMeridiem =
    endMeridiem ?? startMeridiem ?? (startMinutes >= 12 * 60 ? 'PM' : 'AM');

  const endClock = parseClockMinutes(match[3], resolvedEndMeridiem);
  if (endClock === null) {
    return null;
  }

  if (endClock > startMinutes) {
    return endClock;
  }

  // Handle cross-midnight ranges such as "11:00 PM – 1:00 AM"
  if (startMinutes >= 12 * 60 && endClock < 12 * 60 && endMeridiem === 'AM') {
    return MINUTES_PER_DAY;
  }

  return null;
}

export function parseTimeLabelRangeMinutes(
  startTime24h: string,
  timeLabelEn: string,
  kind: TimelineItemKind,
  fallbackPeriod: TimelineItem['period'] = 'morning',
): TimeRangeMinutes {
  const parsedStart = parseClockMinutes(startTime24h);
  let startMinutes = parsedStart ?? PERIOD_FALLBACK_START_MINUTES[fallbackPeriod];

  // If startTime24h was absent/unparseable, try extracting the first clock time from timeLabelEn
  if (parsedStart === null) {
    const firstClockMatch = /(\d{1,2}(?::\d{2})?)\s*([AP]M)/i.exec(timeLabelEn);
    if (firstClockMatch?.[1] && firstClockMatch[2]) {
      const fromLabel = parseClockMinutes(firstClockMatch[1], firstClockMatch[2]);
      if (fromLabel !== null) {
        startMinutes = fromLabel;
      }
    }
  }

  startMinutes = Math.min(MINUTES_PER_DAY - 1, Math.max(0, startMinutes));

  // Ignore parenthetical notes (e.g. "6:00 PM MT (Arrive ~5:00–5:15 PM)" or "Morning (~8:30–9:00 AM)") and cross-day arrow destinations
  const beforeArrow = timeLabelEn.split('→')[0] ?? timeLabelEn;
  const withoutParens = beforeArrow.replace(/\([^)]*\)/g, ' ').trim();

  const explicitEnd = extractExplicitEndMinutes(withoutParens, startMinutes);

  const rawEnd =
    explicitEnd !== null
      ? explicitEnd
      : startMinutes + FALLBACK_DURATION_MINUTES[kind];

  const endMinutes = Math.min(
    MINUTES_PER_DAY,
    Math.max(rawEnd, startMinutes + MIN_EVENT_SPAN_MINUTES),
  );

  return { startMinutes, endMinutes };
}

export function resolveThreeDayEventTone(item: TimelineItem): ThreeDayEventTone {
  if (item.bookingStatus === 'conflict') {
    return 'alert';
  }
  switch (item.kind) {
    case 'flight':
      return 'flight';
    case 'drive':
    case 'rental-car':
    case 'shuttle':
      return 'transit';
    case 'hotel-checkin':
    case 'hotel-checkout':
      return 'lodging';
    case 'dining':
      return 'meal';
    case 'show':
    case 'tour':
    case 'activity':
      return 'activity';
  }
}

function cleanCompactEventTitleEn(raw: string): string {
  const trimmed = raw.trim();
  const groupPrefixMatch = /^\[(Antelope|Zion Shuttle)\s+Group\]\s*(.+)$/iu.exec(trimmed);
  const prefix = groupPrefixMatch?.[1]
    ? groupPrefixMatch[1].toLowerCase().startsWith('antelope')
      ? 'Antelope: '
      : 'Zion: '
    : '';
  const body = groupPrefixMatch?.[2] ?? trimmed;

  const cleaned = body
    .replace(
      /^(?:Extended Return Flight|Return Flight|Flight Arrival|Flight|Welcome Family Dinner|Reunited Family Dinner|Christmas Eve Dinner|Christmas Day Dinner|Christmas Day Breakfast|New Year's Eve Dinner|New Year's Day Dinner|Optional Kid\/Senior Sightseeing|Optional Christmas Eve BBQ Lunch|Early Airport Transfer|2nd Rental Car Pick-Up|Rental Car Pick-Up|Early Check-Out|Hotel Check-In|Hotel Check-Out|Check-Out|Dinner|Breakfast|Movie|Show):\s*/iu,
      '',
    )
    .replace(/\s*\((?:On-Site(?:\s+at\s+Hotel)?\s*·\s*)?7 Guests\)/giu, '')
    .replace(/\s*·\s*7 Guests\)/giu, ')')
    .replace(/\s*\(3 Rooms(?:\s*·\s*1 Night)?\)/giu, '')
    .replace(/\s*—\s*(?:Shengfu & Wanning|Polin, Meiyin, Enyu, PJ & Likuan Chen|Polin, Meiyin, Enyu & PJ|Likuan Chen)$/iu, '')
    .trim();

  return `${prefix}${cleaned.length > 0 ? cleaned : body}`;
}

function cleanCompactEventTitleZh(raw: string): string {
  const trimmed = raw.trim();
  const groupPrefixMatch = /^[【\[]([^】\]]+)[】\]]\s*(.+)$/u.exec(trimmed);
  const rawGroup = groupPrefixMatch?.[1] ?? '';
  const prefix = rawGroup.includes('Antelope')
    ? 'Antelope：'
    : rawGroup.includes('Zion')
      ? 'Zion：'
      : '';
  const body = groupPrefixMatch?.[2] ?? trimmed;

  const cleaned = body
    .replace(
      /^(?:全家團圓迎賓晚餐|全家團圓晚餐|平安夜晚餐|聖誕節大餐|聖誕節早餐|跨年大餐|元旦晚餐|延伸返程航班|返程航班|航班抵達|航班|沉浸式演出|電影|租車取車|第\s*2\s*輛租車取車|飯店入住|辦理入住|飯店退房|提前退房|退房|晚餐|早餐|早午餐)：\s*/u,
      '',
    )
    .replace(/[（(]7\s*位[）)]/gu, '')
    .replace(/\s*·\s*7\s*位([）)])/gu, (_m, closeParen: string) => closeParen)
    .replace(/[（(]3\s*間房(?:[ ·]*1\s*晚)?[）)]/gu, '')
    .trim();

  return `${prefix}${cleaned.length > 0 ? cleaned : body}`;
}

export function formatCompactEventTitle(item: TimelineItem): LocalizedText {
  return {
    en: cleanCompactEventTitleEn(item.title.en),
    'zh-TW': cleanCompactEventTitleZh(item.title['zh-TW']),
  };
}

export function packDayTimelineEvents(items: readonly TimelineItem[]): PackedDayEvents {
  const allDayItems: TimelineItem[] = [];
  interface RawTimedEvent {
    readonly item: TimelineItem;
    readonly startMinutes: number;
    readonly endMinutes: number;
    readonly originalIndex: number;
  }

  const timedRaw: RawTimedEvent[] = [];
  items.forEach((item, index) => {
    if (isAllDayTimelineItem(item)) {
      allDayItems.push(item);
      return;
    }
    const range = parseTimeLabelRangeMinutes(
      item.startTime24h ?? '',
      item.timeLabel.en,
      item.kind,
      item.period,
    );
    timedRaw.push({
      item,
      startMinutes: range.startMinutes,
      endMinutes: range.endMinutes,
      originalIndex: index,
    });
  });

  // Sort by start time ascending, then longer duration first, then original dataset order
  const sorted = [...timedRaw].sort(
    (a, b) =>
      a.startMinutes - b.startMinutes ||
      b.endMinutes - b.startMinutes - (a.endMinutes - a.startMinutes) ||
      a.originalIndex - b.originalIndex,
  );

  // Partition into connected overlap clusters
  const clusters: RawTimedEvent[][] = [];
  let currentCluster: RawTimedEvent[] = [];
  let clusterMaxEnd = -1;

  for (const ev of sorted) {
    if (currentCluster.length === 0 || ev.startMinutes < clusterMaxEnd) {
      currentCluster.push(ev);
      clusterMaxEnd = Math.max(clusterMaxEnd, ev.endMinutes);
    } else {
      clusters.push(currentCluster);
      currentCluster = [ev];
      clusterMaxEnd = ev.endMinutes;
    }
  }
  if (currentCluster.length > 0) {
    clusters.push(currentCluster);
  }

  // Greedy column assignment within each connected cluster
  const positionedEvents: PositionedThreeDayEvent[] = [];
  for (const cluster of clusters) {
    const colEndTimes: number[] = [];
    const assigned: Array<{ readonly ev: RawTimedEvent; readonly columnIndex: number }> = [];

    for (const ev of cluster) {
      let chosenCol = -1;
      for (let col = 0; col < colEndTimes.length; col += 1) {
        const colEnd = colEndTimes[col];
        if (colEnd !== undefined && colEnd <= ev.startMinutes) {
          chosenCol = col;
          break;
        }
      }
      if (chosenCol === -1) {
        chosenCol = colEndTimes.length;
        colEndTimes.push(ev.endMinutes);
      } else {
        colEndTimes[chosenCol] = ev.endMinutes;
      }
      assigned.push({ ev, columnIndex: chosenCol });
    }

    const columnCount = Math.max(1, colEndTimes.length);
    for (const entry of assigned) {
      positionedEvents.push({
        item: entry.ev.item,
        startMinutes: entry.ev.startMinutes,
        endMinutes: entry.ev.endMinutes,
        columnIndex: entry.columnIndex,
        columnCount,
        tone: resolveThreeDayEventTone(entry.ev.item),
        compactTitle: formatCompactEventTitle(entry.ev.item),
      });
    }
  }

  return { allDayItems, positionedEvents };
}

function buildCompactLodgingLabel(day: DayPlan): LocalizedText {
  const cleanEn = day.lodgingLabel.en.replace(/\s*\([^)]*\)\s*$/u, '').trim();
  const cleanZh = day.lodgingLabel['zh-TW'].replace(/\s*[（(][^）)]*[）)]\s*$/u, '').trim();
  return {
    en: cleanEn.length > 0 ? cleanEn : day.lodgingLabel.en,
    'zh-TW': cleanZh.length > 0 ? cleanZh : day.lodgingLabel['zh-TW'],
  };
}

function buildCompactRegionLabel(day: DayPlan): LocalizedText {
  if (
    day.travelerGroups.includes('dec26-zion') ||
    day.travelerGroups.includes('dec26-antelope')
  ) {
    return { en: 'Page & Zion', 'zh-TW': 'Page & Zion' };
  }

  const shortenSegment = (segment: string): string => {
    const base = segment
      .replace(/\s*\([^)]*\)/g, '')
      .replace(/\s*[（][^）]*[）]/g, '')
      .replace(/,\s*(?:NV|UT|AZ|CA|FL)\b/g, '')
      .replace(/\bNational Park\b/gi, '')
      .replace(/\bWine Country\b/gi, '')
      .replace(/\bSan Francisco Bay Area\b/gi, 'Bay Area')
      .replace(/\bSan Francisco\b/gi, 'SFO')
      .replace(/\bSpringdale\b/gi, 'Zion')
      .replace(/\bSonoma & Santa Rosa\b/gi, 'Sonoma')
      .trim();
    return base;
  };

  const parts = day.regionLabel.en.split('→').map(shortenSegment).filter((s) => s.length > 0);
  if (parts.length >= 2) {
    const first = parts[0] ?? '';
    const last = parts[parts.length - 1] ?? '';
    const compactRoute = `${first} → ${last}`;
    return { en: compactRoute, 'zh-TW': compactRoute };
  }

  const single = parts[0] ?? day.regionLabel.en;
  return { en: single, 'zh-TW': single };
}

function buildWindowRangeLabel(windowDays: readonly DayPlan[]): LocalizedText {
  const first = windowDays[0];
  const last = windowDays[windowDays.length - 1];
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

export function formatThreeDayHourLabel(hour: number, locale: Locale): string {
  const normalized = ((hour % 24) + 24) % 24;
  if (locale === 'zh-TW') {
    return `${String(normalized).padStart(2, '0')}:00`;
  }
  if (normalized === 0) {
    return '12 AM';
  }
  if (normalized < 12) {
    return `${normalized} AM`;
  }
  if (normalized === 12) {
    return '12 PM';
  }
  return `${normalized - 12} PM`;
}

export function formatThreeDayEventStartTime(startMinutes: number, locale: Locale): string {
  const clamped = Math.min(MINUTES_PER_DAY - 1, Math.max(0, startMinutes));
  const hour24 = Math.floor(clamped / 60);
  const minute = clamped % 60;
  if (locale === 'zh-TW') {
    return `${String(hour24).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
  }
  const suffix = hour24 >= 12 ? 'PM' : 'AM';
  const hour12 = hour24 % 12 === 0 ? 12 : hour24 % 12;
  if (minute === 0) {
    return `${hour12} ${suffix}`;
  }
  return `${hour12}:${String(minute).padStart(2, '0')} ${suffix}`;
}

export function buildThreeDayGridModel(
  days: readonly DayPlan[],
  startIndex: number,
  todayIso?: string,
  nowMinutes?: number,
  extras?: BuildThreeDayGridExtras,
): ThreeDayGridModel {
  const { coreDays, extendedReturnDays } = partitionCoreAndExtendedDays(days);
  const totalCoreDays = coreDays.length;
  const shift = shiftThreeDayWindow(startIndex, 0, totalCoreDays);
  const windowDays = coreDays.slice(
    shift.startIndex,
    shift.startIndex + THREE_DAY_WINDOW_SIZE,
  );

  const legById = new Map((extras?.legs ?? []).map((leg) => [leg.id, leg]));
  const placesById = extras?.placesById;

  let earliestMinute = DEFAULT_START_HOUR * 60;
  let latestEndMinute = DEFAULT_END_HOUR * 60;

  const columns: ThreeDayColumnModel[] = windowDays.map((day) => {
    const dt = parseIsoUtcMidday(day.date);
    const weekdayIdx = dt.getUTCDay();
    const weekdayLabel = CALENDAR_WEEKDAY_LABELS[weekdayIdx] ?? UI_LABELS.weekdaySun;
    const packed = packDayTimelineEvents(day.items);

    for (const ev of packed.positionedEvents) {
      if (ev.startMinutes < earliestMinute) {
        earliestMinute = ev.startMinutes;
      }
      if (ev.endMinutes > latestEndMinute) {
        latestEndMinute = ev.endMinutes;
      }
    }

    const leg = legById.get(day.legId);
    const regionTone: CalendarRegionTone = placesById
      ? resolveCalendarRegionTone(day, leg, placesById, 'all')
      : 'vegas';
    const anchorPlace =
      placesById && placesById.size > 0
        ? resolveDayAnchorPlace(day, leg, placesById, 'all', regionTone)
        : undefined;

    return {
      day,
      date: day.date,
      dayNumber: day.dayNumber,
      dayOfMonth: dt.getUTCDate(),
      weekdayLabel,
      shortDateLabel: formatShortMonthDay(day.date),
      compactRegionLabel: buildCompactRegionLabel(day),
      compactLodgingLabel: buildCompactLodgingLabel(day),
      hasHotelStay: day.lodgingPlaceId !== null,
      holidayLabel: day.holidayLabel,
      dayBadgeKind: resolveDayBadgeKind(day),
      regionTone,
      anchorPlace,
      isToday: Boolean(todayIso && day.date === todayIso),
      allDayItems: packed.allDayItems,
      positionedEvents: packed.positionedEvents,
    };
  });

  const earliestHour = Math.floor(earliestMinute / 60);
  const latestEndHour = Math.ceil(latestEndMinute / 60);
  const startHour = Math.min(DEFAULT_START_HOUR, Math.max(0, earliestHour));
  const endHour = Math.max(DEFAULT_END_HOUR, Math.min(24, latestEndHour));

  const hours: number[] = [];
  for (let h = startHour; h < endHour; h += 1) {
    hours.push(h);
  }

  const todayInCoreTrip = Boolean(todayIso && coreDays.some((d) => d.date === todayIso));
  const todayWindowStartIndex = todayInCoreTrip
    ? resolveInitialThreeDayStart(coreDays, todayIso)
    : null;

  return {
    windowDays,
    columns,
    extendedReturnDays,
    windowStartIndex: shift.startIndex,
    totalCoreDays,
    rangeLabel: buildWindowRangeLabel(windowDays),
    startHour,
    endHour,
    hours,
    canPrev: shift.canPrev,
    canNext: shift.canNext,
    todayIso,
    todayInCoreTrip,
    todayWindowStartIndex,
    nowMinutes,
  };
}
