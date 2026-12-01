import {
  type PwaConnectivityState,
  type PwaStatusStore,
  createPwaStatusStore,
} from '../pwa/index.ts';
import type {
  BookingVaultEnvelope,
  Locale,
  LocalizedText,
  Place,
  TravelerGroupId,
  TripDataset,
  VaultRecord,
} from '../types/index.ts';
import {
  type ItineraryViewMode,
  UI_LABELS,
  filterItineraryByGroup,
  normalizeItineraryViewMode,
  normalizeTravelerGroupId,
  safeStorageGetItem,
  safeStorageSetItem,
  t,
} from '../utils/index.ts';
import { createAlertsDrawerDialog } from './alerts-drawer.ts';
import { el } from './dom.ts';
import { renderBookingsTab } from './tab-bookings.ts';
import { type GuideFilterState, renderGuidesTab } from './tab-guides.ts';
import { renderItineraryTab } from './tab-itinerary.ts';
import { type PlaceDirectoryState, renderPlacesTab } from './tab-places.ts';
import { createVaultModalDialog } from './vault-modal.ts';
import type { VaultReadContext } from './vault-panel.ts';

export type { ItineraryViewMode } from '../utils/index.ts';

export type MainTabId = 'itinerary' | 'bookings' | 'guides' | 'places';

export type GuideRegionFilter = 'all' | 'las-vegas' | 'wynn' | 'zion-utah' | 'sonoma-ca';

export type GuideCategoryFilter = 'all' | 'dining' | 'activity' | 'winery' | 'show' | 'spa';

export type GuideTagFilter =
  | 'all'
  | 'open-on-holiday'
  | 'smoke-free'
  | 'stroller-friendly'
  | 'senior-friendly'
  | 'closures-only';

export type KoreanSubFilter = 'all' | 'smoke-free-soup' | 'smokeless-kbbq';

export interface MountAppOptions {
  readonly dataset: TripDataset;
  readonly places: readonly Place[];
  readonly vaultEnvelope: BookingVaultEnvelope;
  readonly initialLocale?: Locale;
  readonly initialItineraryView?: ItineraryViewMode;
  readonly pwaStatusStore?: PwaStatusStore;
}

export interface HolidayTripAppController {
  readonly getLocale: () => Locale;
  readonly getItineraryViewMode: () => ItineraryViewMode;
  readonly isVaultUnlocked: () => boolean;
  readonly lockVault: () => void;
  readonly getPwaState: () => PwaConnectivityState;
}

const LOCALE_STORAGE_KEY = 'holiday-trip-locale';
const GROUP_STORAGE_KEY = 'holiday-trip-group';

function readPersistedLocale(fallback?: Locale): Locale {
  if (fallback) {
    return fallback;
  }
  const saved = safeStorageGetItem(LOCALE_STORAGE_KEY);
  if (saved === 'en' || saved === 'zh-TW') {
    return saved;
  }
  return 'en';
}

function persistLocale(locale: Locale): void {
  safeStorageSetItem(LOCALE_STORAGE_KEY, locale);
}

function readPersistedGroup(dataset: TripDataset): TravelerGroupId {
  const saved = safeStorageGetItem(GROUP_STORAGE_KEY);
  const normalized = normalizeTravelerGroupId(saved);
  if (dataset.travelerGroups.some((g) => g.id === normalized)) {
    return normalized;
  }
  return 'all';
}

function persistGroup(groupId: TravelerGroupId): void {
  safeStorageSetItem(GROUP_STORAGE_KEY, groupId);
}

