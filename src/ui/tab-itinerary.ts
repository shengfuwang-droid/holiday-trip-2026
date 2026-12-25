import type {
  BookingStatus,
  DayPlan,
  Locale,
  LocalizedText,
  Place,
  TimelineItem,
  TripDataset,
} from '../types/index.ts';
import {
  type FilteredItineraryView,
  type ItineraryViewMode,
  UI_LABELS,
  buildCalendarSummary,
  buildThreeDayGridModel,
  formatDayBadge,
  formatLegBadge,
  resolveDayBadgeKind,
  t,
} from '../utils/index.ts';
import { el } from './dom.ts';
import {
  renderCalendarSummaryView,
  renderItineraryViewSwitcher,
} from './itinerary-calendar.ts';
import { renderThreeDayCalendarView } from './itinerary-three-day.ts';
import {
  renderCouplesOnlyBadge,
  renderGoogleMapsButton,
  renderOperationalStatusBadge,
  renderPhoneButton,
  renderPlaceTagBadges,
  renderRegionBadge,
} from './place-badges.ts';
import {
  renderAntelopeHazardBanner,
  renderSmokeFreeRouteCard,
  renderZionShuttleCard,
} from './shared-guides.ts';
import { type VaultReadContext, renderInlineVaultSection } from './vault-panel.ts';

export interface ItineraryTabProps {
  readonly dataset: TripDataset;
  readonly filtered: FilteredItineraryView;
  readonly placesById: ReadonlyMap<string, Place>;
  readonly locale: Locale;
  readonly viewMode: ItineraryViewMode;
  readonly lastCalendarMode: '3day' | 'week';
  readonly threeDayStartIndex: number;
  readonly todayIso?: string;
  readonly nowMinutes?: number;
  readonly selectedDate: string;
  readonly vaultCtx: VaultReadContext;
  readonly onSelectViewMode: (mode: ItineraryViewMode) => void;
  readonly onSelectDate: (date: string) => void;
  readonly onShiftThreeDayWindow: (delta: number) => void;
  readonly onJumpThreeDayToday: () => void;
  readonly onOpenDayFromCalendar: (date: string, focusItemId?: string) => void;
  readonly onOpenZionMap: (options?: { readonly trailId?: string }) => void;
}

function renderBookingStatusBadge(status: BookingStatus, locale: Locale): HTMLElement {
  if (status === 'conflict') {
    return el('span', {
      className: 'badge badge-closed',
      text: t(UI_LABELS.statusConflict, locale),
    });
  }
  if (status === 'confirmed') {
    return el('span', {
      className: 'badge badge-sage',
      text: `✓ ${t(UI_LABELS.statusConfirmed, locale)}`,
    });
  }
  if (status === 'walk-in') {
    return el('span', {
      className: 'badge',
      text: t(UI_LABELS.statusWalkIn, locale),
    });
  }
  if (status === 'unbooked') {
    return el('span', {
      className: 'badge badge-warning',
      text: t(UI_LABELS.statusUnbooked, locale),
    });
  }
  return el('span', {
    className: 'badge',
    text: t(UI_LABELS.statusOptional, locale),
  });
}

