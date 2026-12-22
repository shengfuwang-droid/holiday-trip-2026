import type { Locale } from '../types/index.ts';
import {
  type ThreeDayColumnModel,
  type ThreeDayGridModel,
  UI_LABELS,
  formatCompactEventTitle,
  formatThreeDayEventStartTime,
  formatThreeDayHourLabel,
  t,
} from '../utils/index.ts';
import { el } from './dom.ts';

export interface ThreeDayCalendarViewProps {
  readonly model: ThreeDayGridModel;
  readonly locale: Locale;
  readonly onShiftWindow: (delta: number) => void;
  readonly onJumpToday: () => void;
  readonly onOpenDay: (date: string) => void;
  readonly onOpenItem: (date: string, itemId: string) => void;
}

function formatHeaderWeekday(col: ThreeDayColumnModel, locale: Locale): string {
  const raw = t(col.weekdayLabel, locale);
  return locale === 'zh-TW' ? `週${raw}` : raw;
}

function formatCompactHolidayLabel(raw: string, locale: Locale): string {
  if (locale === 'zh-TW') {
    return raw;
  }
  if (/Christmas Eve/i.test(raw)) {
    return 'Xmas Eve';
  }
  if (/Christmas Day/i.test(raw)) {
    return 'Christmas';
  }
  if (/New Year's Eve/i.test(raw)) {
    return 'NYE';
  }
  if (/New Year's Day/i.test(raw)) {
    return 'New Year';
  }
  return raw;
}

function renderColumnHeader(
  col: ThreeDayColumnModel,
  locale: Locale,
  onOpenDay: (date: string) => void,
): HTMLButtonElement {
  const badges: HTMLElement[] = [];
  if (col.dayBadgeKind === 'couples-only') {
    badges.push(
      el('span', {
        className: 'cal3-mini-pill cal3-mini-amber tabular-nums',
        text: t(UI_LABELS.threeDayCouplesMini, locale),
      }),
    );
  } else if (col.dayBadgeKind === 'split') {
    badges.push(
      el('span', {
        className: 'cal3-mini-pill cal3-mini-sage tabular-nums',
        text: `⇄ ${t(UI_LABELS.threeDaySplitMini, locale)}`,
      }),
    );
  }
  if (col.holidayLabel) {
    badges.push(
      el('span', {
        className: 'cal3-mini-pill cal3-mini-holiday tabular-nums',
        text: `★ ${formatCompactHolidayLabel(t(col.holidayLabel, locale), locale)}`,
        attrs: { title: t(col.holidayLabel, locale) },
      }),
    );
  }

  const headerBtn = el(
    'button',
    {
      id: `cal3-day-${col.date}`,
      className: 'cal3-day-header',
      attrs: {
        type: 'button',
        'data-day-date': col.date,
        'data-region-tone': col.regionTone,
        'data-today': String(col.isToday),
        'aria-label': `${t(col.day.dateLabel, locale)} · ${t(col.day.regionLabel, locale)}`,
      },
    },
    [
      el('span', { className: 'cal3-day-top' }, [
        el('span', {
          className: 'cal3-day-weekday',
          text: formatHeaderWeekday(col, locale),
        }),
        el('span', {
          className: col.isToday
            ? 'cal3-date-num cal3-date-num-today tabular-nums'
            : 'cal3-date-num tabular-nums',
          text: String(col.dayOfMonth),
        }),
      ]),
      el('span', {
        className: 'cal3-day-region',
        text: t(col.compactRegionLabel, locale),
        attrs: { title: t(col.day.regionLabel, locale) },
      }),
      badges.length > 0 ? el('span', { className: 'cal3-day-badges' }, badges) : null,
    ],
  );
  headerBtn.addEventListener('click', () => onOpenDay(col.date));
  return headerBtn;
}

