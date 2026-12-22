// @vitest-environment happy-dom
import { beforeEach, describe, expect, it } from 'vitest';
import { encryptedVaultEnvelope, places, tripDataset } from '../src/data/index.ts';
import type { Place } from '../src/types/index.ts';
import { mountHolidayTripApp } from '../src/ui/index.ts';
import {
  DEFAULT_ITINERARY_VIEW_MODE,
  buildThreeDayGridModel,
  formatThreeDayEventStartTime,
  formatThreeDayHourLabel,
  getPacificNow,
  isAllDayTimelineItem,
  normalizeItineraryViewMode,
  packDayTimelineEvents,
  parseTimeLabelRangeMinutes,
  partitionCoreAndExtendedDays,
  resolveInitialThreeDayStart,
  shiftThreeDayWindow,
} from '../src/utils/index.ts';
import { validateStaticTextContent } from '../src/validation/index.ts';

const placesById: ReadonlyMap<string, Place> = new Map(places.map((p) => [p.id, p]));

describe('3-Day Google Calendar Layout Engine (src/utils/three-day-calendar.ts)', () => {
  it('normalizes ItineraryViewMode across 3day, week, and day, defaulting unknown values to 3day', () => {
    expect(DEFAULT_ITINERARY_VIEW_MODE).toBe('3day');
    expect(normalizeItineraryViewMode(undefined)).toBe('3day');
    expect(normalizeItineraryViewMode(null)).toBe('3day');
    expect(normalizeItineraryViewMode('')).toBe('3day');
    expect(normalizeItineraryViewMode('month')).toBe('3day');
    expect(normalizeItineraryViewMode('3day')).toBe('3day');
    expect(normalizeItineraryViewMode('week')).toBe('week');
    expect(normalizeItineraryViewMode('day')).toBe('day');
  });

  it('partitions 15 contiguous core trip days (2026-12-19 – 2027-01-02) from detached Extended Return (2027-02-22)', () => {
    const { coreDays, extendedReturnDays } = partitionCoreAndExtendedDays(tripDataset.dayPlans);
    expect(coreDays.length).toBe(15);
    expect(coreDays[0]?.date).toBe('2026-12-19');
    expect(coreDays[coreDays.length - 1]?.date).toBe('2027-01-02');
    expect(extendedReturnDays.map((d) => d.date)).toEqual(['2027-02-22']);
  });

  it('computes smart initial 3-day starting window clamped to [0, coreDays.length - 3]', () => {
    const { coreDays } = partitionCoreAndExtendedDays(tripDataset.dayPlans);

    // Before trip, after trip, or undefined -> starts at index 0 (Dec 19–21)
    expect(resolveInitialThreeDayStart(coreDays, undefined)).toBe(0);
    expect(resolveInitialThreeDayStart(coreDays, '2026-12-15')).toBe(0);
    expect(resolveInitialThreeDayStart(coreDays, '2027-01-10')).toBe(0);
    expect(resolveInitialThreeDayStart(coreDays, '2027-02-22')).toBe(0);

    // First day -> index 0 (Dec 19–21)
    expect(resolveInitialThreeDayStart(coreDays, '2026-12-19')).toBe(0);

    // Mid-trip Dec 21 -> index 2 (Dec 21–23)
    expect(resolveInitialThreeDayStart(coreDays, '2026-12-21')).toBe(2);

    // Near end of trip Jan 1 & Jan 2 -> clamped to index 12 (Dec 31 – Jan 2)
    expect(resolveInitialThreeDayStart(coreDays, '2026-12-31')).toBe(12);
    expect(resolveInitialThreeDayStart(coreDays, '2027-01-01')).toBe(12);
    expect(resolveInitialThreeDayStart(coreDays, '2027-01-02')).toBe(12);
  });

  it('shifts 3-day window cleanly by +/-3 with boundary clamping and canPrev/canNext flags', () => {
    expect(shiftThreeDayWindow(0, -3, 15)).toEqual({
      startIndex: 0,
      canPrev: false,
      canNext: true,
    });
    expect(shiftThreeDayWindow(0, 3, 15)).toEqual({
      startIndex: 3,
      canPrev: true,
      canNext: true,
    });
    expect(shiftThreeDayWindow(10, 3, 15)).toEqual({
      startIndex: 12,
      canPrev: true,
      canNext: false,
    });
    expect(shiftThreeDayWindow(12, 3, 15)).toEqual({
      startIndex: 12,
      canPrev: true,
      canNext: false,
    });
    expect(shiftThreeDayWindow(2, -3, 15)).toEqual({
      startIndex: 0,
      canPrev: false,
      canNext: true,
    });
  });

  it('extracts Pacific dateIso and minutesFromMidnight via getPacificNow()', () => {
    // 2026-12-21T20:30:00Z = 2026-12-21 12:30 PST (UTC-8 in December)
    const winterNoon = getPacificNow(new Date('2026-12-21T20:30:00Z'));
    expect(winterNoon).toEqual({
      dateIso: '2026-12-21',
      minutesFromMidnight: 12 * 60 + 30,
    });

    // 2026-12-22T05:15:00Z = 2026-12-21 21:15 PST
    const lateEvening = getPacificNow(new Date('2026-12-22T05:15:00Z'));
    expect(lateEvening).toEqual({
      dateIso: '2026-12-21',
      minutesFromMidnight: 21 * 60 + 15,
    });
  });

  it('parses explicit time ranges, kind fallbacks, minimum 45-min spans, parenthetical arrival notes, and cross-midnight clamping', () => {
    // Explicit ranges (en-dash, hyphen, em-dash, timezone suffixes)
    expect(parseTimeLabelRangeMinutes('07:00', '7:00 AM – 8:40 AM', 'flight')).toEqual({
      startMinutes: 420,
      endMinutes: 520,
    });
    expect(parseTimeLabelRangeMinutes('12:15', '12:15 PM – 4:45 PM', 'activity')).toEqual({
      startMinutes: 735,
      endMinutes: 1005,
    });
    expect(parseTimeLabelRangeMinutes('08:00', '8:00 AM - 11:15 AM', 'drive')).toEqual({
      startMinutes: 480,
      endMinutes: 675,
    });
    expect(parseTimeLabelRangeMinutes('11:40', '11:40 AM – 12:45 PM AZ/MST', 'tour')).toEqual({
      startMinutes: 700,
      endMinutes: 765,
    });

    // Short 15-min explicit range enforces 45-min minimum visual span
    expect(parseTimeLabelRangeMinutes('08:15', '~8:15 – 8:30 AM', 'rental-car')).toEqual({
      startMinutes: 495,
      endMinutes: 540,
    });

    // Parenthetical earlier arrival time does NOT corrupt dining end time (Dec 25 Red Rock Grill)
    expect(
      parseTimeLabelRangeMinutes('18:00', '6:00 PM MT (Arrive ~5:00–5:15 PM)', 'dining'),
    ).toEqual({
      startMinutes: 1080,
      endMinutes: 1155,
    });

    // Kind-based fallbacks when no explicit end time
    expect(parseTimeLabelRangeMinutes('15:00', '3:00 PM', 'hotel-checkin')).toEqual({
      startMinutes: 900,
      endMinutes: 960,
    });
    expect(parseTimeLabelRangeMinutes('13:15', '1:15 PM Doors / 2:00 PM Show', 'show')).toEqual({
      startMinutes: 795,
      endMinutes: 915,
    });

    // Cross-midnight clamping to 1440 while preserving exact late-night startMinutes (>23:15)
    expect(parseTimeLabelRangeMinutes('23:00', '11:00 PM – 1:00 AM', 'activity')).toEqual({
      startMinutes: 1380,
      endMinutes: 1440,
    });
    expect(parseTimeLabelRangeMinutes('23:30', '11:30 PM', 'activity')).toEqual({
      startMinutes: 1410,
      endMinutes: 1440,
    });
    expect(formatThreeDayEventStartTime(1410, 'en')).toBe('11:30 PM');
    expect(formatThreeDayEventStartTime(1410, 'zh-TW')).toBe('23:30');
  });

  it('detects Dec 29 All Day item cleanly and separates it from timed events', () => {
    const dec29 = tripDataset.dayPlans.find((d) => d.date === '2026-12-29');
    expect(dec29).toBeDefined();
    expect(dec29?.items.length).toBe(1);
    expect(isAllDayTimelineItem(dec29!.items[0]!)).toBe(true);

    const packed = packDayTimelineEvents(dec29!.items);
    expect(packed.allDayItems.map((i) => i.id)).toEqual(['ti-2026-12-29-rest-repack']);
    expect(packed.positionedEvents).toEqual([]);
  });

  it('packs overlapping events into non-overlapping side-by-side columns on Dec 21, Dec 26, and Dec 28', () => {
    // Dec 21: WN #4257 (14:20–16:15) overlaps Park MGM Check-In (15:00–16:00); Avis CT5 (17:00–18:00) overlaps Soho Dinner (17:30–18:45)
    const dec21 = tripDataset.dayPlans.find((d) => d.date === '2026-12-21')!;
    const packed21 = packDayTimelineEvents(dec21.items);
    expect(packed21.allDayItems.length).toBe(0);
    const wn4257 = packed21.positionedEvents.find((e) => e.item.id === 'ti-2026-12-21-wn4257')!;
    const parkCheckIn = packed21.positionedEvents.find(
      (e) => e.item.id === 'ti-2026-12-21-parkmgm-checkin',
    )!;
    expect(wn4257.columnCount).toBe(2);
    expect(parkCheckIn.columnCount).toBe(2);
    expect(wn4257.columnIndex).not.toBe(parkCheckIn.columnIndex);

    const avisCt5 = packed21.positionedEvents.find(
      (e) => e.item.id === 'ti-2026-12-21-avis-cadillac-pickup',
    )!;
    const soho = packed21.positionedEvents.find((e) => e.item.id === 'ti-2026-12-21-soho-japanese')!;
    expect(avisCt5.columnCount).toBe(2);
    expect(soho.columnCount).toBe(2);
    expect(avisCt5.columnIndex).not.toBe(soho.columnIndex);

    // Dec 26: Antelope group vs Zion Shuttle group pack into 2 clean parallel columns, Oscar's dinner full-width
    const dec26 = tripDataset.dayPlans.find((d) => d.date === '2026-12-26')!;
    const packed26 = packDayTimelineEvents(dec26.items);
    const driveOut = packed26.positionedEvents.find(
      (e) => e.item.id === 'ti-2026-12-26-antelope-drive-out',
    )!;
    const zionMorning = packed26.positionedEvents.find(
      (e) => e.item.id === 'ti-2026-12-26-zion-shuttle-morning',
    )!;
    const antelopeTour = packed26.positionedEvents.find(
      (e) => e.item.id === 'ti-2026-12-26-antelope-tour',
    )!;
    const zionMidday = packed26.positionedEvents.find(
      (e) => e.item.id === 'ti-2026-12-26-zion-lodge-midday',
    )!;
    const oscars = packed26.positionedEvents.find(
      (e) => e.item.id === 'ti-2026-12-26-oscars-dinner',
    )!;
    expect(driveOut.columnCount).toBe(2);
    expect(zionMorning.columnCount).toBe(2);
    expect(driveOut.columnIndex).not.toBe(zionMorning.columnIndex);
    expect(antelopeTour.columnCount).toBe(2);
    expect(zionMidday.columnCount).toBe(2);
    expect(antelopeTour.columnIndex).not.toBe(zionMidday.columnIndex);
    expect(oscars.columnCount).toBe(1);
    expect(oscars.columnIndex).toBe(0);

    // Dec 28: AS 613 (10:16–12:02) overlaps UA 1924 (11:00–12:47) side-by-side
    const dec28 = tripDataset.dayPlans.find((d) => d.date === '2026-12-28')!;
    const packed28 = packDayTimelineEvents(dec28.items);
    const as613 = packed28.positionedEvents.find((e) => e.item.id === 'ti-2026-12-28-as613')!;
    const ua1924 = packed28.positionedEvents.find((e) => e.item.id === 'ti-2026-12-28-ua1924')!;
    expect(as613.columnCount).toBe(2);
    expect(ua1924.columnCount).toBe(2);
    expect(as613.columnIndex).not.toBe(ua1924.columnIndex);

    // Zero same-column overlaps across ALL 15 core days
    for (const day of tripDataset.dayPlans.filter((d) => !d.isExtendedReturn)) {
      const packed = packDayTimelineEvents(day.items);
      for (let i = 0; i < packed.positionedEvents.length; i += 1) {
        const a = packed.positionedEvents[i]!;
        for (let j = i + 1; j < packed.positionedEvents.length; j += 1) {
          const b = packed.positionedEvents[j]!;
          if (a.columnIndex === b.columnIndex) {
            const overlaps = a.startMinutes < b.endMinutes && b.startMinutes < a.endMinutes;
            expect(overlaps).toBe(false);
          }
        }
      }
    }
  });

  it('builds dynamic hour spans (5 AM–9 PM on Dec 31–Jan 2; 7 AM–8 PM on Dec 21–23) and clean bilingual labels', () => {
    const dec21Model = buildThreeDayGridModel(tripDataset.dayPlans, 2, '2026-12-21', 615, {
      legs: tripDataset.legs,
      placesById,
    });
    expect(dec21Model.windowDays.map((d) => d.date)).toEqual([
      '2026-12-21',
      '2026-12-22',
      '2026-12-23',
    ]);
    expect(dec21Model.startHour).toBe(7);
    expect(dec21Model.endHour).toBe(20);
    expect(dec21Model.canPrev).toBe(true);
    expect(dec21Model.canNext).toBe(true);
    expect(dec21Model.todayInCoreTrip).toBe(true);
    expect(dec21Model.columns[0]?.isToday).toBe(true);
    expect(dec21Model.columns[1]?.isToday).toBe(false);
    expect(dec21Model.rangeLabel).toEqual({ en: 'Dec 21 – Dec 23', 'zh-TW': '12/21 – 12/23' });

    for (const col of dec21Model.columns) {
      expect(col.anchorPlace?.googleMapsUrl.startsWith('https://www.google.com/maps/')).toBe(true);
      const zhText = [
        col.weekdayLabel['zh-TW'],
        col.compactRegionLabel['zh-TW'],
        col.compactLodgingLabel['zh-TW'],
        ...col.positionedEvents.map((e) => e.compactTitle['zh-TW']),
      ].join('\n');
      expect(validateStaticTextContent(zhText, `cal3-${col.date}`)).toEqual([]);
    }

    // Dec 31 – Jan 2 expands early to 5 AM (Jan 2 05:00 SFO transfer) and late to 9 PM (Jan 1 19:00 + 90m)
    const endModel = buildThreeDayGridModel(tripDataset.dayPlans, 12, '2027-01-02', undefined, {
      legs: tripDataset.legs,
      placesById,
    });
    expect(endModel.windowDays.map((d) => d.date)).toEqual([
      '2026-12-31',
      '2027-01-01',
      '2027-01-02',
    ]);
    expect(endModel.startHour).toBe(5);
    expect(endModel.endHour).toBe(21);
    expect(endModel.canPrev).toBe(true);
    expect(endModel.canNext).toBe(false);

    expect(formatThreeDayHourLabel(7, 'en')).toBe('7 AM');
    expect(formatThreeDayHourLabel(12, 'en')).toBe('12 PM');
    expect(formatThreeDayHourLabel(18, 'en')).toBe('6 PM');
    expect(formatThreeDayHourLabel(7, 'zh-TW')).toBe('07:00');
    expect(formatThreeDayEventStartTime(760, 'en')).toBe('12:40 PM');
    expect(formatThreeDayEventStartTime(760, 'zh-TW')).toBe('12:40');
    expect(formatThreeDayEventStartTime(1080, 'en')).toBe('6 PM');
  });
});

