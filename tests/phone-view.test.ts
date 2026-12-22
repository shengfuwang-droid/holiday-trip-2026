// @vitest-environment happy-dom
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { encryptedVaultEnvelope, places, tripDataset } from '../src/data/index.ts';
import type { BookingVaultPayload } from '../src/types/index.ts';
import { type HolidayTripAppController, mountHolidayTripApp } from '../src/ui/index.ts';
import { UI_MODE_STORAGE_KEY, normalizeUiMode } from '../src/ui/ui-mode.ts';
import { clearMemoryStorageFallback } from '../src/utils/index.ts';
import { encryptVault } from '../src/vault/index.ts';

const EN_FULL_TAB_LABELS = ['Itinerary', 'Bookings & Transit', 'Dining & Sights', 'All 134 Places'];

describe('Phone view UI mode (ticket 06)', () => {
  let root: HTMLElement;

  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
    clearMemoryStorageFallback();
    document.documentElement.lang = 'en';
    document.body.innerHTML = '<div id="app"></div>';
    const el = document.getElementById('app');
    if (!el) {
      throw new Error('Missing #app test root');
    }
    root = el;
  });

  function mount(
    extra: Partial<Parameters<typeof mountHolidayTripApp>[1]> = {},
  ): HolidayTripAppController {
    return mountHolidayTripApp(root, {
      dataset: tripDataset,
      places,
      vaultEnvelope: encryptedVaultEnvelope,
      ...extra,
    });
  }

  function shell(): HTMLElement | null {
    return root.querySelector<HTMLElement>('.app-shell');
  }

  function menuTrigger(): HTMLButtonElement {
    const btn = root.querySelector<HTMLButtonElement>('#btn-header-menu');
    if (!btn) {
      throw new Error('Missing #btn-header-menu');
    }
    return btn;
  }

  function menuPanel(): HTMLElement {
    const panel = root.querySelector<HTMLElement>('#header-menu-panel');
    if (!panel) {
      throw new Error('Missing #header-menu-panel');
    }
    return panel;
  }

  function openHeaderMenu(): void {
    const trigger = menuTrigger();
    if (trigger.getAttribute('aria-expanded') !== 'true') {
      trigger.click();
    }
  }

  function toggle(): HTMLButtonElement {
    const btn = root.querySelector<HTMLButtonElement>('#ui-mode-toggle');
    if (!btn) {
      throw new Error('Missing #ui-mode-toggle');
    }
    return btn;
  }

  function expectSafeLinks(): void {
    const anchors = Array.from(root.querySelectorAll<HTMLAnchorElement>('a'));
    expect(anchors.length).toBeGreaterThan(0);
    for (const a of anchors) {
      expect(a.getAttribute('target')).toBe('_blank');
      expect(a.getAttribute('rel')).toBe('noopener noreferrer');
    }
  }

  function expectNoCardOverNesting(): void {
    expect(root.querySelectorAll('.editorial-card .editorial-card').length).toBe(0);
    expect(root.querySelectorAll('.sub-panel .sub-panel').length).toBe(0);
  }

  it('normalizeUiMode accepts only the exact string "phone"; everything else falls back to "full"', () => {
    expect(normalizeUiMode('phone')).toBe('phone');
    expect(normalizeUiMode('full')).toBe('full');
    for (const bad of [null, undefined, '', 'PHONE', ' phone', 'mobile', 'auto', 1, true, {}]) {
      expect(normalizeUiMode(bad)).toBe('full');
    }
  });

  it('defaults to Full view with Wang Family Trip 2026 title, top tabs, collapsed header menu, and no bottom bar', () => {
    const app = mount();

    expect(app.getUiMode()).toBe('full');
    expect(root.dataset['uiMode']).toBe('full');
    expect(shell()?.getAttribute('data-ui-mode')).toBe('full');
    expect(root.querySelector('h1.brand-title')?.textContent).toBe('Wang Family Trip 2026');

    const trigger = menuTrigger();
    expect(trigger.getAttribute('type')).toBe('button');
    expect(trigger.classList.contains('btn')).toBe(true);
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
    expect(trigger.getAttribute('aria-controls')).toBe('header-menu-panel');
    expect(trigger.hasAttribute('aria-haspopup')).toBe(false);
    expect(trigger.textContent).toContain('Menu');
    expect(trigger.textContent).toContain('4');
    expect(menuPanel().hidden).toBe(true);

    openHeaderMenu();
    expect(trigger.getAttribute('aria-expanded')).toBe('true');
    expect(menuPanel().hidden).toBe(false);

    const btn = toggle();
    expect(btn.hasAttribute('aria-pressed')).toBe(false);
    expect(btn.getAttribute('type')).toBe('button');
    expect(btn.classList.contains('btn')).toBe(true); // .btn => min 48px x 48px
    expect(btn.textContent).toContain('Phone view');
    expect(btn.getAttribute('aria-label')).toBe('Switch to Phone view');
    expect(btn.getAttribute('aria-label')).toContain('Phone view');
    expect(btn.closest('#header-menu-panel')).toBe(menuPanel());
    expect(btn.closest('.site-header')).not.toBeNull();

    expect(root.querySelector('.bottom-tab-bar')).toBeNull();
    const topNav = root.querySelector('.site-header nav.primary-nav[role="tablist"]');
    expect(topNav).not.toBeNull();
    const tabs = Array.from(root.querySelectorAll('[role="tab"]'));
    expect(tabs.length).toBe(4);
    expect(tabs.every((tab) => topNav?.contains(tab))).toBe(true);
    expect(tabs.map((tab) => tab.textContent?.trim())).toEqual(EN_FULL_TAB_LABELS);

    // No automatic switching and no write until the user taps
    expect(localStorage.getItem(UI_MODE_STORAGE_KEY)).toBeNull();
  });

  it('toggles to Phone view via header menu: closes menu, focuses #btn-header-menu, renders fixed bottom bar with 4 tabs persisted per device', () => {
    const app = mount();
    openHeaderMenu();
    toggle().click();

    expect(app.getUiMode()).toBe('phone');
    expect(localStorage.getItem(UI_MODE_STORAGE_KEY)).toBe('phone');
    expect(shell()?.getAttribute('data-ui-mode')).toBe('phone');
    expect(root.dataset['uiMode']).toBe('phone');
    expect(root.querySelector('h1.brand-title')?.textContent).toBe('Wang Family Trip 2026');

    // Menu auto-closes on mode switch and returns focus cleanly to #btn-header-menu
    expect(menuTrigger().getAttribute('aria-expanded')).toBe('false');
    expect(menuPanel().hidden).toBe(true);
    expect(document.activeElement).toBe(menuTrigger());

    const btn = toggle();
    expect(btn.hasAttribute('aria-pressed')).toBe(false);
    expect(btn.textContent).toContain('Full view');
    expect(btn.getAttribute('aria-label')).toBe('Switch to Full view');
    expect(btn.getAttribute('aria-label')).toContain('Full view');

    // Tabs live only in the bottom bar (never duplicated)
    expect(root.querySelector('.site-header [role="tab"]')).toBeNull();
    expect(root.querySelector('nav.primary-nav')).toBeNull();
    const bar = root.querySelector('nav.bottom-tab-bar[role="tablist"]');
    expect(bar).not.toBeNull();
    expect(bar?.getAttribute('aria-label')).toBe('Primary companion views');
    const tabs = Array.from(root.querySelectorAll<HTMLButtonElement>('[role="tab"]'));
    expect(tabs.length).toBe(4);
    expect(tabs.every((tab) => bar?.contains(tab))).toBe(true);
    expect(tabs.map((tab) => tab.querySelector('.bottom-tab-label')?.textContent)).toEqual([
      'Plan',
      'Booking',
      'Explore',
      'Places',
    ]);
    expect(tabs.map((tab) => tab.getAttribute('title'))).toEqual(EN_FULL_TAB_LABELS);
    for (const tab of tabs) {
      expect(tab.querySelector('.bottom-tab-glyph')?.getAttribute('aria-hidden')).toBe('true');
    }
    expect(tabs.map((tab) => tab.id)).toEqual([
      'tab-btn-itinerary',
      'tab-btn-bookings',
      'tab-btn-guides',
      'tab-btn-places',
    ]);

    // Bottom-bar tabs switch the #main-view panel exactly like the top tabs
    for (const id of ['bookings', 'guides', 'places', 'itinerary'] as const) {
      root.querySelector<HTMLButtonElement>(`#tab-btn-${id}`)?.click();
      expect(root.querySelector(`#tab-btn-${id}`)?.getAttribute('aria-selected')).toBe('true');
      expect(root.querySelectorAll('[role="tab"][aria-selected="true"]').length).toBe(1);
      expect(root.querySelector('#main-view')?.getAttribute('aria-labelledby')).toBe(
        `tab-btn-${id}`,
      );
      expect(root.querySelector(`#main-view #panel-${id}`)).not.toBeNull();
      expect(root.querySelectorAll('[role="tab"]').length).toBe(4);
      expect(root.querySelector('.bottom-tab-bar')).not.toBeNull();
      expectSafeLinks();
      expectNoCardOverNesting();
    }
  });

  it('restores a stored "phone" choice on mount and falls back to Full view for invalid stored values', () => {
    localStorage.setItem(UI_MODE_STORAGE_KEY, 'phone');
    const phoneApp = mount();
    expect(phoneApp.getUiMode()).toBe('phone');
    expect(root.querySelector('.bottom-tab-bar')).not.toBeNull();
    expect(toggle().hasAttribute('aria-pressed')).toBe(false);
    expect(toggle().textContent).toContain('Full view');

    for (const invalid of ['mobile', 'PHONE', '', 'auto']) {
      localStorage.setItem(UI_MODE_STORAGE_KEY, invalid);
      const app = mount();
      expect(app.getUiMode()).toBe('full');
      expect(root.querySelector('.bottom-tab-bar')).toBeNull();
      expect(root.querySelector('.site-header nav.primary-nav')).not.toBeNull();
    }
  });

  it('keeps the pre-rendered preview in Full view (explicit initialUiMode) while hydration honors stored "phone"', () => {
    localStorage.setItem(UI_MODE_STORAGE_KEY, 'phone');

    // build-preview.ts pre-renders with initialUiMode: 'full'
    const prerender = mount({ initialLocale: 'en', initialUiMode: 'full' });
    expect(prerender.getUiMode()).toBe('full');
    expect(root.querySelector('.bottom-tab-bar')).toBeNull();
    expect(localStorage.getItem(UI_MODE_STORAGE_KEY)).toBe('phone');

    // main.ts hydration (no initialUiMode) replaces the static DOM with the stored choice
    const hydrated = mount();
    expect(hydrated.getUiMode()).toBe('phone');
    expect(root.querySelectorAll('.app-shell').length).toBe(1);
    expect(root.querySelectorAll('[role="tab"]').length).toBe(4);
    expect(root.querySelector('.bottom-tab-bar')).not.toBeNull();

    const previewSource = readFileSync(join(process.cwd(), 'scripts/build-preview.ts'), 'utf8');
    expect(previewSource).toContain("initialUiMode: 'full'");
  });

  it('toggling back to Full view restores the top tabs, removes the bottom bar, and keeps the active tab', () => {
    const app = mount();
    openHeaderMenu();
    toggle().click();
    root.querySelector<HTMLButtonElement>('#tab-btn-guides')?.click();

    openHeaderMenu();
    toggle().click();
    expect(app.getUiMode()).toBe('full');
    expect(localStorage.getItem(UI_MODE_STORAGE_KEY)).toBe('full');
    expect(menuTrigger().getAttribute('aria-expanded')).toBe('false');
    expect(menuPanel().hidden).toBe(true);
    expect(document.activeElement).toBe(menuTrigger());
    expect(toggle().hasAttribute('aria-pressed')).toBe(false);
    expect(toggle().textContent).toContain('Phone view');
    expect(root.querySelector('.bottom-tab-bar')).toBeNull();
    const tabs = Array.from(root.querySelectorAll('[role="tab"]'));
    expect(tabs.length).toBe(4);
    expect(tabs.every((tab) => tab.closest('.site-header nav.primary-nav'))).toBe(true);
    expect(tabs.map((tab) => tab.textContent?.trim())).toEqual(EN_FULL_TAB_LABELS);
    expect(root.querySelector('#tab-btn-guides')?.getAttribute('aria-selected')).toBe('true');
    expect(root.querySelector('#main-view #panel-guides')).not.toBeNull();
  });

  it('renders Taiwan Mandarin (zh-TW) menu, toggle, and bottom-bar labels with Wang Family Trip 2026 untouched', () => {
    localStorage.setItem('holiday-trip-locale', 'zh-TW');
    mount();
    expect(root.querySelector('h1.brand-title')?.textContent).toBe('Wang Family Trip 2026');
    expect(menuTrigger().textContent).toContain('選單');
    expect(menuTrigger().textContent).toContain('4');
    expect(toggle().hasAttribute('aria-pressed')).toBe(false);
    expect(toggle().textContent).toContain('手機版');
    expect(toggle().getAttribute('aria-label')).toBe('切換為手機版');

    openHeaderMenu();
    toggle().click();
    expect(document.documentElement.lang).toBe('zh-TW');
    expect(root.querySelector('h1.brand-title')?.textContent).toBe('Wang Family Trip 2026');
    expect(toggle().hasAttribute('aria-pressed')).toBe(false);
    expect(toggle().textContent).toContain('完整版');
    expect(toggle().getAttribute('aria-label')).toBe('切換為完整版');
    const tabs = Array.from(root.querySelectorAll('[role="tab"]'));
    expect(tabs.map((tab) => tab.querySelector('.bottom-tab-label')?.textContent)).toEqual([
      '行程',
      '預訂',
      '探索',
      '地點',
    ]);
    expect(tabs.map((tab) => tab.getAttribute('title'))).toEqual([
      '每日行程',
      '機票住宿與交通',
      '美食與景點指南',
      '全部 134 個地點',
    ]);
    expect(root.querySelector('.bottom-tab-bar')?.getAttribute('aria-label')).toBe('主要瀏覽分頁');

    // Language toggle inside menu still works in Phone view, closes menu, and keeps Phone mode
    openHeaderMenu();
    root.querySelector<HTMLButtonElement>('#btn-lang-toggle')?.click();
    expect(document.documentElement.lang).toBe('en');
    expect(shell()?.getAttribute('data-ui-mode')).toBe('phone');
    expect(menuTrigger().getAttribute('aria-expanded')).toBe('false');
    expect(menuPanel().hidden).toBe(true);
    expect(document.activeElement).toBe(menuTrigger());
    expect(toggle().textContent).toContain('Full view');
  });

  it('manages header menu open/close, Escape focus return, outside click, tab-switch close, dialog return focus, and destroy() cleanup (ticket 07)', () => {
    const app = mount({ initialUiMode: 'phone' });

    // Closed by default
    expect(menuTrigger().getAttribute('aria-expanded')).toBe('false');
    expect(menuPanel().hidden).toBe(true);

    // Clicking trigger toggles open & closed without losing selected date or view
    root.querySelector<HTMLButtonElement>('#itinerary-view-week')?.click();
    root.querySelector<HTMLButtonElement>('#calendar-day-2026-12-25')?.click();
    expect(app.getItineraryViewMode()).toBe('day');

    menuTrigger().click();
    expect(menuTrigger().getAttribute('aria-expanded')).toBe('true');
    expect(menuPanel().hidden).toBe(false);
    expect(app.getItineraryViewMode()).toBe('day');

    // Clicking non-action area inside panel does NOT dismiss the menu
    const pwaSlot = root.querySelector<HTMLElement>('#header-pwa-slot');
    expect(pwaSlot?.closest('#header-menu-panel')).toBe(menuPanel());
    pwaSlot?.click();
    expect(menuTrigger().getAttribute('aria-expanded')).toBe('true');
    expect(menuPanel().hidden).toBe(false);

    // Pressing Escape closes menu and returns focus to #btn-header-menu
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(menuTrigger().getAttribute('aria-expanded')).toBe('false');
    expect(menuPanel().hidden).toBe(true);
    expect(document.activeElement).toBe(menuTrigger());

    // Clicking outside .header-menu closes menu
    openHeaderMenu();
    expect(menuPanel().hidden).toBe(false);
    root.querySelector<HTMLElement>('#main-view')?.click();
    expect(menuTrigger().getAttribute('aria-expanded')).toBe('false');
    expect(menuPanel().hidden).toBe(true);

    // Switching primary tabs closes open menu
    openHeaderMenu();
    expect(menuPanel().hidden).toBe(false);
    root.querySelector<HTMLButtonElement>('#tab-btn-bookings')?.click();
    expect(menuTrigger().getAttribute('aria-expanded')).toBe('false');
    expect(menuPanel().hidden).toBe(true);

    // Clicking #btn-open-alerts closes menu first and opens alerts dialog; closing dialog returns focus to #btn-header-menu
    openHeaderMenu();
    root.querySelector<HTMLButtonElement>('#btn-open-alerts')?.click();
    expect(menuTrigger().getAttribute('aria-expanded')).toBe('false');
    expect(menuPanel().hidden).toBe(true);
    const alertsDialog = root.querySelector<HTMLDialogElement>('#alerts-dialog');
    expect(alertsDialog?.open).toBe(true);
    alertsDialog?.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(alertsDialog?.open).toBe(false);
    expect(document.activeElement).toBe(menuTrigger());

    // destroy() removes document listeners cleanly while menu is open
    openHeaderMenu();
    expect(menuPanel().hidden).toBe(false);
    app.destroy();
    // After destroy, external document keydown no longer mutates the detached controller
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(menuPanel().hidden).toBe(false);
  });

  it('keeps 3-Day/Week/Day itinerary, unified All (7) with SF & Amber only badges, alerts drawer, and Google Maps links identical in Phone view (tickets 06, 08 & 10)', () => {
    localStorage.setItem(UI_MODE_STORAGE_KEY, 'phone');
    const app = mount();

    // Default 3-Day Calendar time-grid view in Phone view with 3 side-by-side columns & Maps links
    expect(app.getItineraryViewMode()).toBe('3day');
    expect(root.querySelectorAll('.cal3-day-header').length).toBe(3);
    expect(root.querySelectorAll('a.cal3-maps-link').length).toBe(3);
    expect(root.querySelectorAll('.group-filter-panel').length).toBe(0);
    expect(root.querySelectorAll('.group-chip-rail').length).toBe(0);
    expect(root.querySelectorAll('[id^="group-chip-"]').length).toBe(0);
    expectSafeLinks();
    expectNoCardOverNesting();

    // Switch to Week Summary (stacked list in CSS) with Maps actions & ZERO traveler-group filter panels
    root.querySelector<HTMLButtonElement>('#itinerary-view-week')?.click();
    expect(app.getItineraryViewMode()).toBe('week');
    expect(root.querySelectorAll('[data-day-plan]').length).toBe(16);
    expect(root.querySelectorAll('.day-plan-summary a.btn-maps').length).toBe(16);
    expect(root.querySelector('[data-day-plan="2026-12-19"]')?.textContent).toContain(
      'SF & Amber only',
    );
    expect(root.querySelector('[data-day-plan="2026-12-20"]')?.textContent).toContain(
      'SF & Amber only',
    );
    expect(root.querySelector('[data-day-plan="2026-12-21"]')?.textContent).toContain(
      'SF & Amber only',
    );
    expect(root.querySelector('[data-day-plan="2026-12-26"]')?.textContent).toContain(
      '⇄ Split Schedule',
    );
    expectSafeLinks();
    expectNoCardOverNesting();

    // Bookings & Transit in Phone view also has zero group filter UI and badges Stay 1 Wynn
    root.querySelector<HTMLButtonElement>('#tab-btn-bookings')?.click();
    expect(root.querySelectorAll('.group-filter-panel').length).toBe(0);
    expect(root.querySelectorAll('[id^="bookings-group-"]').length).toBe(0);
    expect(root.querySelector('[data-hotel-stay="stay-1-wynn"]')?.textContent).toContain(
      'SF & Amber only',
    );
    root.querySelector<HTMLButtonElement>('#tab-btn-itinerary')?.click();

    // Drill into Day Details; day pills render in a scroll rail
    root.querySelector<HTMLButtonElement>('#calendar-day-2026-12-26')?.click();
    expect(app.getItineraryViewMode()).toBe('day');
    expect(root.querySelector('#day-pill-2026-12-26')?.closest('.scroll-rail')).not.toBeNull();
    expect(root.querySelector('#day-pill-2026-12-26')?.getAttribute('aria-pressed')).toBe('true');
    expect(root.querySelector('#back-to-calendar')).not.toBeNull();
    expect(root.querySelector('.bottom-tab-bar')).not.toBeNull();
    expectSafeLinks();
    expectNoCardOverNesting();
    root.querySelector<HTMLButtonElement>('#back-to-calendar')?.click();
    expect(app.getItineraryViewMode()).toBe('week');

    // Alerts drawer via header menu
    openHeaderMenu();
    root.querySelector<HTMLButtonElement>('#btn-open-alerts')?.click();
    expect(menuPanel().hidden).toBe(true);
    expect(root.querySelector<HTMLDialogElement>('#alerts-dialog')?.open).toBe(true);
  });

  it('unlocks the BookingVault identically in Phone view via header menu', async () => {
    const testPayload: BookingVaultPayload = {
      schemaVersion: 1,
      generatedAt: '2026-12-01T17:00:00.000Z',
      records: {
        'vault-flight-as718': {
          id: 'vault-flight-as718',
          category: 'flight',
          title: { en: 'AS 718 Flight Record', 'zh-TW': 'AS 718 航班紀錄' },
          dateLabel: '2026-12-19',
          confirmationCodes: ['PNR-PHONE-06A'],
        },
      },
    };
    const envelope = await encryptVault(testPayload, '8826');
    localStorage.setItem(UI_MODE_STORAGE_KEY, 'phone');
    const app = mount({ vaultEnvelope: envelope });

    openHeaderMenu();
    root.querySelector<HTMLButtonElement>('#btn-vault-status')?.click();
    expect(menuPanel().hidden).toBe(true);
    const dialog = root.querySelector<HTMLDialogElement>('#vault-dialog');
    expect(dialog?.open).toBe(true);
    const pinInput = root.querySelector<HTMLInputElement>('#vault-pin-input');
    if (pinInput) {
      pinInput.value = '8826';
    }
    root
      .querySelector<HTMLFormElement>('#vault-pin-form')
      ?.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));

    await vi.waitFor(
      () => {
        expect(app.isVaultUnlocked()).toBe(true);
      },
      { timeout: 15000 },
    );
    expect(app.getUiMode()).toBe('phone');
    expect(root.querySelector('.bottom-tab-bar')).not.toBeNull();
    expect(root.querySelector('#btn-vault-status')?.textContent).toContain('Unlocked');
    expect(localStorage.getItem(UI_MODE_STORAGE_KEY)).toBe('phone');
    expect(JSON.stringify({ ...localStorage })).not.toContain('PNR-PHONE-06A');
  });

  it('scopes phone-view.css to the opt-in mode with token-backed, motion-safe, single-column rules, zero dead group-filter CSS, and prevents .btn-maps column-wrap cutoff (tickets 06, 07 & 08)', () => {
    const css = readFileSync(join(process.cwd(), 'src/styles/phone-view.css'), 'utf8');
    const layoutCss = readFileSync(join(process.cwd(), 'src/styles/layout.css'), 'utf8');
    const componentsCss = readFileSync(join(process.cwd(), 'src/styles/components.css'), 'utf8');
    const mainSource = readFileSync(join(process.cwd(), 'src/main.ts'), 'utf8');
    expect(mainSource).toContain("import './styles/phone-view.css';");

    // Zero raw rgba(...) in phone-view.css or .site-header; zero dead group-filter selectors in layout.css / phone-view.css
    expect(css).not.toContain('rgba(');
    expect(layoutCss).toContain('var(--surface-paper-translucent)');
    expect(layoutCss).not.toContain('.group-chip-rail');
    expect(css).not.toContain('.group-filter-panel');
    expect(css).not.toContain('.group-filter-desc');
    expect(css).not.toContain('.group-chip-rail');

    // Full view header is static on narrow mobile screens and sticky only at >= 768px
    expect(layoutCss).toMatch(/\.site-header\s*\{[^}]*position:\s*static;/);
    expect(layoutCss).toMatch(
      /@media \(min-width:\s*768px\)\s*\{[\s\S]*?\.site-header\s*\{[^}]*position:\s*sticky;/,
    );
    expect(layoutCss).toMatch(/\.site-header-top\s*\{[^}]*flex-wrap:\s*nowrap;/);

    // Collapsible header menu hides cleanly when [hidden] is set; clean class selectors; semantic .badge-amber uses high-contrast amber tokens; desktop column actions never wrap sideways
    expect(componentsCss).toMatch(/\.header-menu-panel\[hidden\]\s*\{[^}]*display:\s*none;/);
    expect(componentsCss).toContain('.header-menu-panel .btn .count-pill');
    expect(componentsCss).not.toContain('#btn-open-alerts');
    expect(componentsCss).not.toContain('.btn-secondary');
    expect(componentsCss).toMatch(
      /\.badge-amber\s*\{[^}]*background-color:\s*var\(--tone-amber-bg\);[^}]*color:\s*var\(--tone-amber-ink\);/,
    );
    expect(componentsCss).toMatch(
      /\.calendar-week-grid \.day-plan-actions\s*\{[^}]*flex-wrap:\s*nowrap;/,
    );

    // Phone view keeps #header-pwa-slot visible inside the dropdown
    expect(css).not.toContain('#header-pwa-slot');

    // Ticket 07 regression guard: .day-plan-actions enforces flex-wrap: nowrap and global .btn-maps NEVER sets flex: 1 1 100%
    expect(css).toMatch(
      /\.app-shell\[data-ui-mode='phone'\] \.day-plan-actions\s*\{[^}]*flex-direction:\s*column;[^}]*flex-wrap:\s*nowrap;/,
    );
    expect(css).toMatch(
      /\.app-shell\[data-ui-mode='phone'\] \.day-plan-actions > \.calendar-open-btn,\s*\.app-shell\[data-ui-mode='phone'\] \.day-plan-actions > \.calendar-maps-btn\s*\{[^}]*flex:\s*0 0 auto;/,
    );
    expect(css).toMatch(
      /\.app-shell\[data-ui-mode='phone'\] \.card-actions > \.btn-maps\s*\{[^}]*flex:\s*1 1 100%;/,
    );
    const globalPhoneBtnMapsBlock = css.match(
      /\.app-shell\[data-ui-mode='phone'\] \.btn-maps\s*\{([^}]*)\}/,
    );
    expect(globalPhoneBtnMapsBlock).not.toBeNull();
    expect(globalPhoneBtnMapsBlock?.[1]).not.toMatch(/\bflex\s*:/);

    // No viewport-driven auto switching: media queries never toggle the mode itself
    expect(css).not.toMatch(/data-ui-mode='full'/);
    const ruleSelectors = Array.from(css.replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/([^{}]+)\{/g))
      .map((m) => (m[1] ?? '').trim())
      .filter((sel) => !sel.startsWith('@'));
    expect(ruleSelectors.length).toBeGreaterThan(10);
    for (const selectorList of ruleSelectors) {
      for (const sel of selectorList.split(',').map((s) => s.trim())) {
        expect(
          sel.startsWith(".app-shell[data-ui-mode='phone']") || sel.startsWith('.bottom-tab'),
        ).toBe(true);
      }
    }

    // 7-column calendar grid is overridden by a single stacked column in Phone view
    expect(css).toMatch(
      /\.app-shell\[data-ui-mode='phone'\] \.calendar-week-grid,[\s\S]*?grid-template-columns: minmax\(0, 1fr\);/,
    );
    expect(css).toContain('env(safe-area-inset-bottom');
    expect(css).toContain('--phone-column-max: 30rem');
    expect(css).toContain('min-height: var(--touch-min)');
    expect(css).toContain('gap: var(--gap-touch)');
    expect(css).toContain('@media (prefers-reduced-motion: reduce)');
    expect(css).toMatch(/\.bottom-tab-glyph\s*\{[^}]*line-height:\s*1\.5;/);

    // >= 1rem text everywhere and zero colored border accents
    for (const m of css.matchAll(/font-size:\s*([\d.]+)rem/g)) {
      expect(Number(m[1])).toBeGreaterThanOrEqual(1);
    }
    for (const m of css.matchAll(
      /(?<![-\w])border(?:-(?:top|bottom|left|right|inline|block))?:\s*([^;]+);/g,
    )) {
      expect(m[1]).toMatch(/var\(--border-(subtle|strong)\)|transparent|var\(--surface-espresso\)/);
    }
    for (const m of css.matchAll(/border-color:\s*([^;]+);/g)) {
      expect(m[1]).toMatch(/var\(--border-(subtle|strong)\)|transparent|var\(--surface-espresso\)/);
    }
  });
});