function renderAllDayCell(
  col: ThreeDayColumnModel,
  locale: Locale,
  onOpenItem: (date: string, itemId: string) => void,
): HTMLElement {
  const lodgingIcon = col.hasHotelStay ? '🏨' : '🏡';
  const lodgingText = t(col.compactLodgingLabel, locale);

  const allDayButtons = col.allDayItems.map((item) => {
    const compactTitle = formatCompactEventTitle(item);
    const btn = el('button', {
      className: 'cal3-allday-event',
      text: t(compactTitle, locale),
      attrs: {
        type: 'button',
        'data-item-id': item.id,
        'data-day-date': col.date,
        'data-kind': item.kind,
        title: `${t(item.timeLabel, locale)} · ${t(item.title, locale)}`,
        'aria-label': `${t(item.timeLabel, locale)} · ${t(item.title, locale)}`,
      },
    });
    btn.addEventListener('click', () => onOpenItem(col.date, item.id));
    return btn;
  });

  const mapsLink = col.anchorPlace
    ? el('a', {
        className: 'btn btn-maps cal3-maps-link',
        text: `📍 ${t(UI_LABELS.threeDayMapsMini, locale)}`,
        attrs: {
          href: col.anchorPlace.googleMapsUrl,
          target: '_blank',
          rel: 'noopener noreferrer',
          'aria-label': `📍 ${t(UI_LABELS.openGoogleMaps, locale)} · ${t(col.anchorPlace.name, locale)}`,
          title: `${t(UI_LABELS.openGoogleMaps, locale)} · ${t(col.anchorPlace.name, locale)}`,
        },
      })
    : null;

  return el(
    'div',
    {
      className: 'cal3-allday-cell',
      attrs: {
        'data-day-date': col.date,
        'data-region-tone': col.regionTone,
      },
    },
    [
      el('p', {
        className: 'cal3-lodging-name',
        text: `${lodgingIcon} ${lodgingText}`,
        attrs: { title: t(col.day.lodgingLabel, locale) },
      }),
      ...allDayButtons,
      mapsLink,
    ],
  );
}

function renderTimeGridColumn(
  col: ThreeDayColumnModel,
  model: ThreeDayGridModel,
  locale: Locale,
  onOpenItem: (date: string, itemId: string) => void,
): HTMLElement {
  const gridStartMinutes = model.startHour * 60;
  const gridEndMinutes = model.endHour * 60;
  const totalSpanMinutes = Math.max(60, gridEndMinutes - gridStartMinutes);

  const hourSlots = model.hours.map((hour) =>
    el('div', {
      className: 'cal3-hour-slot',
      attrs: { 'data-hour': String(hour), 'aria-hidden': 'true' },
    }),
  );

  let nowLine: HTMLElement | null = null;
  if (
    col.isToday &&
    model.nowMinutes !== undefined &&
    model.nowMinutes >= gridStartMinutes &&
    model.nowMinutes <= gridEndMinutes
  ) {
    const topPct = ((model.nowMinutes - gridStartMinutes) / totalSpanMinutes) * 100;
    nowLine = el(
      'div',
      {
        className: 'cal3-now-line',
        attrs: {
          'aria-hidden': 'true',
        },
      },
      [el('span', { className: 'cal3-now-dot' })],
    );
    nowLine.style.top = `${topPct.toFixed(3)}%`;
  }

  const eventButtons = col.positionedEvents.map((ev) => {
    const clampedStart = Math.max(
      gridStartMinutes,
      Math.min(gridEndMinutes - 30, ev.startMinutes),
    );
    const clampedEnd = Math.min(gridEndMinutes, Math.max(clampedStart + 30, ev.endMinutes));
    const topPct = ((clampedStart - gridStartMinutes) / totalSpanMinutes) * 100;
    const heightPct = ((clampedEnd - clampedStart) / totalSpanMinutes) * 100;
    const widthPct = 100 / ev.columnCount;
    const leftPct = ev.columnIndex * widthPct;
    const isShortSlot = clampedEnd - clampedStart <= 65;

    const fullLabel = `${t(ev.item.timeLabel, locale)} · ${t(ev.item.title, locale)}`;
    const startText = formatThreeDayEventStartTime(ev.startMinutes, locale);
    const shortTitle = t(ev.compactTitle, locale);

    const btn = el(
      'button',
      {
        className: 'cal3-event',
        attrs: {
          type: 'button',
          'data-item-id': ev.item.id,
          'data-day-date': col.date,
          'data-kind': ev.item.kind,
          'data-tone': ev.tone,
          'data-status': ev.item.bookingStatus,
          'data-col-count': String(ev.columnCount),
          'data-compact': isShortSlot ? 'true' : undefined,
          title: fullLabel,
          'aria-label': fullLabel,
        },
      },
      [
        el('span', {
          className: 'cal3-event-time tabular-nums',
          text: startText,
        }),
        el('span', {
          className: 'cal3-event-title',
          text: ev.item.bookingStatus === 'conflict' ? `⚠ ${shortTitle}` : shortTitle,
        }),
      ],
    );

    btn.style.top = `calc(${topPct.toFixed(3)}% + 1px)`;
    btn.style.height = `calc(${heightPct.toFixed(3)}% - 2px)`;
    btn.style.left = `calc(${leftPct.toFixed(3)}% + 2px)`;
    btn.style.width = `calc(${widthPct.toFixed(3)}% - 4px)`;

    btn.addEventListener('click', () => onOpenItem(col.date, ev.item.id));
    return btn;
  });

  const columnEl = el(
    'div',
    {
      className: 'cal3-day-column',
      attrs: {
        'data-day-date': col.date,
        'data-today': String(col.isToday),
        'data-region-tone': col.regionTone,
      },
    },
    [...hourSlots, nowLine, ...eventButtons],
  );
  columnEl.style.setProperty('--cal3-hour-count', String(model.hours.length));
  return columnEl;
}

