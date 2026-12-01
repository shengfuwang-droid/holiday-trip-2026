import type { Locale, LocalizedText } from '../types/index.ts';
import { UI_LABELS, t } from '../utils/index.ts';
import { el } from './dom.ts';
import type { UiMode } from './ui-mode.ts';

export type MainTabId = 'itinerary' | 'bookings' | 'guides' | 'places';

export type PrimaryNavPlacement = 'header' | 'bottom';

export interface PrimaryTabSpec {
  readonly id: MainTabId;
  readonly label: LocalizedText;
  readonly shortLabel: LocalizedText;
  readonly glyph: string;
}

export const PRIMARY_TAB_SPECS: readonly PrimaryTabSpec[] = [
  {
    id: 'itinerary',
    label: UI_LABELS.itineraryTab,
    shortLabel: UI_LABELS.itineraryTabShort,
    glyph: '🗓️',
  },
  {
    id: 'bookings',
    label: UI_LABELS.flightsAndLodgingTab,
    shortLabel: UI_LABELS.flightsAndLodgingTabShort,
    glyph: '✈️',
  },
  {
    id: 'guides',
    label: UI_LABELS.guidesTab,
    shortLabel: UI_LABELS.guidesTabShort,
    glyph: '🧭',
  },
  {
    id: 'places',
    label: UI_LABELS.placesTab,
    shortLabel: UI_LABELS.placesTabShort,
    glyph: '📍',
  },
];

interface PrimaryNavModeConfig {
  readonly placement: PrimaryNavPlacement;
  readonly navClassName: string;
  readonly renderTabButton: (
    spec: PrimaryTabSpec,
    locale: Locale,
    isSelected: boolean,
  ) => HTMLButtonElement;
}

const PRIMARY_NAV_MODE_CONFIG: Readonly<Record<UiMode, PrimaryNavModeConfig>> = {
  full: {
    placement: 'header',
    navClassName: 'primary-nav',
    renderTabButton(spec, locale, isSelected) {
      return el('button', {
        id: `tab-btn-${spec.id}`,
        className: 'nav-tab',
        text: t(spec.label, locale),
        attrs: {
          type: 'button',
          role: 'tab',
          'aria-selected': String(isSelected),
          'aria-controls': `panel-${spec.id}`,
        },
      });
    },
  },
  phone: {
    placement: 'bottom',
    navClassName: 'bottom-tab-bar',
    renderTabButton(spec, locale, isSelected) {
      return el(
        'button',
        {
          id: `tab-btn-${spec.id}`,
          className: 'bottom-tab',
          attrs: {
            type: 'button',
            role: 'tab',
            'aria-selected': String(isSelected),
            'aria-controls': `panel-${spec.id}`,
            title: t(spec.label, locale),
          },
        },
        [
          el('span', {
            className: 'bottom-tab-glyph',
            text: spec.glyph,
            attrs: { 'aria-hidden': 'true' },
          }),
          el('span', { className: 'bottom-tab-label', text: t(spec.shortLabel, locale) }),
        ],
      );
    },
  },
};

export interface PrimaryNavProps {
  readonly uiMode: UiMode;
  readonly locale: Locale;
  readonly activeTab: MainTabId;
  readonly onSelectTab: (tab: MainTabId) => void;
}

/**
 * Renders the single 4-tab `role="tablist"` for the current mode: `nav.primary-nav` (top header)
 * in Full view, `nav.bottom-tab-bar` (fixed, thumb-reachable) in Phone view. Callers place the
 * returned node by `placement`; tabs are never duplicated across both locations.
 */
export function renderPrimaryNav(props: PrimaryNavProps): {
  readonly placement: PrimaryNavPlacement;
  readonly nav: HTMLElement;
} {
  const { uiMode, locale, activeTab, onSelectTab } = props;
  const modeConfig = PRIMARY_NAV_MODE_CONFIG[uiMode];

  const buttons = PRIMARY_TAB_SPECS.map((spec) => {
    const btn = modeConfig.renderTabButton(spec, locale, activeTab === spec.id);
    btn.addEventListener('click', () => onSelectTab(spec.id));
    return btn;
  });

  const nav = el(
    'nav',
    {
      className: modeConfig.navClassName,
      attrs: {
        role: 'tablist',
        'aria-label': t(UI_LABELS.primaryNavAria, locale),
      },
    },
    buttons,
  );

  return { placement: modeConfig.placement, nav };
}
