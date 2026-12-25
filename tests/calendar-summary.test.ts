import { describe, expect, it } from 'vitest';
import { places, tripDataset } from '../src/data/index.ts';
import type { DayPlan, Place, TravelerGroup } from '../src/types/index.ts';
import {
  UI_LABELS,
  buildCalendarSummary,
  filterItineraryByGroup,
  isCouplesOnlyBooking,
  isCouplesPreTripDay,
  normalizeItineraryViewMode,
  resolveCalendarRegionTone,
  resolveDayAnchorPlace,
  resolveDayBadgeKind,
  shortenTimeBadge,
} from '../src/utils/index.ts';
import { validateStaticTextContent } from '../src/validation/index.ts';

const placesById: ReadonlyMap<string, Place> = new Map(places.map((p) => [p.id, p]));

describe('Calendar Summary Pure Helper Module (src/utils/calendar-summary.ts)', () => {
  it('normalizes ItineraryViewMode safely, defaulting unknown or missing values to 3day', () => {
    expect(normalizeItineraryViewMode(undefined)).toBe('3day');
    expect(normalizeItineraryViewMode(null)).toBe('3day');
    expect(normalizeItineraryViewMode('')).toBe('3day');
    expect(normalizeItineraryViewMode('month')).toBe('3day');
    expect(normalizeItineraryViewMode('3day')).toBe('3day');
    expect(normalizeItineraryViewMode('week')).toBe('week');
    expect(normalizeItineraryViewMode('day')).toBe('day');
  });

  it('shortens EN and zh-TW time ranges cleanly while preserving trailing AM/PM and timezone suffixes (AZ/MST, MST, PST)', () => {
    expect(shortenTimeBadge('~8:15 – 8:30 AM', 'en')).toBe('~8:15 AM');
    expect(shortenTimeBadge('9:30 – 10:15 PM', 'en')).toBe('9:30 PM');
    expect(shortenTimeBadge('11:40 AM – 12:45 PM AZ/MST', 'en')).toBe('11:40 AM AZ/MST');
    expect(shortenTimeBadge('11:40 – 12:45 AZ/MST', 'zh-TW')).toBe('11:40 AZ/MST');
    expect(shortenTimeBadge('2:00 PM – 4:00 PM MST', 'en')).toBe('2:00 PM MST');
    expect(shortenTimeBadge('~8:15 – 8:30 AM PST', 'en')).toBe('~8:15 AM PST');
    expect(shortenTimeBadge('7:15 AM PT – 3:23 PM ET', 'en')).toBe('7:15 AM PT');
    expect(shortenTimeBadge('07:15 PT – 15:23 ET', 'zh-TW')).toBe('07:15 PT');
    expect(shortenTimeBadge('1:15 PM Doors / 2:00 PM Show', 'en')).toBe('2:00 PM');
    expect(shortenTimeBadge('13:15 入場／14:00 開演', 'zh-TW')).toBe('14:00');
    expect(shortenTimeBadge('Morning (Check-Out by 12:00 PM)', 'en')).toBe('By 12:00 PM');
    expect(shortenTimeBadge('12:00 MT 前退房', 'zh-TW')).toBe('12:00 MT 前');
    expect(shortenTimeBadge('11:10 PM Mon Feb 22 → 5:15 AM Wed Feb 24 (TPE)', 'en')).toBe(
      '11:10 PM',
    );
  });

  it('derives CalendarRegionTone from Place.region rather than hardcoded Place or Leg IDs', () => {
    const basePlace = places[0]!;
    const baseDay = tripDataset.dayPlans[0]!;
    const customSonomaPlace: Place = {
      ...basePlace,
      id: 'custom-sonoma-inn-synth',
      region: 'sonoma-ca',
    };
    const customPagePlace: Place = {
      ...basePlace,
      id: 'custom-page-canyon-synth',
      region: 'page-az',
    };
    const synthMap = new Map<string, Place>([
      [customSonomaPlace.id, customSonomaPlace],
      [customPagePlace.id, customPagePlace],
    ]);

    const synthLodgingDay: DayPlan = {
      ...baseDay,
      id: 'day-synth-sonoma',
      legId: 'leg-synth-unknown',
      lodgingPlaceId: customSonomaPlace.id,
      isSplitDay: false,
      items: [],
    };
    expect(resolveCalendarRegionTone(synthLodgingDay, undefined, synthMap, 'all')).toBe('sonoma');

    const synthExcursionDay: DayPlan = {
      ...baseDay,
      id: 'day-synth-page',
      legId: 'leg-synth-unknown',
      lodgingPlaceId: null,
      isSplitDay: false,
      items: [
        {
          ...baseDay.items[0]!,
          kind: 'tour',
          placeId: customPagePlace.id,
        },
      ],
    };
    expect(resolveCalendarRegionTone(synthExcursionDay, undefined, synthMap, 'all')).toBe('page');
  });

  it('partitions All (7) into 3 Sun–Sat weeks (Week 1: Dec 19, Week 2: Dec 20 – Dec 26, Week 3: Dec 27 – Jan 2) with 7 slots each plus separated Extended Return (2027-02-22)', () => {
    const filtered = filterItineraryByGroup(tripDataset, 'all');
    const summary = buildCalendarSummary({
      dayPlans: filtered.dayPlans,
      legs: tripDataset.legs,
      placesById,
      groupId: filtered.groupId,
      coreStartDate: tripDataset.coreStartDate,
    });

    expect(summary.groupId).toBe('all');
    expect(summary.weeks.length).toBe(3);
    expect(summary.extendedReturnDays.length).toBe(1);
    expect(summary.extendedReturnDays[0]?.date).toBe('2027-02-22');
    expect(summary.extendedReturnDays[0]?.isExtendedReturn).toBe(true);
    expect(summary.extendedReturnDays[0]?.highlights[0]?.label.en).toContain('STARLUX JX 011');

    const [week1, week2, week3] = summary.weeks;
    expect(week1?.title.en).toBe('Week 1: Dec 19');
    expect(week1?.title['zh-TW']).toBe('第 1 週：12/19');
    expect(week1?.slots.length).toBe(7);
    expect(week1?.activeDays.map((d) => d.date)).toEqual(['2026-12-19']);
    // Slots 0..5 are Dec 13..Dec 18 padding cells; slot 6 is Saturday Dec 19
    expect(
      week1?.slots.slice(0, 6).map((s) => (s.kind === 'padding' ? s.date : 'active')),
    ).toEqual([
      '2026-12-13',
      '2026-12-14',
      '2026-12-15',
      '2026-12-16',
      '2026-12-17',
      '2026-12-18',
    ]);
    expect(week1?.slots[6]?.kind).toBe('day');

    expect(week2?.title.en).toBe('Week 2: Dec 20 – Dec 26');
    expect(week2?.title['zh-TW']).toBe('第 2 週：12/20 – 12/26');
    expect(week2?.slots.length).toBe(7);
    expect(week2?.slots.every((s) => s.kind === 'day')).toBe(true);
    expect(week2?.activeDays.map((d) => d.date)).toEqual([
      '2026-12-20',
      '2026-12-21',
      '2026-12-22',
      '2026-12-23',
      '2026-12-24',
      '2026-12-25',
      '2026-12-26',
    ]);

    expect(week3?.title.en).toBe('Week 3: Dec 27 – Jan 2');
    expect(week3?.title['zh-TW']).toBe('第 3 週：12/27 – 1/2');
    expect(week3?.slots.length).toBe(7);
    expect(week3?.slots.every((s) => s.kind === 'day')).toBe(true);
    expect(week3?.activeDays.map((d) => d.date)).toEqual([
      '2026-12-27',
      '2026-12-28',
      '2026-12-29',
      '2026-12-30',
      '2026-12-31',
      '2027-01-01',
      '2027-01-02',
    ]);
  });

  it('produces trailing padding slots cleanly when a week ends mid-week or starts on Sunday (e.g., Jan 3)', () => {
    const jan1Only = tripDataset.dayPlans.filter((d) => d.date === '2027-01-01');
    const firstPlan = jan1Only[0];
    if (!firstPlan) {
      throw new Error('Expected 2027-01-01 DayPlan');
    }
    const syntheticSunJan3: DayPlan = {
      ...firstPlan,
      id: 'day-synth-2027-01-03',
      dayNumber: 16,
      date: '2027-01-03',
    };

    const summary = buildCalendarSummary({
      dayPlans: [firstPlan, syntheticSunJan3],
      legs: tripDataset.legs,
      placesById,
      groupId: 'all',
      coreStartDate: tripDataset.coreStartDate,
    });

    expect(summary.weeks.length).toBe(2);
    // Week containing Fri Jan 1 has Sat Jan 2 as trailing padding
    expect(summary.weeks[0]?.slots[5]?.kind).toBe('day');
    expect(summary.weeks[0]?.slots[6]?.kind).toBe('padding');
    expect(summary.weeks[0]?.slots[6]?.date).toBe('2027-01-02');

    // Week starting Sun Jan 3 has Jan 4..Jan 9 as trailing padding
    expect(summary.weeks[1]?.slots[0]?.kind).toBe('day');
    expect(summary.weeks[1]?.slots[0]?.date).toBe('2027-01-03');
    expect(summary.weeks[1]?.slots[1]?.kind).toBe('padding');
    expect(summary.weeks[1]?.slots[1]?.date).toBe('2027-01-04');
  });

  it('extracts 1–3 high-signal highlights, regional tones, verified HTTPS Google Maps anchor Places (including 2026-12-29 rest day), and clean zh-TW text across all 16 days', () => {
    const filtered = filterItineraryByGroup(tripDataset, 'all');
    const summary = buildCalendarSummary({
      dayPlans: filtered.dayPlans,
      legs: tripDataset.legs,
      placesById,
      groupId: 'all',
      coreStartDate: tripDataset.coreStartDate,
    });

    const allDays = [...summary.weeks.flatMap((w) => w.activeDays), ...summary.extendedReturnDays];
    expect(allDays.length).toBe(16);

    const tonesSeen = new Set(allDays.map((d) => d.regionTone));
    expect(tonesSeen.has('vegas')).toBe(true);
    expect(tonesSeen.has('zion')).toBe(true);
    expect(tonesSeen.has('bay')).toBe(true);
    expect(tonesSeen.has('sonoma')).toBe(true);

    for (const day of allDays) {
      expect(day.highlights.length).toBeGreaterThanOrEqual(1);
      expect(day.highlights.length).toBeLessThanOrEqual(3);
      expect(day.anchorPlace.googleMapsUrl.startsWith('https://www.google.com/maps/')).toBe(true);
      expect(day.anchorPlace.googleMapsUrl.toLowerCase()).not.toContain('apple.com');

      const zhJoined = [
        day.shortDateLabel['zh-TW'],
        day.routeLabel['zh-TW'],
        day.lodgingLabel['zh-TW'],
        day.holidayLabel?.['zh-TW'] ?? '',
        ...day.highlights.map((h) => `${h.timeBadge['zh-TW']} ${h.label['zh-TW']}`),
      ].join('\n');
      expect(validateStaticTextContent(zhJoined, `calendar-day-${day.date}`)).toEqual([]);
    }

    // Verify Dec 22 prioritizes 1228 Main, Sphere, and Din Tai Fung over optional sightseeing
    const dec22 = allDays.find((d) => d.date === '2026-12-22');
    expect(dec22?.highlights.map((h) => h.label.en).join(' | ')).toContain('1228 Main');
    expect(dec22?.highlights.map((h) => h.label.en).join(' | ')).toContain(
      'The Wizard of Oz at Sphere',
    );
    expect(dec22?.highlights.map((h) => h.label.en).join(' | ')).toContain('Din Tai Fung');

    // Verify Dec 26 is now a unified Rest Day at JW Marriott Las Vegas Resort & Spa (Summerlin)
    const dec26All = allDays.find((d) => d.date === '2026-12-26');
    expect(dec26All?.regionTone).toBe('vegas');
    expect(dec26All?.anchorPlace.id).toBe('jw-marriott-las-vegas-resort-and-spa');
    expect(dec26All?.routeLabel.en).toBe('Summerlin / Las Vegas, NV (Rest Day)');

    // Verify Dec 29 rest day falls back cleanly to recovery activity and resolves a verified Bay Area anchor Place
    const dec29 = allDays.find((d) => d.date === '2026-12-29');
    expect(dec29?.regionTone).toBe('bay');
    expect(dec29?.highlights.length).toBe(1);
    expect(dec29?.highlights[0]?.label.en).toContain('Bay Area Recovery Day');
    expect(dec29?.anchorPlace.id).toBe('sfo-airport');
  });

  it('adapts weeks, tones, highlights, and anchor Places across TravelerGroup filters (including synthetic competing split-day)', () => {
    // 1. Synthetic competing split day verifies Zion vs Page tones & anchor Places
    const baseDay = tripDataset.dayPlans.find((d) => d.date === '2026-12-26')!;
    const syntheticSplitDay: DayPlan = {
      ...baseDay,
      isSplitDay: true,
      travelerGroups: ['all', 'dec26-zion', 'dec26-antelope'],
      lodgingPlaceId: 'red-cliffs-lodge-zion',
      items: [
        {
          id: 'synth-shuttle',
          date: '2026-12-26',
          period: 'morning',
          timeLabel: { en: '9:00 AM', 'zh-TW': '09:00' },
          startTime24h: '09:00',
          kind: 'shuttle',
          title: { en: 'Riverside Walk Shuttle', 'zh-TW': 'The Riverside Walk 接駁車' },
          summary: { en: 'Shuttle', 'zh-TW': '接駁車' },
          placeId: 'springdale-shuttle-stop-4',
          travelerGroups: ['all', 'dec26-zion'],
          participantIds: ['polin', 'meiyin', 'likuan', 'enyu', 'pj'],
          bookingStatus: 'confirmed',
        },
        {
          id: 'synth-antelope',
          date: '2026-12-26',
          period: 'morning',
          timeLabel: { en: '11:40 AM AZ/MST', 'zh-TW': '11:40 AZ/MST' },
          startTime24h: '11:40',
          kind: 'tour',
          title: { en: 'Antelope Canyon X Tour', 'zh-TW': 'Antelope Canyon X 導覽' },
          summary: { en: 'Tour', 'zh-TW': '導覽' },
          placeId: 'antelope-canyon-x-taadidiin-tours',
          travelerGroups: ['all', 'dec26-antelope'],
          participantIds: ['shengfu', 'wanning'],
          bookingStatus: 'confirmed',
        },
      ],
    };

    const synthDataset = { ...tripDataset, dayPlans: [syntheticSplitDay] };
    const zionFiltered = filterItineraryByGroup(synthDataset, 'dec26-zion');
    const zionSummary = buildCalendarSummary({
      dayPlans: zionFiltered.dayPlans,
      legs: tripDataset.legs,
      placesById,
      groupId: zionFiltered.groupId,
      coreStartDate: tripDataset.coreStartDate,
    });
    expect(zionSummary.weeks.length).toBe(1);
    const zionDay = zionSummary.weeks[0]?.activeDays[0];
    expect(zionDay?.regionTone).toBe('zion');
    expect(zionDay?.highlights.map((h) => h.label.en).join(' | ')).toContain('Riverside Walk');
    expect(zionDay?.highlights.map((h) => h.label.en).join(' | ')).not.toContain('Antelope Canyon X');

    const antelopeFiltered = filterItineraryByGroup(synthDataset, 'dec26-antelope');
    const antelopeSummary = buildCalendarSummary({
      dayPlans: antelopeFiltered.dayPlans,
      legs: tripDataset.legs,
      placesById,
      groupId: antelopeFiltered.groupId,
      coreStartDate: tripDataset.coreStartDate,
    });
    const antelopeDay = antelopeSummary.weeks[0]?.activeDays[0];
    expect(antelopeDay?.regionTone).toBe('page');
    expect(antelopeDay?.anchorPlace.id).toBe('antelope-canyon-x-taadidiin-tours');
    expect(antelopeDay?.anchorPlace.plusCode).toBe('RM9R+XH Page, Arizona');

    // 2. SF & Amber 12/19-21 (2) -> 2 weeks (Dec 19; Dec 20–21), 0 extended return, excludes WN #4257
    const couplesFiltered = filterItineraryByGroup(tripDataset, 'couples-dec19-21');
    const couplesSummary = buildCalendarSummary({
      dayPlans: couplesFiltered.dayPlans,
      legs: tripDataset.legs,
      placesById,
      groupId: couplesFiltered.groupId,
      coreStartDate: tripDataset.coreStartDate,
    });
    expect(couplesSummary.weeks.length).toBe(2);
    expect(couplesSummary.extendedReturnDays.length).toBe(0);
    const couplesDays = couplesSummary.weeks.flatMap((w) => w.activeDays);
    expect(couplesDays.map((d) => d.date)).toEqual(['2026-12-19', '2026-12-20', '2026-12-21']);
    const couplesDec21 = couplesDays.find((d) => d.date === '2026-12-21');
    expect(couplesDec21?.highlights.map((h) => h.label.en).join(' | ')).not.toContain('WN #4257');
    expect(couplesDec21?.highlights.map((h) => h.label.en).join(' | ')).toContain(
      'Soho Japanese Restaurant',
    );
  });

  it('uses day.regionLabel for every DayPlan across every TravelerGroupId except active Zion/Antelope split days (Dec 19 displays "Bay Area → Las Vegas, NV")', () => {
    const dayPlanByDate = new Map(tripDataset.dayPlans.map((d) => [d.date, d]));

    for (const group of tripDataset.travelerGroups) {
      const filtered = filterItineraryByGroup(tripDataset, group.id);
      const summary = buildCalendarSummary({
        dayPlans: filtered.dayPlans,
        legs: tripDataset.legs,
        placesById,
        groupId: filtered.groupId,
        coreStartDate: tripDataset.coreStartDate,
      });
      const summaryDays = [
        ...summary.weeks.flatMap((w) => w.activeDays),
        ...summary.extendedReturnDays,
      ];

      for (const summaryDay of summaryDays) {
        const sourceDay = dayPlanByDate.get(summaryDay.date);
        expect(sourceDay).toBeDefined();
        if (!sourceDay) {
          continue;
        }
        const isZionAntelopeSplit =
          sourceDay.isSplitDay &&
          (sourceDay.travelerGroups.includes('dec26-zion') ||
            sourceDay.travelerGroups.includes('dec26-antelope'));

        if (isZionAntelopeSplit) {
          const expected =
            group.id === 'dec26-zion'
              ? UI_LABELS.calendarRouteDec26Zion
              : group.id === 'dec26-antelope'
                ? UI_LABELS.calendarRouteDec26Antelope
                : UI_LABELS.calendarRouteDec26All;
          expect(summaryDay.routeLabel).toEqual(expected);
        } else {
          expect(summaryDay.routeLabel).toEqual(sourceDay.regionLabel);
        }
      }
    }

    // Explicit regression assertions for Sat Dec 19 (isSplitDay: true, couples pre-trip)
    for (const groupId of ['all', 'couples-dec19-21'] as const) {
      const filtered = filterItineraryByGroup(tripDataset, groupId);
      const summary = buildCalendarSummary({
        dayPlans: filtered.dayPlans,
        legs: tripDataset.legs,
        placesById,
        groupId,
        coreStartDate: tripDataset.coreStartDate,
      });
      const dec19 = summary.weeks.flatMap((w) => w.activeDays).find((d) => d.date === '2026-12-19');
      expect(dec19?.routeLabel.en).toBe('Bay Area → Las Vegas, NV');
      expect(dec19?.routeLabel['zh-TW']).toBe('Bay Area → Las Vegas, NV');
      expect(dec19?.regionTone).toBe('vegas');
      expect(dec19?.anchorPlace.id).toBe('wynn-encore-las-vegas');
    }
  });

  it('does not override tone or anchor Place on single-group split days (e.g., couples-dec19-21 with an airport drive)', () => {
    const dec19 = tripDataset.dayPlans.find((d) => d.date === '2026-12-19');
    if (!dec19) {
      throw new Error('Expected 2026-12-19 DayPlan');
    }
    const syntheticAirportDriveDay: DayPlan = {
      ...dec19,
      isSplitDay: true,
      travelerGroups: ['all', 'couples-dec19-21'],
      items: [
        {
          ...dec19.items[0]!,
          id: 'synth-airport-drive',
          kind: 'drive',
          placeId: 'sfo-airport',
          travelerGroups: ['all', 'couples-dec19-21'],
        },
        ...dec19.items,
      ],
    };

    const tone = resolveCalendarRegionTone(
      syntheticAirportDriveDay,
      undefined,
      placesById,
      'couples-dec19-21',
    );
    expect(tone).toBe('vegas');
    const anchor = resolveDayAnchorPlace(
      syntheticAirportDriveDay,
      undefined,
      placesById,
      'couples-dec19-21',
      tone,
    );
    expect(anchor.id).toBe('wynn-encore-las-vegas');
  });

  it('derives isCouplesPreTripDay and dayBadgeKind cleanly across all 16 DayPlans (couples-only for Dec 19-21, split for Dec 28/Jan 2/Feb 22, null otherwise)', () => {
    const filtered = filterItineraryByGroup(tripDataset, 'all');
    const summary = buildCalendarSummary({
      dayPlans: filtered.dayPlans,
      legs: tripDataset.legs,
      placesById,
      groupId: 'all',
      coreStartDate: tripDataset.coreStartDate,
    });
    const allDays = [...summary.weeks.flatMap((w) => w.activeDays), ...summary.extendedReturnDays];
    expect(allDays.length).toBe(16);

    const couplesDates = tripDataset.dayPlans
      .filter((d) => isCouplesPreTripDay(d))
      .map((d) => d.date);
    expect(couplesDates).toEqual(['2026-12-19', '2026-12-20', '2026-12-21']);

    expect(
      allDays.filter((d) => d.dayBadgeKind === 'couples-only').map((d) => d.date),
    ).toEqual(['2026-12-19', '2026-12-20', '2026-12-21']);

    expect(allDays.filter((d) => d.dayBadgeKind === 'split').map((d) => d.date)).toEqual([
      '2026-12-28',
      '2027-01-02',
      '2027-02-22',
    ]);

    expect(allDays.filter((d) => d.dayBadgeKind === null).length).toBe(10);

    for (const day of tripDataset.dayPlans) {
      const summaryDay = allDays.find((d) => d.date === day.date);
      expect(summaryDay?.dayBadgeKind).toBe(resolveDayBadgeKind(day));
    }
  });

  it('derives isCouplesOnlyBooking from travelerGroups metadata across flights, stays, dining, and custom group definitions', () => {
    const couplesFlights = tripDataset.flights
      .filter((flight) =>
        isCouplesOnlyBooking(
          tripDataset.travelerGroups,
          flight.travelerGroups,
          flight.passengers.map((p) => p.travelerId),
        ),
      )
      .map((flight) => flight.id);
    expect(couplesFlights).toEqual(['flight-1-as718']);

    const couplesStays = tripDataset.hotelStays
      .filter(
        (stay) =>
          stay.rooms.length > 0 &&
          stay.rooms.every((room) =>
            isCouplesOnlyBooking(
              tripDataset.travelerGroups,
              room.travelerGroups,
              room.assignedTravelerIds,
            ),
          ),
      )
      .map((stay) => stay.id);
    expect(couplesStays).toEqual(['stay-1-wynn']);

    const couplesDining = tripDataset.diningPlan
      .filter((meal) =>
        isCouplesOnlyBooking(
          tripDataset.travelerGroups,
          meal.travelerGroups,
          meal.participantIds,
        ),
      )
      .map((meal) => meal.id);
    expect(couplesDining).toEqual([
      'meal-01-sw-steakhouse',
      'meal-02-terrace-pointe-cafe',
      'meal-02-kabuto',
      'meal-04-tableau',
    ]);

    const couplesTicketed = tripDataset.ticketedAttractions
      .filter((attr) =>
        isCouplesOnlyBooking(
          tripDataset.travelerGroups,
          attr.travelerGroups,
          attr.participantIds,
        ),
      )
      .map((attr) => attr.id);
    expect(couplesTicketed).toEqual(['show-dune-part-three', 'show-avengers-doomsday']);

    // Edge cases: missing group tag, empty travelerIds, mixed party, or missing couples group
    expect(
      isCouplesOnlyBooking(tripDataset.travelerGroups, ['all'], ['shengfu', 'wanning']),
    ).toBe(false);
    expect(
      isCouplesOnlyBooking(tripDataset.travelerGroups, ['all', 'couples-dec19-21'], []),
    ).toBe(false);
    expect(
      isCouplesOnlyBooking(
        tripDataset.travelerGroups,
        ['all', 'couples-dec19-21'],
        ['shengfu', 'wanning', 'likuan'],
      ),
    ).toBe(false);
    expect(
      isCouplesOnlyBooking(
        tripDataset.travelerGroups.filter((g) => g.id !== 'couples-dec19-21'),
        ['all', 'couples-dec19-21'],
        ['shengfu', 'wanning'],
      ),
    ).toBe(false);

    // Data-driven check: altering couples-dec19-21 memberIds changes eligibility without hardcoded IDs
    const customGroups: readonly TravelerGroup[] = tripDataset.travelerGroups.map((g) =>
      g.id === 'couples-dec19-21' ? { ...g, memberIds: ['polin', 'meiyin'] } : g,
    );
    expect(
      isCouplesOnlyBooking(customGroups, ['all', 'couples-dec19-21'], ['polin', 'meiyin']),
    ).toBe(true);
    expect(
      isCouplesOnlyBooking(customGroups, ['all', 'couples-dec19-21'], ['shengfu', 'wanning']),
    ).toBe(false);
  });
});