function renderTimelineItemCard(
  item: TimelineItem,
  dataset: TripDataset,
  placesById: ReadonlyMap<string, Place>,
  locale: Locale,
  vaultCtx: VaultReadContext,
): HTMLElement {
  const primaryPlace = item.placeId ? placesById.get(item.placeId) : undefined;
  const relatedPlaces = (item.relatedPlaceIds ?? [])
    .map((pid) => placesById.get(pid))
    .filter((p): p is Place => p !== undefined);

  const travelerMap = new Map(dataset.travelers.map((m) => [m.id, m]));
  const participantNames = item.participantIds
    .map((id) => travelerMap.get(id))
    .filter((m): m is NonNullable<typeof m> => m !== undefined)
    .map((m) => t(m.name, locale));

  const topBadges: HTMLElement[] = [
    el('span', {
      className: 'badge badge-time tabular-nums',
      text: t(item.timeLabel, locale),
    }),
    renderBookingStatusBadge(item.bookingStatus, locale),
  ];

  if (primaryPlace) {
    topBadges.push(renderRegionBadge(primaryPlace, locale));
    const statusBadge = renderOperationalStatusBadge(primaryPlace, locale);
    if (statusBadge) {
      topBadges.push(statusBadge);
    }
  }

  for (const customBadge of item.badges ?? []) {
    topBadges.push(
      el('span', { className: 'badge badge-warning', text: t(customBadge, locale) }),
    );
  }

  const suitabilityBadges = primaryPlace ? renderPlaceTagBadges(primaryPlace, locale) : [];

  const placeDetailRows: HTMLElement[] = [];
  if (primaryPlace) {
    if (primaryPlace.operationalStatus !== 'open') {
      placeDetailRows.push(
        el('p', {
          className: 'secondary-copy',
          text: `⚠ ${t(primaryPlace.statusSummary, locale)}`,
        }),
      );
    }
    if (primaryPlace.smokeFreeRouteNote) {
      placeDetailRows.push(
        el('p', {
          className: 'secondary-copy',
          text: `🌿 ${t(UI_LABELS.smokeFreeRoute, locale)}: ${t(primaryPlace.smokeFreeRouteNote, locale)}`,
        }),
      );
    }
    placeDetailRows.push(
      el('p', {
        className: 'secondary-copy',
        text: `📍 ${t(UI_LABELS.locationLogisticsLabel, locale)}: ${t(primaryPlace.locationAndLogisticsNote, locale)}`,
      }),
    );
    if (primaryPlace.petPolicyNote) {
      placeDetailRows.push(
        el('p', {
          className: 'secondary-copy',
          text: `🐾 ${t(UI_LABELS.petNoteLabel, locale)}: ${t(primaryPlace.petPolicyNote, locale)}`,
        }),
      );
    }
  }

  const actions: HTMLElement[] = [];
  if (primaryPlace) {
    actions.push(renderGoogleMapsButton(primaryPlace, locale));
    if (primaryPlace.phone) {
      actions.push(renderPhoneButton(primaryPlace.phone, locale));
    }
  }
  for (const rel of relatedPlaces) {
    actions.push(
      renderGoogleMapsButton(
        rel,
        locale,
        `📍 ${t(UI_LABELS.navigateShort, locale)}: ${t(rel.name, locale)}`,
      ),
    );
  }

  const vaultBlock = renderInlineVaultSection(item.vaultItemIds, locale, vaultCtx);

  return el(
    'article',
    {
      className: 'editorial-card',
      id: `item-${item.id}`,
      attrs: {
        tabindex: '-1',
        'data-timeline-item-id': item.id,
      },
    },
    [
    el('div', { className: 'badge-row' }, topBadges),
    el('h4', { className: 'card-title', text: t(item.title, locale) }),
    item.subtitle ? el('p', { className: 'meta-line', text: t(item.subtitle, locale) }) : null,
    el('p', { className: 'body-copy', text: t(item.summary, locale) }),
    participantNames.length > 0
      ? el('p', {
          className: 'meta-line',
          text: `👥 ${participantNames.join(' · ')}`,
        })
      : null,
    suitabilityBadges.length > 0 ? el('div', { className: 'badge-row' }, suitabilityBadges) : null,
    placeDetailRows.length > 0 ? el('div', { className: 'sub-panel' }, placeDetailRows) : null,
    actions.length > 0 ? el('div', { className: 'card-actions' }, actions) : null,
    vaultBlock,
  ]);
}

function shouldShowSmokeFreeGuideOnDay(day: DayPlan): boolean {
  if (day.date === '2026-12-21' || day.date === '2026-12-22' || day.date === '2026-12-27') {
    return true;
  }
  return day.items.some(
    (item) =>
      item.placeId === 'din-tai-fung-aria' ||
      item.placeId === 'blossom-aria' ||
      item.placeId === 'momofuku-las-vegas',
  );
}

