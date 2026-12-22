import type { Locale } from '../types/index.ts';
import {
  CALENDAR_WEEKDAY_LABELS,
  type CalendarDaySummary,
  type CalendarSummaryModel,
  type ItineraryViewMode,
  UI_LABELS,
  t,
} from '../utils/index.ts';
import { el } from './dom.ts';
import { renderCouplesOnlyBadge, renderGoogleMapsButton } from './place-badges.ts';

export interface ItineraryViewSwitcherProps {
  readonly viewMode: ItineraryViewMode;
  readonly locale: Locale;
  readonly onSelectViewMode: (mode: ItineraryViewMode) => void;
}

export function renderItineraryViewSwitcher(props: ItineraryViewSwitcherProps): HTMLElement {
  const { viewMode, locale, onSelectViewMode } = props;

  const threeDayBtn = el('button', {
    id: 'itinerary-view-3day',
    className: 'btn view-switch-btn',
    text: t(UI_LABELS.threeDayView, locale),
    attrs: {
      type: 'button',
      'aria-pressed': String(viewMode === '3day'),
    },
  });
  threeDayBtn.addEventListener('click', () => onSelectViewMode('3day'));

  const weekBtn = el('button', {
    id: 'itinerary-view-week',
    className: 'btn view-switch-btn',
    text: t(UI_LABELS.weekSummaryView, locale),
    attrs: {
      type: 'button',
      'aria-pressed': String(viewMode === 'week'),
    },
  });
  weekBtn.addEventListener('click', () => onSelectViewMode('week'));

  const dayBtn = el('button', {
    id: 'itinerary-view-day',
    className: 'btn view-switch-btn',
    text: t(UI_LABELS.dayDetailsView, locale),
    attrs: {
      type: 'button',
      'aria-pressed': String(viewMode === 'day'),
    },
  });
  dayBtn.addEventListener('click', () => onSelectViewMode('day'));

  return el(
    'div',
    {
      className: 'itinerary-view-switcher',
      attrs: {
        role: 'group',
        'aria-label': t(UI_LABELS.itineraryViewSwitcherAria, locale),
      },
    },
    [threeDayBtn, weekBtn, dayBtn],
  );
}

export interface CalendarSummaryViewProps {
  readonly summary: CalendarSummaryModel;
  readonly locale: Locale;
  readonly selectedDate: string;
  readonly onOpenDayDetails: (date: string) => void;
}

export function renderDayPlanSummary(
  day: CalendarDaySummary,
  locale: Locale,
  selectedDate: string,
  onOpenDayDetails: (date: string) => void,
): HTMLElement {
  const statusBadges: HTMLElement[] = [];
  if (day.holidayLabel) {
    statusBadges.push(
      el('span', {
        className: 'badge badge-warning tabular-nums',
        text: `★ ${t(day.holidayLabel, locale)}`,
      }),
    );
  }
  if (day.dayBadgeKind === 'couples-only') {
    statusBadges.push(renderCouplesOnlyBadge(locale));
  } else if (day.dayBadgeKind === 'split') {
    statusBadges.push(
      el('span', {
        className: 'badge badge-sage tabular-nums',
        text: `⇄ ${t(UI_LABELS.calendarSplitBadge, locale)}`,
      }),
    );
  }

  const colonSep = locale === 'zh-TW' ? '：' : ': ';
  const lodgingPrefix = day.hasHotelStay
    ? `🏨 ${t(UI_LABELS.calendarHotelPrefix, locale)}${colonSep}`
    : `🏡 ${t(UI_LABELS.calendarStayPrefix, locale)}${colonSep}`;

  const highlightNodes = day.highlights.map((h) =>
    el('li', { className: 'calendar-highlight-item' }, [
      el('span', {
        className: 'calendar-highlight-time tabular-nums',
        text: t(h.timeBadge, locale),
      }),
      el('span', {
        className: 'calendar-highlight-sep',
        text: ' · ',
        attrs: { 'aria-hidden': 'true' },
      }),
      el('span', {
        className: 'calendar-highlight-title',
        text: h.bookingStatus === 'conflict' ? `⚠ ${t(h.label, locale)}` : t(h.label, locale),
      }),
    ]),
  );

  const openBtn = el('button', {
    id: `calendar-day-${day.date}`,
    className: 'btn btn-primary calendar-open-btn',
    text: t(UI_LABELS.openDayDetailsBtn, locale),
    attrs: {
      type: 'button',
      'aria-label': `${t(UI_LABELS.dayDetailsView, locale)} · ${t(day.shortDateLabel, locale)}`,
    },
  });
  openBtn.addEventListener('click', () => onOpenDayDetails(day.date));

  const mapsBtn = renderGoogleMapsButton(day.anchorPlace, locale, undefined, {
    compact: true,
    extraClassName: 'calendar-maps-btn',
  });

  return el(
    'article',
    {
      className: 'day-plan-summary',
      attrs: {
        'data-day-plan': day.date,
        'data-region-tone': day.regionTone,
        'data-selected': String(day.date === selectedDate),
      },
    },
    [
      el('div', { className: 'day-plan-header' }, [
        el('h3', {
          className: 'day-plan-date tabular-nums',
          text: t(day.shortDateLabel, locale),
        }),
        statusBadges.length > 0 ? el('div', { className: 'badge-row' }, statusBadges) : null,
      ]),
      el('p', {
        className: 'day-plan-route',
        text: t(day.routeLabel, locale),
      }),
      el('p', {
        className: 'day-plan-lodging',
        text: `${lodgingPrefix}${t(day.lodgingLabel, locale)}`,
      }),
      highlightNodes.length > 0
        ? el('ul', { className: 'calendar-highlights tabular-nums' }, highlightNodes)
        : null,
      el('div', { className: 'day-plan-actions' }, [openBtn, mapsBtn]),
    ],
  );
}