describe('3-Day Google Calendar View UI Interactions (src/ui/itinerary-three-day.ts)', () => {
  let root: HTMLElement;

  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
    document.documentElement.lang = 'en';
    document.body.innerHTML = '<div id="app"></div>';
    root = document.getElementById('app')!;
  });

  it('defaults to 3-Day Calendar view, supports Prev/Next/Today/Feb 22 Return navigation, event drill-down focus to #item-*, and back-to-calendar memory', () => {
    const app = mountHolidayTripApp(root, {
      dataset: tripDataset,
      places,
      vaultEnvelope: encryptedVaultEnvelope,
      initialTodayDate: '2026-12-21',
      initialNowMinutes: 14 * 60 + 30,
    });

    expect(app.getItineraryViewMode()).toBe('3day');
    expect(root.querySelector('#itinerary-view-3day')?.getAttribute('aria-pressed')).toBe('true');
    expect(root.querySelector('#itinerary-view-week')?.getAttribute('aria-pressed')).toBe('false');
    expect(root.querySelector('#itinerary-view-day')?.getAttribute('aria-pressed')).toBe('false');
    expect(root.querySelector('#cal3-range-heading')?.textContent).toBe('Dec 21 – Dec 23');
    expect(root.querySelectorAll('.cal3-day-header').length).toBe(3);
    expect(root.querySelector('#cal3-day-2026-12-21')?.getAttribute('data-today')).toBe('true');
    const nowLine = root.querySelector('.cal3-now-line');
    expect(nowLine).not.toBeNull();
    expect(nowLine?.getAttribute('aria-hidden')).toBe('true');
    expect(nowLine?.getAttribute('role')).toBeNull();
    expect(nowLine?.getAttribute('aria-label')).toBeNull();

    // Every visible day column in All-Day strip has a verified Google Maps link with safe target/rel
    const cal3MapsLinks = Array.from(root.querySelectorAll<HTMLAnchorElement>('a.cal3-maps-link'));
    expect(cal3MapsLinks.length).toBe(3);
    for (const link of cal3MapsLinks) {
      expect(link.href.startsWith('https://www.google.com/maps/')).toBe(true);
      expect(link.getAttribute('target')).toBe('_blank');
      expect(link.getAttribute('rel')).toBe('noopener noreferrer');
    }

    // Next -> shifts by +3 to Dec 24–26
    root.querySelector<HTMLButtonElement>('#cal3-next')?.click();
    expect(root.querySelector('#cal3-range-heading')?.textContent).toBe('Dec 24 – Dec 26');
    expect(root.querySelector('#cal3-day-2026-12-26')).not.toBeNull();

    // Tapping an event block on Dec 26 opens Day Details AND focuses #item-ti-2026-12-26-antelope-tour
    const antelopeEventBtn = root.querySelector<HTMLButtonElement>(
      '.cal3-event[data-item-id="ti-2026-12-26-antelope-tour"]',
    );
    expect(antelopeEventBtn).not.toBeNull();
    antelopeEventBtn?.click();
    expect(app.getItineraryViewMode()).toBe('day');
    expect(root.querySelector('#day-pill-2026-12-26')?.getAttribute('aria-pressed')).toBe('true');
    expect(document.activeElement?.id).toBe('item-ti-2026-12-26-antelope-tour');
    expect(root.querySelector('#back-to-calendar')?.textContent).toBe('← 3-Day Calendar');

    // Back-to-calendar returns straight to 3-Day Calendar and restores focus to #cal3-day-2026-12-26
    root.querySelector<HTMLButtonElement>('#back-to-calendar')?.click();
    expect(app.getItineraryViewMode()).toBe('3day');
    expect(document.activeElement?.id).toBe('cal3-day-2026-12-26');

    // Today button jumps right back to Dec 21–23
    root.querySelector<HTMLButtonElement>('#cal3-today')?.click();
    expect(root.querySelector('#cal3-range-heading')?.textContent).toBe('Dec 21 – Dec 23');

    // Prev button clamps cleanly to Dec 19–21 (index 0) and disables #cal3-prev
    root.querySelector<HTMLButtonElement>('#cal3-prev')?.click();
    expect(root.querySelector('#cal3-range-heading')?.textContent).toBe('Dec 19 – Dec 21');
    expect(root.querySelector<HTMLButtonElement>('#cal3-prev')?.disabled).toBe(true);

    // Extended Return quick button jumps to Feb 22 Day Details; Back resets header to visible 3-Day window AND restores focus to #cal3-extended-return
    root.querySelector<HTMLButtonElement>('#cal3-extended-return')?.click();
    expect(app.getItineraryViewMode()).toBe('day');
    expect(root.querySelector('#day-pill-2027-02-22')?.getAttribute('aria-pressed')).toBe('true');
    expect(root.textContent).toContain('STARLUX JX 011');
    root.querySelector<HTMLButtonElement>('#back-to-calendar')?.click();
    expect(app.getItineraryViewMode()).toBe('3day');
    expect(document.activeElement?.id).toBe('cal3-extended-return');
    expect(root.querySelector('#header-active-leg')?.textContent).toContain('Dec 19');

    // Open Dec 19 -> jump via Day Picker to out-of-window date Dec 27 -> Back snaps 3-Day window to include Dec 27 & focuses #cal3-day-2026-12-27
    root.querySelector<HTMLButtonElement>('#cal3-day-2026-12-19')?.click();
    expect(app.getItineraryViewMode()).toBe('day');
    root.querySelector<HTMLButtonElement>('#day-pill-2026-12-27')?.click();
    expect(root.querySelector('#day-pill-2026-12-27')?.getAttribute('aria-pressed')).toBe('true');
    root.querySelector<HTMLButtonElement>('#back-to-calendar')?.click();
    expect(app.getItineraryViewMode()).toBe('3day');
    expect(root.querySelector('#cal3-range-heading')?.textContent).toBe('Dec 27 – Dec 29');
    expect(root.querySelector('#cal3-day-2026-12-27')).not.toBeNull();
    expect(document.activeElement?.id).toBe('cal3-day-2026-12-27');
    expect(root.querySelector('#header-active-leg')?.textContent).toContain('Dec 27');

    // Switch to Week view -> drill down -> #back-to-calendar remembers Week Summary!
    root.querySelector<HTMLButtonElement>('#itinerary-view-week')?.click();
    expect(app.getItineraryViewMode()).toBe('week');
    root.querySelector<HTMLButtonElement>('#calendar-day-2026-12-25')?.click();
    expect(app.getItineraryViewMode()).toBe('day');
    expect(root.querySelector('#back-to-calendar')?.textContent).toBe('← Week Summary');
    root.querySelector<HTMLButtonElement>('#back-to-calendar')?.click();
    expect(app.getItineraryViewMode()).toBe('week');
    expect(document.activeElement?.id).toBe('calendar-day-2026-12-25');

    // Session-only: never written to localStorage
    expect(localStorage.getItem('holiday-trip-itinerary-view')).toBeNull();
  });

  it('renders Dec 29 All Day item in the All-Day strip and drills down to #item-ti-2026-12-29-rest-repack', () => {
    const app = mountHolidayTripApp(root, {
      dataset: tripDataset,
      places,
      vaultEnvelope: encryptedVaultEnvelope,
      initialTodayDate: '2026-12-29',
    });

    expect(app.getItineraryViewMode()).toBe('3day');
    expect(root.querySelector('#cal3-range-heading')?.textContent).toBe('Dec 29 – Dec 31');
    const allDayBtn = root.querySelector<HTMLButtonElement>(
      '.cal3-allday-event[data-item-id="ti-2026-12-29-rest-repack"]',
    );
    expect(allDayBtn).not.toBeNull();
    allDayBtn?.click();

    expect(app.getItineraryViewMode()).toBe('day');
    expect(document.activeElement?.id).toBe('item-ti-2026-12-29-rest-repack');
  });
});