export function renderThreeDayCalendarView(props: ThreeDayCalendarViewProps): HTMLElement {
  const { model, locale, onShiftWindow, onJumpToday, onOpenDay, onOpenItem } = props;

  // 1. Compact 3-Day Navigation Bar
  const prevBtn = el('button', {
    id: 'cal3-prev',
    className: 'btn cal3-nav-btn',
    text: t(UI_LABELS.threeDayPrev, locale),
    attrs: {
      type: 'button',
    },
  });
  prevBtn.disabled = !model.canPrev;
  prevBtn.addEventListener('click', () => onShiftWindow(-3));

  const nextBtn = el('button', {
    id: 'cal3-next',
    className: 'btn cal3-nav-btn',
    text: t(UI_LABELS.threeDayNext, locale),
    attrs: {
      type: 'button',
    },
  });
  nextBtn.disabled = !model.canNext;
  nextBtn.addEventListener('click', () => onShiftWindow(3));

  const rangeHeading = el('h2', {
    id: 'cal3-range-heading',
    className: 'cal3-range-heading tabular-nums',
    text: t(model.rangeLabel, locale),
  });

  const quickActionNodes: HTMLElement[] = [];
  if (model.todayInCoreTrip) {
    const isAtToday = model.windowStartIndex === model.todayWindowStartIndex;
    const todayBtn = el('button', {
      id: 'cal3-today',
      className: 'chip cal3-quick-btn',
      text: t(UI_LABELS.threeDayToday, locale),
      attrs: {
        type: 'button',
        'aria-pressed': String(isAtToday),
      },
    });
    todayBtn.addEventListener('click', onJumpToday);
    quickActionNodes.push(todayBtn);
  }

  const extendedReturnDay = model.extendedReturnDays[0];
  if (extendedReturnDay) {
    const extBtn = el('button', {
      id: 'cal3-extended-return',
      className: 'chip cal3-quick-btn tabular-nums',
      text: t(UI_LABELS.threeDayExtendedReturn, locale),
      attrs: {
        type: 'button',
        'aria-label': `${t(UI_LABELS.threeDayExtendedReturn, locale)} · ${t(extendedReturnDay.dateLabel, locale)}`,
      },
    });
    extBtn.addEventListener('click', () => onOpenDay(extendedReturnDay.date));
    quickActionNodes.push(extBtn);
  }

  const navBar = el(
    'nav',
    {
      className: 'cal3-nav-bar',
      attrs: { 'aria-label': t(UI_LABELS.threeDayNavAria, locale) },
    },
    [
      el('div', { className: 'cal3-nav-primary' }, [prevBtn, rangeHeading, nextBtn]),
      quickActionNodes.length > 0
        ? el('div', { className: 'cal3-nav-actions' }, quickActionNodes)
        : null,
    ],
  );

  // 2. Column Headers (Gutter + 3 Day Headers)
  const headerRow = el('div', { className: 'cal3-header-row' }, [
    el('div', { className: 'cal3-corner-cell', attrs: { 'aria-hidden': 'true' } }),
    ...model.columns.map((col) => renderColumnHeader(col, locale, onOpenDay)),
  ]);

  // 3. All-Day / Overnight Strip (Axis + 3 Day Cells)
  const allDayRow = el('div', { className: 'cal3-allday-row' }, [
    el('div', {
      className: 'cal3-allday-axis',
      text: t(UI_LABELS.threeDayAllDayAxis, locale),
    }),
    ...model.columns.map((col) => renderAllDayCell(col, locale, onOpenItem)),
  ]);

  // 4. Hourly Time Grid (Left Time Gutter + 3 Day Columns)
  const timeGutter = el(
    'div',
    {
      className: 'cal3-time-gutter tabular-nums',
      attrs: { 'aria-hidden': 'true' },
    },
    model.hours.map((hour) =>
      el('div', { className: 'cal3-hour-tick' }, [
        el('span', {
          className: 'cal3-hour-label',
          text: formatThreeDayHourLabel(hour, locale),
        }),
      ]),
    ),
  );

  const gridBody = el('div', { className: 'cal3-grid-body' }, [
    timeGutter,
    ...model.columns.map((col) => renderTimeGridColumn(col, model, locale, onOpenItem)),
  ]);

  const calendarShell = el('div', { className: 'cal3-shell' }, [headerRow, allDayRow, gridBody]);

  return el(
    'section',
    {
      id: 'three-day-calendar',
      className: 'cal3-section',
      attrs: {
        role: 'region',
        'aria-label': t(UI_LABELS.threeDaySectionAria, locale),
        'data-window-start': String(model.windowStartIndex),
      },
    },
    [navBar, calendarShell],
  );
}