export function renderCalendarSummaryView(props: CalendarSummaryViewProps): HTMLElement {
  const { summary, locale, selectedDate, onOpenDayDetails } = props;

  const weekSections = summary.weeks.map((week) => {
    const weekdayCells = CALENDAR_WEEKDAY_LABELS.map((wd) =>
      el('span', {
        className: 'calendar-weekday-label',
        text: t(wd, locale),
      }),
    );

    const gridCells = week.slots.map((slot) => {
      if (slot.kind === 'padding') {
        return el(
          'div',
          {
            className: 'calendar-pad-cell tabular-nums',
            attrs: {
              'data-pad-date': slot.date,
              'aria-hidden': 'true',
            },
          },
          [
            el('span', {
              className: 'calendar-pad-date',
              text: t(slot.shortDateLabel, locale),
            }),
          ],
        );
      }
      return renderDayPlanSummary(slot.summary, locale, selectedDate, onOpenDayDetails);
    });

    return el(
      'section',
      {
        className: 'calendar-week-section',
        attrs: { 'data-week-id': week.id },
      },
      [
        el('div', { className: 'period-header calendar-week-header' }, [
          el('h2', {
            className: 'period-title tabular-nums',
            text: t(week.title, locale),
          }),
          el('div', { className: 'period-rule' }),
        ]),
        el(
          'div',
          {
            className: 'calendar-weekday-row',
            attrs: { 'aria-hidden': 'true' },
          },
          weekdayCells,
        ),
        el('div', { className: 'calendar-week-grid' }, gridCells),
      ],
    );
  });

  const extendedSection =
    summary.extendedReturnDays.length > 0
      ? el(
          'section',
          {
            className: 'calendar-week-section calendar-extended-section',
            attrs: { 'data-extended-return': 'true' },
          },
          [
            el('div', { className: 'period-header calendar-week-header' }, [
              el('h2', {
                className: 'period-title tabular-nums',
                text: t(UI_LABELS.calendarExtendedHeading, locale),
              }),
              el('div', { className: 'period-rule' }),
            ]),
            el(
              'div',
              { className: 'calendar-extended-grid' },
              summary.extendedReturnDays.map((d) =>
                renderDayPlanSummary(d, locale, selectedDate, onOpenDayDetails),
              ),
            ),
          ],
        )
      : null;

  return el(
    'div',
    {
      className: 'calendar-summary-stack',
      attrs: {
        role: 'region',
        'aria-label': t(UI_LABELS.calendarSectionAria, locale),
      },
    },
    [...weekSections, extendedSection],
  );
}
