import {
  type PwaConnectivityState,
  type PwaStatusStore,
  createPwaStatusStore,
} from '../pwa/index.ts';
import type {
  BookingVaultEnvelope,
  Locale,
  Place,
  TripDataset,
  VaultRecord,
} from '../types/index.ts';
import {
  type ItineraryViewMode,
  UI_LABELS,
  filterItineraryByGroup,
  normalizeItineraryViewMode,
  partitionCoreAndExtendedDays,
  resolveInitialThreeDayStart,
  safeStorageGetItem,
  safeStorageSetItem,
  shiftThreeDayWindow,
  t,
} from '../utils/index.ts';
import { createAlertsDrawerDialog } from './alerts-drawer.ts';
import { el } from './dom.ts';
import { type HeaderMenuHandle, createHeaderMenu } from './header-menu.ts';
import { type MainTabId, renderPrimaryNav } from './primary-nav.ts';
import { renderBookingsTab } from './tab-bookings.ts';
import { type GuideFilterState, renderGuidesTab } from './tab-guides.ts';
import { renderItineraryTab } from './tab-itinerary.ts';
import { type PlaceDirectoryState, renderPlacesTab } from './tab-places.ts';
import {
  type UiMode,
  getNextUiMode,
  normalizeUiMode,
  persistUiMode,
  readPersistedUiMode,
  renderUiModeToggle,
} from './ui-mode.ts';
import { createVaultModalDialog } from './vault-modal.ts';
import type { VaultReadContext } from './vault-panel.ts';
import {
  ZION_TRAIL_MAP_DATA,
} from '../data/index.ts';
import {
  type ZionTrailMapState,
  createInitialZionTrailMapState,
} from './zion-trail-map.ts';

export type { ItineraryViewMode } from '../utils/index.ts';

export type { MainTabId } from './primary-nav.ts';
export type { UiMode } from './ui-mode.ts';

export type GuidesSubView = 'directory' | 'zion-map';

export type GuideRegionFilter = 'all' | 'las-vegas' | 'wynn' | 'zion-utah' | 'sonoma-ca';

export type GuideCategoryFilter = 'all' | 'dining' | 'activity' | 'winery' | 'show' | 'spa';

export type GuideTagFilter =
  | 'all'
  | 'open-on-holiday'
  | 'smoke-free'
  | 'closures-only';

export type KoreanSubFilter = 'all' | 'smoke-free-soup' | 'smokeless-kbbq';

export interface MountAppOptions {
  readonly dataset: TripDataset;
  readonly places: readonly Place[];
  readonly vaultEnvelope: BookingVaultEnvelope;
  readonly initialLocale?: Locale;
  readonly initialItineraryView?: ItineraryViewMode;
  /** Explicit UI mode (e.g. `'full'` for the static pre-render); omitted → per-device stored choice, else `'full'`. */
  readonly initialUiMode?: UiMode;
  /** Optional Pacific date (`YYYY-MM-DD`) to anchor the default 3-Day Calendar window and Today highlight. */
  readonly initialTodayDate?: string;
  /** Optional Pacific minutes from midnight (`0..1439`) to render the Today current-time indicator hairline. */
  readonly initialNowMinutes?: number;
  readonly pwaStatusStore?: PwaStatusStore;
}

export interface HolidayTripAppController {
  readonly getLocale: () => Locale;
  readonly getItineraryViewMode: () => ItineraryViewMode;
  readonly getGuidesSubView: () => GuidesSubView;
  readonly getUiMode: () => UiMode;
  readonly openZionTrailMap: (options?: { readonly trailId?: string }) => void;
  readonly isVaultUnlocked: () => boolean;
  readonly lockVault: () => void;
  readonly getPwaState: () => PwaConnectivityState;
  readonly destroy: () => void;
}

const LOCALE_STORAGE_KEY = 'holiday-trip-locale';
const activeRootCleanups = new WeakMap<HTMLElement, () => void>();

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