function isDec26SplitDay(day: DayPlan): boolean {
  return day.date === '2026-12-26' && day.isSplitDay;
}

export function renderItineraryTab(props: ItineraryTabProps): HTMLElement {
  const {
    dataset,
    filtered,
    placesById,
    locale,
    viewMode,
    lastCalendarMode,
    threeDayStartIndex,
    todayIso,
    nowMinutes,
    selectedDate,
    vaultCtx,
    onSelectViewMode,
    onSelectDate,
    onShiftThreeDayWindow,
    onJumpThreeDayToday,
    onOpenDayFromCalendar,
    onOpenZionMap,
  } = props;

  // 0. View Mode Switcher (3-Day Calendar vs. Week Summary vs. Day Details) + 1-Tap Zion Trail Map Launcher
  const viewSwitcher = renderItineraryViewSwitcher({
    viewMode,
    locale,
    onSelectViewMode,
  });

  const openZionMapBtn = el('button', {
    id: 'btn-open-zion-map',
    className: 'btn btn-sage',
    text: t(UI_LABELS.zionMapOpenCompact, locale),
    attrs: { type: 'button' },
  });
  openZionMapBtn.addEventListener('click', () => onOpenZionMap());

  const topToolbar = el('div', { className: 'itinerary-top-bar' }, [
    viewSwitcher,
    openZionMapBtn,
  ]);

  const backLabel =
    lastCalendarMode === 'week' ? UI_LABELS.backToCalendar : UI_LABELS.backToThreeDay;
  const backToCalendarBtn = el('button', {
    id: 'back-to-calendar',
    className: 'btn',
    text: t(backLabel, locale),
    attrs: { type: 'button' },
  });
  backToCalendarBtn.addEventListener('click', () => onSelectViewMode(lastCalendarMode));
  const backToCalendarRow = el('div', { className: 'card-actions' }, [backToCalendarBtn]);

  const dayPlans = filtered.dayPlans;
  const activeDay = dayPlans.find((d) => d.date === selectedDate) ?? dayPlans[0];
  if (!activeDay) {
    return el(
      'div',
      {
        className: 'view-stack',
        id: 'panel-itinerary',
        attrs: { 'data-itinerary-view': viewMode },
      },
      [topToolbar, viewMode === 'day' ? backToCalendarRow : null],
    );
  }

  if (viewMode === '3day') {
    const model = buildThreeDayGridModel(dayPlans, threeDayStartIndex, todayIso, nowMinutes, {
      legs: dataset.legs,
      placesById,
    });
    const threeDayNode = renderThreeDayCalendarView({
      model,
      locale,
      onShiftWindow: onShiftThreeDayWindow,
      onJumpToday: onJumpThreeDayToday,
      onOpenDay: (date) => onOpenDayFromCalendar(date),
      onOpenItem: (date, itemId) => onOpenDayFromCalendar(date, itemId),
    });
    return el(
      'div',
      {
        className: 'view-stack',
        id: 'panel-itinerary',
        attrs: { 'data-itinerary-view': '3day' },
      },
      [topToolbar, threeDayNode],
    );
  }

  if (viewMode === 'week') {
    const summary = buildCalendarSummary({
      dayPlans,
      legs: dataset.legs,
      placesById,
      groupId: filtered.groupId,
      coreStartDate: dataset.coreStartDate,
    });
    const calendarSummaryNode = renderCalendarSummaryView({
      summary,
      locale,
      selectedDate: activeDay.date,
      onOpenDayDetails: (date) => onOpenDayFromCalendar(date),
    });
    return el(
      'div',
      {
        className: 'view-stack',
        id: 'panel-itinerary',
        attrs: { 'data-itinerary-view': 'week' },
      },
      [topToolbar, calendarSummaryNode],
    );
  }

  const legMap = new Map(dataset.legs.map((l) => [l.id, l]));
  const activeLeg = legMap.get(activeDay.legId);

  // 2. Quick Jump Rail (Start + Split Day + Legs)
  const jumpButtons: HTMLElement[] = [];
  const firstDay = dayPlans[0];
  if (firstDay && dayPlans.length > 1) {
    const startBtn = el('button', {
      id: 'btn-jump-start',
      className: 'chip',
      text: `⏮ ${t(UI_LABELS.jumpToStart, locale)}`,
      attrs: {
        type: 'button',
        'aria-pressed': String(activeDay.date === firstDay.date),
      },
    });
    startBtn.addEventListener('click', () => onSelectDate(firstDay.date));
    jumpButtons.push(startBtn);
  }

  if (dayPlans.some((d) => d.date === '2026-12-26') && dayPlans.length > 1) {
    const splitBtn = el('button', {
      id: 'btn-jump-dec26',
      className: 'chip',
      text: `⇄ ${t(UI_LABELS.jumpToSplitDay, locale)}`,
      attrs: {
        type: 'button',
        'aria-pressed': String(activeDay.date === '2026-12-26'),
      },
    });
    splitBtn.addEventListener('click', () => onSelectDate('2026-12-26'));
    jumpButtons.push(splitBtn);
  }

  for (const leg of filtered.legs) {
    const firstDateInLeg = dayPlans.find((d) => d.legId === leg.id)?.date ?? leg.startDate;
    const isCurrentLeg = activeDay.legId === leg.id;
    const legBtn = el('button', {
      id: `btn-jump-${leg.id}`,
      className: 'chip tabular-nums',
      text: `${formatLegBadge(leg.legNumber, locale)} · ${t(leg.regionLabel, locale).split(/[（(·,]/)[0]?.trim() ?? ''}`,
      attrs: {
        type: 'button',
        'aria-pressed': String(isCurrentLeg),
      },
    });
    legBtn.addEventListener('click', () => onSelectDate(firstDateInLeg));
    jumpButtons.push(legBtn);
  }

  // 3. Horizontal Scrollable Day Picker
  const dayPills = dayPlans.map((day) => {
    const selected = day.date === activeDay.date;
    const dayLeg = legMap.get(day.legId);
    const legTag = dayLeg
      ? formatLegBadge(dayLeg.legNumber, locale)
      : formatDayBadge(day.dayNumber, locale);
    const pill = el(
      'button',
      {
        id: `day-pill-${day.date}`,
        className: 'day-pill',
        attrs: {
          type: 'button',
          'aria-pressed': String(selected),
          'aria-current': selected ? 'date' : undefined,
        },
      },
      [
        el('span', {
          className: 'day-pill-leg',
          text: day.holidayLabel ? `${legTag} · ★` : legTag,
        }),
        el('span', {
          className: 'day-pill-date',
          text: t(day.shortChipLabel, locale),
        }),
      ],
    );
    pill.addEventListener('click', () => onSelectDate(day.date));
    return pill;
  });

  const navStrip = el('section', { className: 'card-stack' }, [
    jumpButtons.length > 0
      ? el(
          'div',
          {
            className: 'scroll-rail',
            attrs: { role: 'group', 'aria-label': t(UI_LABELS.jumpToLegLabel, locale) },
          },
          jumpButtons,
        )
      : null,
    el(
      'div',
      {
        className: 'scroll-rail',
        attrs: { role: 'group', 'aria-label': t(UI_LABELS.dayPickerAria, locale) },
      },
      dayPills,
    ),
  ]);

  // 4. Leg Banner + DayPlan Header + Lodging Quick-Card
  const lodgingPlace = activeDay.lodgingPlaceId
    ? placesById.get(activeDay.lodgingPlaceId)
    : undefined;

  const legBanner = activeLeg
    ? el('section', { className: 'editorial-card sandstone' }, [
        el('div', { className: 'badge-row' }, [
          el('span', {
            className: 'section-kicker tabular-nums',
            text: t(activeLeg.dateRangeLabel, locale),
          }),
          lodgingPlace ? renderRegionBadge(lodgingPlace, locale) : null,
        ]),
        el('h2', { className: 'section-heading', text: t(activeLeg.title, locale) }),
        el('p', { className: 'secondary-copy', text: t(activeLeg.highlights, locale) }),
      ])
    : null;

  const dayHeaderBadges: HTMLElement[] = [
    el('span', {
      className: 'badge badge-time tabular-nums',
      text: `${formatDayBadge(activeDay.dayNumber, locale)} · ${t(activeDay.timeZoneLabel, locale)}`,
    }),
  ];
  if (activeDay.holidayLabel) {
    dayHeaderBadges.push(
      el('span', {
        className: 'badge badge-warning tabular-nums',
        text: `★ ${t(activeDay.holidayLabel, locale)}`,
      }),
    );
  }
  const activeDayBadgeKind = resolveDayBadgeKind(activeDay);
  if (activeDayBadgeKind === 'couples-only') {
    dayHeaderBadges.push(renderCouplesOnlyBadge(locale));
  } else if (activeDayBadgeKind === 'split') {
    dayHeaderBadges.push(
      el('span', {
        className: 'badge badge-sage tabular-nums',
        text: `⇄ ${t(UI_LABELS.splitDayBadge, locale)}`,
      }),
    );
  }

  const isZionStayDay =
    activeDay.date >= '2026-12-23' && activeDay.date <= '2026-12-27';

  const zionDayMapBtn = isZionStayDay
    ? (() => {
        const defaultTrailForDay =
          activeDay.date === '2026-12-26' ? 'riverside-walk' : 'parus-trail';
        const btn = el('button', {
          id: 'btn-day-zion-map',
          className: 'btn btn-sage',
          text: t(UI_LABELS.zionMapOpenFull, locale),
          attrs: { type: 'button' },
        });
        btn.addEventListener('click', () => onOpenZionMap({ trailId: defaultTrailForDay }));
        return el('div', { className: 'card-actions' }, [btn]);
      })()
    : null;

  const lodgingQuickBlock = el('div', { className: 'sub-panel' }, [
    el('p', {
      className: 'section-kicker',
      text: `🏨 ${t(UI_LABELS.tonightLodging, locale)}`,
    }),
    el('p', {
      className: 'card-title',
      text: t(activeDay.lodgingLabel, locale),
    }),
    lodgingPlace?.tags.includes('smoke-free')
      ? el('span', {
          className: 'badge badge-sage',
          text: `🌿 ${t(UI_LABELS.smokeFreeResort, locale)}`,
        })
      : null,
    lodgingPlace
      ? el('div', { className: 'card-actions' }, [
          renderGoogleMapsButton(lodgingPlace, locale),
          lodgingPlace.phone ? renderPhoneButton(lodgingPlace.phone, locale) : null,
        ])
      : null,
    renderInlineVaultSection(activeDay.lodgingVaultItemIds, locale, vaultCtx, { flat: true }),
  ]);

  const dayMasthead = el('section', { className: 'editorial-card' }, [
    el('div', { className: 'badge-row' }, dayHeaderBadges),
    el('h3', {
      id: 'day-masthead-heading',
      className: 'section-heading tabular-nums',
      text: t(activeDay.dateLabel, locale),
    }),
    el('p', { className: 'secondary-copy', text: t(activeDay.regionLabel, locale) }),
    activeDay.splitSummary
      ? el('p', { className: 'body-copy', text: t(activeDay.splitSummary, locale) })
      : null,
    zionDayMapBtn,
    lodgingQuickBlock,
  ]);

  // 5. Prominent Day Hazard & Wayfinding Callouts
  const specialCallouts: HTMLElement[] = [];

  if (isDec26SplitDay(activeDay)) {
    const antelopePlace = placesById.get('antelope-canyon-x-taadidiin-tours');
    if (antelopePlace) {
      specialCallouts.push(renderAntelopeHazardBanner(antelopePlace, locale));
    }
    specialCallouts.push(
      renderZionShuttleCard(dataset.dec26ZionShuttlePlan, placesById, locale, true, () =>
        onOpenZionMap({ trailId: 'riverside-walk' }),
      ),
    );
  }

  if (shouldShowSmokeFreeGuideOnDay(activeDay)) {
    specialCallouts.push(
      renderSmokeFreeRouteCard(
        dataset.parkMgmAriaSmokeFreeRoute,
        placesById,
        locale,
        activeDay.date === '2026-12-22' || activeDay.date === '2026-12-27',
      ),
    );
  }

  if (activeDay.callouts.length > 0) {
    specialCallouts.push(
      el('section', { className: 'callout-banner warning' }, [
        el('p', {
          className: 'callout-kicker',
          text: `⚡ ${t(UI_LABELS.dayCalloutsTitle, locale)}`,
        }),
        el(
          'ul',
          { className: 'body-copy tabular-nums' },
          activeDay.callouts.map((c) => el('li', { text: t(c, locale) })),
        ),
      ]),
    );
  }

  // 6. Period-Grouped TimelineItems (Morning / Afternoon / Evening)
  const periods: readonly {
    key: TimelineItem['period'];
    label: LocalizedText;
  }[] = [
    { key: 'morning', label: UI_LABELS.periodMorning },
    { key: 'afternoon', label: UI_LABELS.periodAfternoon },
    { key: 'evening', label: UI_LABELS.periodEvening },
  ];

  const periodSections: HTMLElement[] = [];
  for (const period of periods) {
    const itemsInPeriod = activeDay.items.filter((i) => i.period === period.key);
    if (itemsInPeriod.length === 0) {
      continue;
    }
    periodSections.push(
      el('section', { className: 'card-stack' }, [
        el('div', { className: 'period-header' }, [
          el('h4', { className: 'period-title', text: t(period.label, locale) }),
          el('div', { className: 'period-rule' }),
        ]),
        ...itemsInPeriod.map((item) =>
          renderTimelineItemCard(item, dataset, placesById, locale, vaultCtx),
        ),
      ]),
    );
  }

  // 7. Previous / Next Day Ergonomic Footer Controls
  const currentIdx = dayPlans.findIndex((d) => d.date === activeDay.date);
  const prevPlan = currentIdx > 0 ? dayPlans[currentIdx - 1] : undefined;
  const nextPlan =
    currentIdx >= 0 && currentIdx < dayPlans.length - 1 ? dayPlans[currentIdx + 1] : undefined;

  const dayPager =
    prevPlan || nextPlan
      ? el(
          'nav',
          { className: 'card-actions', attrs: { 'aria-label': t(UI_LABELS.dayNavigationAria, locale) } },
          [
          prevPlan
            ? (() => {
                const btn = el('button', {
                  id: 'btn-prev-day',
                  className: 'btn tabular-nums',
                  text: `${t(UI_LABELS.prevDay, locale)} (${t(prevPlan.shortChipLabel, locale)})`,
                  attrs: { type: 'button' },
                });
                btn.addEventListener('click', () => onSelectDate(prevPlan.date));
                return btn;
              })()
            : null,
          nextPlan
            ? (() => {
                const btn = el('button', {
                  id: 'btn-next-day',
                  className: 'btn tabular-nums',
                  text: `${t(UI_LABELS.nextDay, locale)} (${t(nextPlan.shortChipLabel, locale)})`,
                  attrs: { type: 'button' },
                });
                btn.addEventListener('click', () => onSelectDate(nextPlan.date));
                return btn;
              })()
            : null,
        ])
      : null;

  return el(
    'div',
    {
      className: 'view-stack',
      id: 'panel-itinerary',
      attrs: { 'data-itinerary-view': 'day' },
    },
    [
      topToolbar,
      backToCalendarRow,
      navStrip,
      legBanner,
      dayMasthead,
      ...specialCallouts,
      ...periodSections,
      dayPager,
    ],
  );
}
