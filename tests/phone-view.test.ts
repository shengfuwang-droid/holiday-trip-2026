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

const EN_FULL_TAB_LABELS = ['Itinerary', 'Bookings & Transit', 'Dining & Sights', 'All 115 Places'];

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

  it('defaults to Full view with top tabs, a 48px destination-action toggle (no aria-pressed), and no bottom bar', () => {
    const app = mount();

    expect(app.getUiMode()).toBe('full');
    expect(root.dataset['uiMode']).toBe('full');
    expect(shell()?.getAttribute('data-ui-mode')).toBe('full');

    const btn = toggle();
    expect(btn.hasAttribute('aria-pressed')).toBe(false);
    expect(btn.getAttribute('type')).toBe('button');
    expect(btn.classList.contains('btn')).toBe(true); // .btn => min 48px x 48px
    expect(btn.textContent).toContain('Phone view');
    expect(btn.getAttribute('aria-label')).toBe('Switch to Phone view');
    expect(btn.getAttribute('aria-label')).toContain('Phone view');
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

  it('toggles to Phone view: fixed bottom bar with exactly 4 tabs that navigate, persisted per device', () => {
    const app = mount();
    toggle().click();

    expect(app.getUiMode()).toBe('phone');
    expect(localStorage.getItem(UI_MODE_STORAGE_KEY)).toBe('phone');
    expect(shell()?.getAttribute('data-ui-mode')).toBe('phone');
    expect(root.dataset['uiMode']).toBe('phone');

    const btn = toggle();
    expect(btn.hasAttribute('aria-pressed')).toBe(false);
    expect(btn.textContent).toContain('Full view');
    expect(btn.getAttribute('aria-label')).toBe('Switch to Full view');
    expect(btn.getAttribute('aria-label')).toContain('Full view');
    expect(document.activeElement).toBe(btn);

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
    toggle().click();
    root.querySelector<HTMLButtonElement>('#tab-btn-guides')?.click();

    toggle().click();
    expect(app.getUiMode()).toBe('full');
    expect(localStorage.getItem(UI_MODE_STORAGE_KEY)).toBe('full');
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

  it('renders Taiwan Mandarin (zh-TW) toggle and bottom-bar labels with English proper names untouched', () => {
    localStorage.setItem('holiday-trip-locale', 'zh-TW');
    mount();
    expect(toggle().hasAttribute('aria-pressed')).toBe(false);
    expect(toggle().textContent).toContain('手機版');
    expect(toggle().getAttribute('aria-label')).toBe('切換為手機版');

    toggle().click();
    expect(document.documentElement.lang).toBe('zh-TW');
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
      '全部地點導航',
    ]);
    expect(root.querySelector('.bottom-tab-bar')?.getAttribute('aria-label')).toBe('主要瀏覽分頁');

    // Language toggle still works in Phone view and keeps the mode
    root.querySelector<HTMLButtonElement>('#btn-lang-toggle')?.click();
    expect(document.documentElement.lang).toBe('en');
    expect(shell()?.getAttribute('data-ui-mode')).toBe('phone');
    expect(toggle().textContent).toContain('Full view');
  });

  it('keeps Week/Day itinerary, TravelerGroup filters, alerts drawer, and Google Maps links identical in Phone view', () => {
    localStorage.setItem(UI_MODE_STORAGE_KEY, 'phone');
    const app = mount();

    // Week / Calendar Summary (stacked list in CSS) with Maps actions
    expect(app.getItineraryViewMode()).toBe('week');
    expect(root.querySelectorAll('[data-day-plan]').length).toBe(16);
    expect(root.querySelectorAll('.day-plan-summary a.btn-maps').length).toBe(16);
    expectSafeLinks();
    expectNoCardOverNesting();

    // TravelerGroup chips sit in a horizontally scrollable rail
    const chipRail = root.querySelector('.group-chip-rail');
    expect(chipRail?.querySelectorAll('.chip').length).toBe(4);
    root.querySelector<HTMLButtonElement>('#group-chip-dec26-zion')?.click();
    expect(root.querySelector('#group-chip-dec26-zion')?.getAttribute('aria-pressed')).toBe('true');
    expect(app.getUiMode()).toBe('phone');
    root.querySelector<HTMLButtonElement>('#group-chip-all')?.click();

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

    // Alerts drawer
    root.querySelector<HTMLButtonElement>('#btn-open-alerts')?.click();
    expect(root.querySelector<HTMLDialogElement>('#alerts-dialog')?.open).toBe(true);
  });

  it('unlocks the BookingVault identically in Phone view', async () => {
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

    root.querySelector<HTMLButtonElement>('#btn-vault-status')?.click();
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

  it('scopes phone-view.css to the opt-in mode with token-backed, motion-safe, single-column rules', () => {
    const css = readFileSync(join(process.cwd(), 'src/styles/phone-view.css'), 'utf8');
    const layoutCss = readFileSync(join(process.cwd(), 'src/styles/layout.css'), 'utf8');
    const mainSource = readFileSync(join(process.cwd(), 'src/main.ts'), 'utf8');
    expect(mainSource).toContain("import './styles/phone-view.css';");

    // Zero raw rgba(...) in phone-view.css or .site-header; shared .scroll-rail in layout.css
    expect(css).not.toContain('rgba(');
    expect(layoutCss).toContain('var(--surface-paper-translucent)');
    expect(layoutCss).toContain(".app-shell[data-ui-mode='phone'] .group-chip-rail");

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