function prefersReducedMotion(): boolean {
  try {
    return (
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    );
  } catch {
    return false;
  }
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
  activeRootCleanups.get(root)?.();

  const { dataset, places, vaultEnvelope } = options;
  const pwaStore: PwaStatusStore = options.pwaStatusStore ?? createPwaStatusStore();
  const placesById: ReadonlyMap<string, Place> = new Map(places.map((p) => [p.id, p]));
  const allItinerary = filterItineraryByGroup(dataset, 'all');
  const { coreDays } = partitionCoreAndExtendedDays(allItinerary.dayPlans);

  const todayIso = options.initialTodayDate;
  const nowMinutes = options.initialNowMinutes;

  let locale: Locale = readPersistedLocale(options.initialLocale);
  let activeTab: MainTabId = 'itinerary';
  // Manual-only UI mode: never auto-switched by viewport width; stored per device, default 'full'
  let uiMode: UiMode =
    options.initialUiMode !== undefined
      ? normalizeUiMode(options.initialUiMode)
      : readPersistedUiMode();
  // Fresh mounts/reloads open on the default '3day' (3-Day Calendar) home view; in-memory state preserves active view across tabs
  let itineraryViewMode: ItineraryViewMode = normalizeItineraryViewMode(
    options.initialItineraryView,
  );
  let lastCalendarMode: '3day' | 'week' = itineraryViewMode === 'week' ? 'week' : '3day';
  let threeDayStartIndex: number = resolveInitialThreeDayStart(coreDays, todayIso);
  let selectedDate: string =
    todayIso && coreDays.some((d) => d.date === todayIso)
      ? todayIso
      : (coreDays[threeDayStartIndex]?.date ?? allItinerary.dayPlans[0]?.date ?? '2026-12-19');

  let headerMenuOpen = false;
  let activeHeaderMenu: HeaderMenuHandle | null = null;

  let guidesSubView: GuidesSubView = 'directory';
  let zionMapReturnTab: MainTabId | null = null;
  const zionMapState: ZionTrailMapState = createInitialZionTrailMapState();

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

  function closeHeaderMenu(): void {
    headerMenuOpen = false;
    activeHeaderMenu?.close();
  }

  function openDialogFromHeaderMenu(
    openDialog: ((trigger?: HTMLElement | null) => void) | null,
  ): void {
    const returnFocusTarget = activeHeaderMenu?.trigger ?? null;
    closeHeaderMenu();
    openDialog?.(returnFocusTarget);
  }

  const vaultCtx: VaultReadContext = {
    get isUnlocked(): boolean {
      return unlockedRecords !== null;
    },
    getRecord(vaultItemId: string): VaultRecord | undefined {
      return unlockedRecords ? unlockedRecords[vaultItemId] : undefined;
    },
    onRequestUnlock(trigger: HTMLElement): void {
      closeHeaderMenu();
      openVaultModalFn?.(trigger);
    },
  };

  function lockVault(): void {
    closeHeaderMenu();
    unlockedRecords = null;
    render();
  }

  function toggleLocale(): void {
    closeHeaderMenu();
    locale = locale === 'en' ? 'zh-TW' : 'en';
    persistLocale(locale);
    render();
    activeHeaderMenu?.trigger.focus({ preventScroll: true });
  }

  function toggleUiMode(): void {
    closeHeaderMenu();
    uiMode = getNextUiMode(uiMode);
    persistUiMode(uiMode);
    render();
    activeHeaderMenu?.trigger.focus({ preventScroll: true });
  }

  function setDate(date: string): void {
    selectedDate = date;
    render();
  }

  function shiftThreeDay(delta: number): void {
    const next = shiftThreeDayWindow(threeDayStartIndex, delta, coreDays.length);
    threeDayStartIndex = next.startIndex;
    const windowFirst = coreDays[threeDayStartIndex];
    if (windowFirst) {
      selectedDate = windowFirst.date;
    }
    render();
  }

  function jumpThreeDayToday(): void {
    threeDayStartIndex = resolveInitialThreeDayStart(coreDays, todayIso);
    const windowFirst = coreDays[threeDayStartIndex];
    if (todayIso && coreDays.some((d) => d.date === todayIso)) {
      selectedDate = todayIso;
    } else if (windowFirst) {
      selectedDate = windowFirst.date;
    }
    render();
  }

  function setItineraryViewMode(mode: ItineraryViewMode): void {
    const previous = itineraryViewMode;
    const returningFromExtended =
      mode === '3day' && !coreDays.some((day) => day.date === selectedDate);

    if (mode === '3day') {
      const selectedCoreIdx = coreDays.findIndex((day) => day.date === selectedDate);
      if (selectedCoreIdx >= 0) {
        if (
          selectedCoreIdx < threeDayStartIndex ||
          selectedCoreIdx > threeDayStartIndex + 2
        ) {
          threeDayStartIndex = resolveInitialThreeDayStart(coreDays, selectedDate);
        }
      } else {
        const windowFirst = coreDays[threeDayStartIndex];
        if (windowFirst) {
          selectedDate = windowFirst.date;
        }
      }
    }

    itineraryViewMode = mode;
    if (mode === '3day' || mode === 'week') {
      lastCalendarMode = mode;
    }
    render();
    if (previous === 'day' && mode === 'week') {
      const openDayBtn = root.ownerDocument.getElementById(`calendar-day-${selectedDate}`);
      if (openDayBtn && root.contains(openDayBtn)) {
        openDayBtn.focus({ preventScroll: true });
      }
    } else if (previous === 'day' && mode === '3day') {
      const focusTargetId = returningFromExtended
        ? 'cal3-extended-return'
        : `cal3-day-${selectedDate}`;
      const focusTarget = root.ownerDocument.getElementById(focusTargetId);
      if (focusTarget && root.contains(focusTarget)) {
        focusTarget.focus({ preventScroll: true });
      }
    }
  }

  function openDayFromCalendar(date: string, focusItemId?: string): void {
    if (itineraryViewMode === '3day' || itineraryViewMode === 'week') {
      lastCalendarMode = itineraryViewMode;
    }
    selectedDate = date;
    itineraryViewMode = 'day';
    render();

    if (focusItemId) {
      const targetCard = root.ownerDocument.getElementById(`item-${focusItemId}`);
      if (targetCard && root.contains(targetCard)) {
        try {
          if (typeof targetCard.scrollIntoView === 'function') {
            targetCard.scrollIntoView({
              behavior: prefersReducedMotion() ? 'auto' : 'smooth',
              block: 'center',
            });
          }
        } catch {
          // Ignore in non-scrolling test environments
        }
        targetCard.focus({ preventScroll: true });
        return;
      }
    }

    scrollWindowTopSafe();
    const activeDayPill = root.ownerDocument.getElementById(`day-pill-${date}`);
    try {
      if (activeDayPill && root.contains(activeDayPill) && typeof activeDayPill.scrollIntoView === 'function') {
        activeDayPill.scrollIntoView({ block: 'nearest', inline: 'center' });
      }
    } catch {
      // Ignore in non-scrolling test environments
    }
    scrollWindowTopSafe();
    const backBtn = root.ownerDocument.getElementById('back-to-calendar');
    if (backBtn && root.contains(backBtn)) {
      backBtn.focus({ preventScroll: true });
    }
  }

  function setTab(tab: MainTabId): void {
    closeHeaderMenu();
    activeTab = tab;
    if (tab !== 'guides') {
      zionMapReturnTab = null;
    }
    render();
  }

  function setGuidesSubView(nextSubView: GuidesSubView): void {
    closeHeaderMenu();
    guidesSubView = nextSubView;
    if (nextSubView === 'directory') {
      zionMapReturnTab = null;
    }
    render();
    scrollWindowTopSafe();
  }

  function openZionTrailMap(opts?: {
    readonly trailId?: string;
    readonly fromTab?: MainTabId;
    readonly alwaysShowBack?: boolean;
  }): void {
    closeHeaderMenu();
    const originTab = opts?.fromTab ?? activeTab;
    if (originTab !== 'guides' || opts?.alwaysShowBack) {
      zionMapReturnTab = originTab;
    } else {
      zionMapReturnTab = null;
    }
    if (opts?.trailId) {
      const matched = ZION_TRAIL_MAP_DATA.trails.find((tr) => tr.id === opts.trailId);
      if (matched) {
        zionMapState.selectedKind = 'trail';
        zionMapState.selectedTrailId = matched.id;
        zionMapState.activeZone = matched.defaultZone;
        zionMapState.zoomIndex = 0;
        zionMapState.panCenterX = null;
        zionMapState.panCenterY = null;
        if (matched.status === 'closed') {
          zionMapState.showClosed = true;
        }
      }
    }
    activeTab = 'guides';
    guidesSubView = 'zion-map';
    render();
    scrollWindowTopSafe();
  }

  function handleBackFromZionMap(): void {
    const returnTo = zionMapReturnTab;
    zionMapReturnTab = null;
    guidesSubView = 'directory';
    if (returnTo && returnTo !== 'guides') {
      activeTab = returnTo;
    }
    render();
    scrollWindowTopSafe();
  }

  function render(): void {
    activeHeaderMenu?.destroy();
    activeHeaderMenu = null;

    document.documentElement.lang = locale;
    root.dataset['placesReady'] = String(places.length);
    root.dataset['daysReady'] = String(dataset.dayPlans.length);
    root.dataset['locale'] = locale;
    root.dataset['itineraryView'] = itineraryViewMode;
    root.dataset['guidesSubView'] = guidesSubView;
    root.dataset['uiMode'] = uiMode;

    // Header Dropdown Utility Items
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

    const uiModeToggle = renderUiModeToggle({ uiMode, locale, onToggle: toggleUiMode });

    const menuZionMapBtn = el('button', {
      id: 'btn-menu-zion-map',
      className: 'btn btn-sage',
      text: t(UI_LABELS.zionMapOpenCompact, locale),
      attrs: {
        type: 'button',
      },
    });
    menuZionMapBtn.addEventListener('click', () =>
      openZionTrailMap({ fromTab: activeTab, alwaysShowBack: true }),
    );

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
    alertsBtn.addEventListener('click', () => openDialogFromHeaderMenu(openAlertsDrawerFn));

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
    vaultBtn.addEventListener('click', () => openDialogFromHeaderMenu(openVaultModalFn));

    // Exactly one 4-tab tablist per mode: top header (Full view) or fixed bottom bar (Phone view)
    const primaryNav = renderPrimaryNav({ uiMode, locale, activeTab, onSelectTab: setTab });

    const headerPwaSlot = el('div', {
      id: 'header-pwa-slot',
      className: 'header-menu-pwa-slot',
    });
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
        headerPwaSlot.hidden = false;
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
        headerPwaSlot.hidden = false;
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
        headerPwaSlot.hidden = true;
        headerPwaSlot.replaceChildren();
        footerPwaRow.hidden = true;
        footerPwaRow.replaceChildren();
      }
    };
    syncPwaNodes();
    syncActivePwaDom = syncPwaNodes;

    const headerMenu = createHeaderMenu({
      locale,
      alertCount: openAlertsCount,
      isOpen: headerMenuOpen,
      items: [langBtn, uiModeToggle, menuZionMapBtn, alertsBtn, vaultBtn, headerPwaSlot],
      onOpenChange(nextOpen) {
        headerMenuOpen = nextOpen;
      },
    });
    activeHeaderMenu = headerMenu;

    const activeItineraryDay =
      activeTab === 'itinerary'
        ? (allItinerary.dayPlans.find((d) => d.date === selectedDate) ?? allItinerary.dayPlans[0])
        : undefined;
    const activeItineraryLeg = activeItineraryDay
      ? dataset.legs.find((l) => l.id === activeItineraryDay.legId)
      : undefined;

    const header = el('header', { className: 'site-header' }, [
      el('div', { className: 'header-inner' }, [
        el('div', { className: 'site-header-top' }, [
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
          headerMenu.element,
        ]),
        primaryNav.placement === 'header' ? primaryNav.nav : null,
      ]),
    ]);

    let activeViewNode: HTMLElement;
    if (activeTab === 'itinerary') {
      activeViewNode = renderItineraryTab({
        dataset,
        filtered: allItinerary,
        placesById,
        locale,
        viewMode: itineraryViewMode,
        lastCalendarMode,
        threeDayStartIndex,
        todayIso,
        nowMinutes,
        selectedDate,
        vaultCtx,
        onSelectViewMode: setItineraryViewMode,
        onSelectDate: setDate,
        onShiftThreeDayWindow: shiftThreeDay,
        onJumpThreeDayToday: jumpThreeDayToday,
        onOpenDayFromCalendar: openDayFromCalendar,
        onOpenZionMap: (opts) =>
          openZionTrailMap({ trailId: opts?.trailId, fromTab: 'itinerary' }),
      });
    } else if (activeTab === 'bookings') {
      activeViewNode = renderBookingsTab({
        dataset,
        filtered: allItinerary,
        placesById,
        locale,
        vaultCtx,
        onOpenZionMap: () =>
          openZionTrailMap({ trailId: 'riverside-walk', fromTab: 'bookings' }),
      });
    } else if (activeTab === 'guides') {
      activeViewNode = renderGuidesTab({
        dataset,
        placesById,
        locale,
        state: guideState,
        subView: guidesSubView,
        zionMapState,
        showZionMapBackButton: zionMapReturnTab !== null,
        vaultCtx,
        onSelectSubView: setGuidesSubView,
        onBackFromZionMap: handleBackFromZionMap,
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
          'data-zion-map':
            activeTab === 'guides' && guidesSubView === 'zion-map' ? 'true' : undefined,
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

    const shell = el('div', { className: 'app-shell', attrs: { 'data-ui-mode': uiMode } }, [
      header,
      main,
      footer,
      primaryNav.placement === 'bottom' ? primaryNav.nav : null,
      alertsBundle.dialog,
      vaultBundle.dialog,
    ]);
    root.replaceChildren(shell);
  }

  let syncActivePwaDom: (() => void) | null = null;
  const unsubscribePwa = pwaStore.subscribe(() => {
    syncActivePwaDom?.();
  });

  let destroyed = false;
  function destroy(): void {
    if (destroyed) {
      return;
    }
    destroyed = true;
    headerMenuOpen = false;
    activeHeaderMenu?.destroy();
    activeHeaderMenu = null;
    syncActivePwaDom = null;
    unsubscribePwa();
    if (activeRootCleanups.get(root) === destroy) {
      activeRootCleanups.delete(root);
    }
  }
  activeRootCleanups.set(root, destroy);

  render();

  return {
    getLocale: () => locale,
    getItineraryViewMode: () => itineraryViewMode,
    getGuidesSubView: () => guidesSubView,
    getUiMode: () => uiMode,
    openZionTrailMap: (opts) => openZionTrailMap({ trailId: opts?.trailId }),
    isVaultUnlocked: () => unlockedRecords !== null,
    lockVault,
    getPwaState: () => pwaStore.getState(),
    destroy,
  };
}

export { mountHolidayTripApp as mountEditorialApp };