function scrollWindowTopSafe(): void {
  try {
    if (typeof window !== 'undefined' && typeof window.scrollTo === 'function') {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  } catch {
    // Ignore in non-scrolling test environments
  }
}

export function mountHolidayTripApp(
  root: HTMLElement,
  options: MountAppOptions,
): HolidayTripAppController {
  const { dataset, places, vaultEnvelope } = options;
  const pwaStore: PwaStatusStore = options.pwaStatusStore ?? createPwaStatusStore();
  const placesById: ReadonlyMap<string, Place> = new Map(places.map((p) => [p.id, p]));

  let locale: Locale = readPersistedLocale(options.initialLocale);
  let activeTab: MainTabId = 'itinerary';
  // Fresh mounts/reloads always open on the default 'week' (Calendar Summary) home view; in-memory state preserves active view across tabs
  let itineraryViewMode: ItineraryViewMode = normalizeItineraryViewMode(
    options.initialItineraryView,
  );
  let selectedGroupId: TravelerGroupId = readPersistedGroup(dataset);
  const initialFiltered = filterItineraryByGroup(dataset, selectedGroupId);
  let selectedDate: string =
    initialFiltered.dayPlans[0]?.date ?? dataset.dayPlans[0]?.date ?? '2026-12-19';

  const guideState: GuideFilterState = {
    search: '',
    regionFilter: 'all',
    categoryFilter: 'all',
    sectionId: 'all',
    koreanSub: 'all',
    tagFilter: 'all',
  };

  const placeState: PlaceDirectoryState = {
    search: '',
    region: 'all',
    categoryGroup: 'all',
  };

  // Decrypted BookingVault state lives EXCLUSIVELY in JS closure memory
  let unlockedRecords: Readonly<Record<string, VaultRecord>> | null = null;

  const openAlertsCount = dataset.actionAlerts.filter((a) => a.status === 'open').length;

  let openVaultModalFn: ((trigger?: HTMLElement | null) => void) | null = null;
  let openAlertsDrawerFn: ((trigger?: HTMLElement | null) => void) | null = null;

  const vaultCtx: VaultReadContext = {
    get isUnlocked(): boolean {
      return unlockedRecords !== null;
    },
    getRecord(vaultItemId: string): VaultRecord | undefined {
      return unlockedRecords ? unlockedRecords[vaultItemId] : undefined;
    },
    onRequestUnlock(trigger: HTMLElement): void {
      openVaultModalFn?.(trigger);
    },
  };

  function lockVault(): void {
    unlockedRecords = null;
    render();
  }

  function toggleLocale(): void {
    locale = locale === 'en' ? 'zh-TW' : 'en';
    persistLocale(locale);
    render();
  }

  function setGroup(groupId: TravelerGroupId): void {
    selectedGroupId = normalizeTravelerGroupId(groupId);
    persistGroup(selectedGroupId);
    const filtered = filterItineraryByGroup(dataset, selectedGroupId);
    if (!filtered.dayPlans.some((d) => d.date === selectedDate)) {
      selectedDate = filtered.dayPlans[0]?.date ?? '2026-12-19';
    }
    render();
  }

  function setDate(date: string): void {
    selectedDate = date;
    render();
  }

  function setItineraryViewMode(mode: ItineraryViewMode): void {
    const previous = itineraryViewMode;
    itineraryViewMode = mode;
    render();
    if (previous === 'day' && mode === 'week') {
      const openDayBtn = root.querySelector<HTMLButtonElement>(`#calendar-day-${selectedDate}`);
      openDayBtn?.focus({ preventScroll: true });
    }
  }

  function openDayFromCalendar(date: string): void {
    selectedDate = date;
    itineraryViewMode = 'day';
    render();
    scrollWindowTopSafe();
    const activeDayPill = root.querySelector<HTMLElement>(`#day-pill-${date}`);
    try {
      if (activeDayPill && typeof activeDayPill.scrollIntoView === 'function') {
        activeDayPill.scrollIntoView({ block: 'nearest', inline: 'center' });
      }
    } catch {
      // Ignore in non-scrolling test environments
    }
    scrollWindowTopSafe();
    const backBtn = root.querySelector<HTMLButtonElement>('#back-to-calendar');
    backBtn?.focus({ preventScroll: true });
  }

  function setTab(tab: MainTabId): void {
    activeTab = tab;
    render();
  }

  function render(): void {
    document.documentElement.lang = locale;
    root.dataset['placesReady'] = String(places.length);
    root.dataset['daysReady'] = String(dataset.dayPlans.length);
    root.dataset['locale'] = locale;
    root.dataset['itineraryView'] = itineraryViewMode;

    const filtered = filterItineraryByGroup(dataset, selectedGroupId);

    // Header Utility Bar
    const langBtn = el('button', {
      id: 'btn-lang-toggle',
      className: 'btn',
      text: t(UI_LABELS.languageSwitch, locale),
      attrs: {
        type: 'button',
        'aria-label': t(UI_LABELS.languageSwitchAria, locale),
      },
    });
    langBtn.addEventListener('click', toggleLocale);

    const alertsBtn = el(
      'button',
      {
        id: 'btn-open-alerts',
        className: 'btn btn-alert',
        attrs: {
          type: 'button',
          'aria-haspopup': 'dialog',
        },
      },
      [
        el('span', { text: `⚡ ${t(UI_LABELS.alertsShort, locale)}` }),
        el('span', { className: 'count-pill', text: String(openAlertsCount) }),
      ],
    );
    alertsBtn.addEventListener('click', () => openAlertsDrawerFn?.(alertsBtn));

    const vaultUnlocked = unlockedRecords !== null;
    const vaultBtn = el('button', {
      id: 'btn-vault-status',
      className: vaultUnlocked ? 'btn btn-vault-unlocked' : 'btn btn-primary',
      text: vaultUnlocked
        ? t(UI_LABELS.unlockedVaultShort, locale)
        : t(UI_LABELS.unlockVaultShort, locale),
      attrs: {
        type: 'button',
        'aria-haspopup': 'dialog',
      },
    });
    vaultBtn.addEventListener('click', () => openVaultModalFn?.(vaultBtn));

    const tabSpecs: readonly { id: MainTabId; label: LocalizedText }[] = [
      { id: 'itinerary', label: UI_LABELS.itineraryTab },
      { id: 'bookings', label: UI_LABELS.flightsAndLodgingTab },
      { id: 'guides', label: UI_LABELS.guidesTab },
      { id: 'places', label: UI_LABELS.placesTab },
    ];

    const navButtons = tabSpecs.map((spec) => {
      const btn = el('button', {
        id: `tab-btn-${spec.id}`,
        className: 'nav-tab',
        text: t(spec.label, locale),
        attrs: {
          type: 'button',
          role: 'tab',
          'aria-selected': String(activeTab === spec.id),
          'aria-controls': `panel-${spec.id}`,
        },
      });
      btn.addEventListener('click', () => setTab(spec.id));
      return btn;
    });

    const headerPwaSlot = el('span', { id: 'header-pwa-slot' });
    const footerPwaRow = el('div', {
      id: 'pwa-offline-status',
      className: 'footer-status-row',
      attrs: {
        role: 'status',
        'aria-live': 'polite',
      },
    });

    const syncPwaNodes = (): void => {
      const pwaState = pwaStore.getState();
      root.dataset['pwaState'] = pwaState;
      footerPwaRow.dataset['pwaState'] = pwaState;

      if (pwaState === 'offline-mode') {
        headerPwaSlot.replaceChildren(
          el('span', {
            id: 'header-pwa-badge',
            className: 'badge badge-warning',
            text: t(UI_LABELS.pwaOfflineMode, locale),
          }),
        );
        footerPwaRow.hidden = false;
        footerPwaRow.replaceChildren(
          el('span', {
            className: 'badge badge-warning',
            text: t(UI_LABELS.pwaOfflineMode, locale),
          }),
          el('span', { text: t(UI_LABELS.pwaOfflineModeDetail, locale) }),
        );
      } else if (pwaState === 'offline-ready') {
        headerPwaSlot.replaceChildren(
          el('span', {
            id: 'header-pwa-badge',
            className: 'badge badge-sage',
            text: `● ${t(UI_LABELS.pwaOfflineReady, locale)}`,
          }),
        );
        footerPwaRow.hidden = false;
        footerPwaRow.replaceChildren(
          el('span', {
            className: 'badge badge-sage',
            text: `● ${t(UI_LABELS.pwaOfflineReady, locale)}`,
          }),
          el('span', { text: t(UI_LABELS.pwaOfflineReadyDetail, locale) }),
        );
      } else {
        headerPwaSlot.replaceChildren();
        footerPwaRow.hidden = true;
        footerPwaRow.replaceChildren();
      }
    };
    syncPwaNodes();
    syncActivePwaDom = syncPwaNodes;

    const activeItineraryDay =
      activeTab === 'itinerary'
        ? (filtered.dayPlans.find((d) => d.date === selectedDate) ?? filtered.dayPlans[0])
        : undefined;
    const activeItineraryLeg = activeItineraryDay
      ? dataset.legs.find((l) => l.id === activeItineraryDay.legId)
      : undefined;

    const header = el('header', { className: 'site-header' }, [
      el('div', { className: 'header-inner' }, [
        el('div', { className: 'utility-bar' }, [
          el('div', { className: 'brand-block' }, [
            el('p', { className: 'brand-kicker', text: t(UI_LABELS.appKicker, locale) }),
            el('h1', { className: 'brand-title', text: t(UI_LABELS.appTitle, locale) }),
            activeItineraryLeg && activeItineraryDay
              ? el('p', {
                  id: 'header-active-leg',
                  className: 'header-leg-context tabular-nums',
                  text: `${t(activeItineraryLeg.title, locale)} · ${t(activeItineraryDay.shortChipLabel, locale)}`,
                })
              : null,
          ]),
          el('div', { className: 'utility-controls' }, [
            headerPwaSlot,
            langBtn,
            alertsBtn,
            vaultBtn,
          ]),
        ]),
        el(
          'nav',
          {
            className: 'primary-nav',
            attrs: {
              role: 'tablist',
              'aria-label': t(UI_LABELS.primaryNavAria, locale),
            },
          },
          navButtons,
        ),
      ]),
    ]);

    let activeViewNode: HTMLElement;
    if (activeTab === 'itinerary') {
      activeViewNode = renderItineraryTab({
        dataset,
        filtered,
        placesById,
        locale,
        viewMode: itineraryViewMode,
        selectedDate,
        vaultCtx,
        onSelectViewMode: setItineraryViewMode,
        onSelectGroup: setGroup,
        onSelectDate: setDate,
        onOpenDayFromCalendar: openDayFromCalendar,
      });
    } else if (activeTab === 'bookings') {
      activeViewNode = renderBookingsTab({
        dataset,
        filtered,
        placesById,
        locale,
        vaultCtx,
        onSelectGroup: setGroup,
      });
    } else if (activeTab === 'guides') {
      activeViewNode = renderGuidesTab({
        dataset,
        placesById,
        locale,
        state: guideState,
        vaultCtx,
        onStateChange: render,
      });
    } else {
      activeViewNode = renderPlacesTab({
        places,
        locale,
        state: placeState,
        vaultCtx,
        onStateChange: render,
      });
    }

    const main = el(
      'main',
      {
        id: 'main-view',
        className: 'main-content app-main',
        attrs: {
          role: 'tabpanel',
          'aria-labelledby': `tab-btn-${activeTab}`,
          'data-itinerary-view': activeTab === 'itinerary' ? itineraryViewMode : undefined,
        },
      },
      [activeViewNode],
    );

    const footer = el('footer', { className: 'site-footer' }, [
      el('div', { className: 'footer-inner' }, [
        footerPwaRow,
        el('p', { text: t(dataset.subtitle, locale) }),
        el('p', { className: 'tabular-nums', text: t(UI_LABELS.syncFooterNote, locale) }),
      ]),
    ]);

    const alertsBundle = createAlertsDrawerDialog({
      dataset,
      places,
      placesById,
      locale,
      vaultCtx,
    });
    openAlertsDrawerFn = alertsBundle.open;

    const vaultBundle = createVaultModalDialog({
      vaultEnvelope,
      locale,
      unlockedRecords,
      onUnlocked(records) {
        unlockedRecords = records;
        render();
      },
      onLock() {
        lockVault();
      },
    });
    openVaultModalFn = vaultBundle.open;

    const shell = el('div', { className: 'app-shell' }, [
      header,
      main,
      footer,
      alertsBundle.dialog,
      vaultBundle.dialog,
    ]);
    root.replaceChildren(shell);
  }

  let syncActivePwaDom: (() => void) | null = null;
  pwaStore.subscribe(() => {
    syncActivePwaDom?.();
  });

  render();

  return {
    getLocale: () => locale,
    getItineraryViewMode: () => itineraryViewMode,
    isVaultUnlocked: () => unlockedRecords !== null,
    lockVault,
    getPwaState: () => pwaStore.getState(),
  };
}

export { mountHolidayTripApp as mountEditorialApp };

