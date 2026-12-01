// @vitest-environment happy-dom
import { beforeEach, describe, expect, it } from 'vitest';
import { encryptedVaultEnvelope, places, tripDataset } from '../src/data/index.ts';
import type { BookingVaultPayload } from '../src/types/index.ts';
import { mountHolidayTripApp } from '../src/ui/index.ts';
import { encryptVault } from '../src/vault/index.ts';

describe('Editorial Mobile Web App — Vertical Behavioral Slices', () => {
  let root: HTMLElement;

  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
    document.documentElement.lang = 'en';
    document.body.innerHTML = '<div id="app"></div>';
    const el = document.getElementById('app');
    if (!el) {
      throw new Error('Missing #app test root');
    }
    root = el;
  });

  it('Slice 1: renders header utility bar + 4 primary tabs + default Week / Calendar Summary view and toggles EN <-> 繁體中文 (zh-TW) persisted in localStorage', () => {
    const app = mountHolidayTripApp(root, {
      dataset: tripDataset,
      places,
      vaultEnvelope: encryptedVaultEnvelope,
    });

    expect(app.getItineraryViewMode()).toBe('week');
    expect(root.querySelector('#itinerary-view-week')?.getAttribute('aria-pressed')).toBe('true');
    expect(root.querySelector('#itinerary-view-day')?.getAttribute('aria-pressed')).toBe('false');
    expect(root.querySelector('.itinerary-view-switcher')?.getAttribute('role')).toBe('group');

    const h1 = root.querySelector('h1');
    expect(h1?.textContent).toBe('Wang Family Trip 2026');

    // Active Leg context appears in header on Itinerary tab
    const headerLegEn = root.querySelector('#header-active-leg');
    expect(headerLegEn?.textContent).toContain('Leg 1 · Las Vegas Couples Pre-Trip (Wynn)');
    expect(headerLegEn?.textContent).toContain('Dec 19');

    // Strictly 4 [role="tab"] elements (view switcher uses role="group", never role="tab")
    const tabs = Array.from(root.querySelectorAll('[role="tab"]'));
    expect(tabs.length).toBe(4);
    expect(tabs.map((t) => t.textContent?.trim())).toEqual([
      'Itinerary',
      'Bookings & Transit',
      'Dining & Sights',
      'All 115 Places',
    ]);

    // Compact collapsible header menu starts closed with alert count badge
    const menuTrigger = root.querySelector<HTMLButtonElement>('#btn-header-menu');
    const menuPanel = root.querySelector<HTMLElement>('#header-menu-panel');
    expect(menuTrigger).not.toBeNull();
    expect(menuTrigger?.getAttribute('aria-expanded')).toBe('false');
    expect(menuTrigger?.getAttribute('aria-controls')).toBe('header-menu-panel');
    expect(menuTrigger?.hasAttribute('aria-haspopup')).toBe(false);
    expect(menuTrigger?.textContent).toContain('Menu');
    expect(menuTrigger?.textContent).toContain('5');
    expect(menuPanel?.hidden).toBe(true);

    // Open header dropdown menu and inspect utility items
    menuTrigger?.click();
    expect(menuTrigger?.getAttribute('aria-expanded')).toBe('true');
    expect(menuPanel?.hidden).toBe(false);

    const alertsBtn = root.querySelector<HTMLButtonElement>('#btn-open-alerts');
    expect(alertsBtn).not.toBeNull();
    expect(alertsBtn?.closest('#header-menu-panel')).toBe(menuPanel);
    expect(alertsBtn?.textContent).toContain('5');

    const vaultBtn = root.querySelector<HTMLButtonElement>('#btn-vault-status');
    expect(vaultBtn?.closest('#header-menu-panel')).toBe(menuPanel);
    expect(vaultBtn?.textContent).toContain('Unlock');

    const langBtn = root.querySelector<HTMLButtonElement>('#btn-lang-toggle');
    expect(langBtn?.closest('#header-menu-panel')).toBe(menuPanel);
    expect(langBtn?.textContent).toBe('繁體中文');

    // Toggle to zh-TW on default Week / Calendar Summary view -> auto-closes menu & returns focus to #btn-header-menu
    langBtn?.click();

    expect(localStorage.getItem('holiday-trip-locale')).toBe('zh-TW');
    expect(document.documentElement.lang).toBe('zh-TW');
    expect(root.querySelector('h1')?.textContent).toBe('Wang Family Trip 2026');
    expect(root.querySelector('#btn-header-menu')?.getAttribute('aria-expanded')).toBe('false');
    expect(root.querySelector<HTMLElement>('#header-menu-panel')?.hidden).toBe(true);
    expect(root.querySelector('#btn-header-menu')?.textContent).toContain('選單');
    expect(document.activeElement?.id).toBe('btn-header-menu');
    expect(root.querySelector('#header-active-leg')?.textContent).toContain(
      '第一段 · Las Vegas 雙人前導假期 (Wynn)',
    );
    expect(root.querySelector('#itinerary-view-week')?.textContent).toBe('行事曆總覽');
    expect(root.querySelector('#itinerary-view-day')?.textContent).toBe('每日詳情');
    expect(root.textContent).toContain('第 1 週：12/19');
    expect(root.textContent).toContain('第 2 週：12/20 – 12/26');
    expect(root.textContent).toContain('第 3 週：12/27 – 1/2');

    const zhTabs = Array.from(root.querySelectorAll('[role="tab"]')).map((t) =>
      t.textContent?.trim(),
    );
    expect(zhTabs).toEqual([
      '每日行程',
      '機票住宿與交通',
      '美食與景點指南',
      '全部地點導航',
    ]);

    // Verify authentic Taiwanese terminology + English proper names appear in rendered Week view
    expect(root.textContent).toContain('飯店');
    expect(root.textContent).toContain('導航');
    expect(root.textContent).toContain('分組行程');
    expect(root.textContent).toContain('Wynn & Encore Las Vegas');
    expect(root.textContent).toContain('SW Steakhouse');
    expect(root.textContent).not.toContain('永利');

    // Drill down to Day Details in zh-TW -> verifies 第 1 段, 第 1 天, 日期導覽 & ← 行事曆總覽, then return to week view
    root.querySelector<HTMLButtonElement>('#calendar-day-2026-12-19')?.click();
    expect(app.getItineraryViewMode()).toBe('day');
    expect(root.textContent).toContain('第 1 段');
    expect(root.textContent).toContain('第 1 天');
    expect(root.querySelector('nav[aria-label="日期導覽"]')).not.toBeNull();
    expect(root.querySelector('#back-to-calendar')?.textContent).toBe('← 行事曆總覽');
    root.querySelector<HTMLButtonElement>('#back-to-calendar')?.click();
    expect(app.getItineraryViewMode()).toBe('week');

    // Open menu and toggle back to EN
    root.querySelector<HTMLButtonElement>('#btn-header-menu')?.click();
    root.querySelector<HTMLButtonElement>('#btn-lang-toggle')?.click();
    expect(localStorage.getItem('holiday-trip-locale')).toBe('en');
    expect(document.documentElement.lang).toBe('en');
    expect(root.querySelector<HTMLElement>('#header-menu-panel')?.hidden).toBe(true);
  });

  it('Slice 2: renders exactly 4 TravelerGroup filter chips in exact order across both Week Calendar Summary and Day Details, focuses Dec 26 & Dec 19-21 slices cleanly, restores all 16 days on All (7), and falls back to all on stale stored household IDs', () => {
    // Simulate a browser that previously stored a removed household group ID
    localStorage.setItem('holiday-trip-group', 'household-mom');

    const app = mountHolidayTripApp(root, {
      dataset: tripDataset,
      places,
      vaultEnvelope: encryptedVaultEnvelope,
    });

    // Gracefully falls back to 'all' and renders all 16 DayPlan summary tiles (including Feb 22, 2027) in default 'week' view
    expect(app.getItineraryViewMode()).toBe('week');
    expect(root.querySelector('#group-chip-all')?.getAttribute('aria-pressed')).toBe('true');
    expect(root.querySelectorAll('[data-day-plan]').length).toBe(16);
    expect(root.querySelector('#calendar-day-2027-02-22')).not.toBeNull();

    // Exactly 4 filter chips in user's exact order & compact EN labels
    const groupChipsEn = Array.from(
      root.querySelectorAll<HTMLButtonElement>('[id^="group-chip-"]'),
    );
    expect(groupChipsEn.map((c) => c.id)).toEqual([
      'group-chip-all',
      'group-chip-dec26-zion',
      'group-chip-dec26-antelope',
      'group-chip-couples-dec19-21',
    ]);
    expect(groupChipsEn.map((c) => c.textContent?.trim())).toEqual([
      'All (7)',
      'Dec 26 Zion (5)',
      'Dec 26 Antelope (2)',
      'SF & Amber 12/19-21 (2)',
    ]);

    // Toggle to zh-TW -> verify exact compact zh-TW labels on the 4 chips
    root.querySelector<HTMLButtonElement>('#btn-lang-toggle')?.click();
    const groupChipsZh = Array.from(
      root.querySelectorAll<HTMLButtonElement>('[id^="group-chip-"]'),
    );
    expect(groupChipsZh.map((c) => c.textContent?.trim())).toEqual([
      '全部 (7)',
      'Dec 26 Zion (5)',
      'Dec 26 Antelope (2)',
      'SF & Amber 12/19-21 (2)',
    ]);
    root.querySelector<HTMLButtonElement>('#btn-lang-toggle')?.click();

    // 1. Click Dec 26 Zion (5) in 'week' view -> 1 active DayPlan summary (2026-12-26), hides Antelope tour; drill down to 'day' view for full shuttle steps
    root.querySelector<HTMLButtonElement>('#group-chip-dec26-zion')?.click();
    expect(root.querySelectorAll('[data-day-plan]').length).toBe(1);
    expect(root.querySelector('[data-day-plan="2026-12-26"]')?.textContent).toContain(
      'Riverside Walk',
    );
    expect(root.querySelector('#panel-itinerary')?.textContent).not.toContain(
      'Antelope Canyon X Hiking Tour',
    );

    root.querySelector<HTMLButtonElement>('#calendar-day-2026-12-26')?.click();
    expect(app.getItineraryViewMode()).toBe('day');
    expect(root.querySelectorAll('.day-pill').length).toBe(1);
    expect(root.querySelector('#day-pill-2026-12-26')?.getAttribute('aria-pressed')).toBe('true');
    expect(root.querySelector('#header-active-leg')?.textContent).toContain('Leg 3');
    expect(root.textContent).toContain('5:45 PM');
    expect(root.textContent).toContain('4-Step Route & Stop Maps');
    expect(root.textContent).toContain('Springdale Shuttle Stop 4');
    expect(root.querySelector('#panel-itinerary')?.textContent).not.toContain(
      'Antelope Canyon X Hiking Tour',
    );

    // Return to 'week' view and select Dec 26 Antelope (2) -> 'page' regional tone + Antelope Plus Code Google Maps link + AZ/MST time badge
    root.querySelector<HTMLButtonElement>('#back-to-calendar')?.click();
    expect(app.getItineraryViewMode()).toBe('week');

    root.querySelector<HTMLButtonElement>('#group-chip-dec26-antelope')?.click();
    expect(root.querySelectorAll('[data-day-plan]').length).toBe(1);
    const antelopeTile = root.querySelector<HTMLElement>('[data-day-plan="2026-12-26"]');
    expect(antelopeTile?.getAttribute('data-region-tone')).toBe('page');
    expect(antelopeTile?.textContent).toContain('11:40 AM AZ/MST');
    expect(antelopeTile?.querySelector<HTMLAnchorElement>('a.btn-maps')?.href).toContain(
      'RM9R%2BXH',
    );
    expect(root.querySelector('#panel-itinerary')?.textContent).not.toContain('Riverside Walk');

    // Drill down to 'day' view on Dec 26 Antelope (2) -> surfaces full Antelope hazard banner & Plus Code
    root.querySelector<HTMLButtonElement>('#calendar-day-2026-12-26')?.click();
    expect(root.querySelectorAll('.day-pill').length).toBe(1);
    expect(root.querySelector('#day-pill-2026-12-26')?.getAttribute('aria-pressed')).toBe('true');
    expect(root.textContent).toContain('AVOID APPLE MAPS');
    expect(root.textContent).toContain('RM9R+XH Page, Arizona');
    expect(root.textContent).not.toContain('4-Step Route & Stop Maps');

    const mapLinks = Array.from(root.querySelectorAll<HTMLAnchorElement>('a.btn-maps'));
    expect(mapLinks.length).toBeGreaterThan(0);
    for (const link of mapLinks) {
      expect(link.href.startsWith('https://www.google.com/maps/')).toBe(true);
      expect(link.href.toLowerCase()).not.toContain('apple.com');
    }

    // 3. Return to 'week' view and click SF & Amber 12/19-21 (2) -> 3 DayPlan summary tiles across 2 weeks, 0 extended return
    root.querySelector<HTMLButtonElement>('#back-to-calendar')?.click();
    root.querySelector<HTMLButtonElement>('#group-chip-couples-dec19-21')?.click();
    expect(root.querySelectorAll('[data-day-plan]').length).toBe(3);
    expect(root.querySelectorAll('.calendar-week-section').length).toBe(2);
    expect(root.querySelector('[data-extended-return="true"]')).toBeNull();

    // Drill down via #calendar-day-2026-12-21 inside SF & Amber 12/19-21 slice -> surfaces Park MGM <-> ARIA smoke-free route warning & Leg 2 header
    root.querySelector<HTMLButtonElement>('#calendar-day-2026-12-21')?.click();
    expect(app.getItineraryViewMode()).toBe('day');
    expect(root.querySelectorAll('.day-pill').length).toBe(3);
    expect(root.querySelector('#day-pill-2026-12-21')?.getAttribute('aria-pressed')).toBe('true');
    expect(root.querySelector('#header-active-leg')?.textContent).toContain('Leg 2');
    expect(root.textContent).toContain('DO NOT exit at the middle "ARIA" station');
    expect(root.textContent).toContain('Vdara');

    // 4. Switch back to All (7) -> shows all 16 day pills in 'day' view AND all 16 DayPlan summary tiles in 'week' view
    root.querySelector<HTMLButtonElement>('#group-chip-all')?.click();
    expect(root.querySelector('#group-chip-all')?.getAttribute('aria-pressed')).toBe('true');
    expect(root.querySelectorAll('.day-pill').length).toBe(16);
    expect(root.querySelector('#day-pill-2027-02-22')).not.toBeNull();

    root.querySelector<HTMLButtonElement>('#back-to-calendar')?.click();
    expect(app.getItineraryViewMode()).toBe('week');
    expect(root.querySelectorAll('[data-day-plan]').length).toBe(16);
    expect(root.querySelector('#calendar-day-2027-02-22')).not.toBeNull();
  });

  it('Slice 3: renders Tab 2 (4 group chips, 6 Flights, 4 Hotels / 13 Rooms, Avis 2nd-vehicle alert, Confirmed Dining Reservations), Tab 3 (Region, Category, Open on Holiday, Korean sub-filter & zh-TW section codes), and Tab 4 (all 115 Places with HTTPS Google Maps links)', () => {
    mountHolidayTripApp(root, {
      dataset: tripDataset,
      places,
      vaultEnvelope: encryptedVaultEnvelope,
    });

    // Switch to Tab 2: Flights, Hotels & Transit (active Leg header hides outside Itinerary)
    root.querySelector<HTMLButtonElement>('#tab-btn-bookings')?.click();
    expect(root.querySelector('#header-active-leg')).toBeNull();
    expect(
      Array.from(root.querySelectorAll<HTMLButtonElement>('[id^="bookings-group-"]')).map((c) =>
        c.textContent?.trim(),
      ),
    ).toEqual([
      'All (7)',
      'Dec 26 Zion (5)',
      'Dec 26 Antelope (2)',
      'SF & Amber 12/19-21 (2)',
    ]);
    expect(root.querySelectorAll('[data-flight-card]').length).toBe(6);
    expect(root.querySelectorAll('[data-hotel-stay]').length).toBe(4);
    expect(root.querySelectorAll('[data-hotel-room]').length).toBe(13);
    expect(root.textContent).toContain('CAPACITY SHORTFALL');
    expect(root.textContent).toContain('5 Seats');
    expect(root.textContent).toContain('Confirmed Dining Reservations (14)');
    expect(root.textContent).toContain('Jardin');

    // Toggle zh-TW briefly on Tab 2 to verify 5 人座
    root.querySelector<HTMLButtonElement>('#btn-lang-toggle')?.click();
    expect(root.textContent).toContain('5 人座');
    expect(root.textContent).toContain('4 站路線與站點導航');
    root.querySelector<HTMLButtonElement>('#btn-lang-toggle')?.click();

    // Switch to Tab 3: Dining & Activity Guides (68 entries across 8 sections)
    root.querySelector<HTMLButtonElement>('#tab-btn-guides')?.click();
    expect(root.querySelectorAll('[data-guide-card]').length).toBe(68);
    expect(root.textContent).toContain('Permanently Closed');
    expect(root.textContent).toContain('12:00 PM');
    expect(root.textContent).toContain('3:00 PM');

    // Region filter: Wynn Couples narrows to Wynn section (10 entries incl. booked SW Steakhouse & KABUTO)
    root.querySelector<HTMLButtonElement>('#guide-region-wynn')?.click();
    expect(root.querySelectorAll('[data-guide-card]').length).toBe(10);

    // Category filter inside Wynn: Spa narrows to The Spa at Wynn & Encore (1 entry), Show narrows to Awakening (1 entry)
    root.querySelector<HTMLButtonElement>('#guide-cat-spa')?.click();
    expect(root.querySelectorAll('[data-guide-card]').length).toBe(1);
    root.querySelector<HTMLButtonElement>('#guide-cat-show')?.click();
    expect(root.querySelectorAll('[data-guide-card]').length).toBe(1);

    // Region filter: Sonoma with Category = Winery narrows to 3 Sonoma wineries
    root.querySelector<HTMLButtonElement>('#guide-region-sonoma-ca')?.click();
    root.querySelector<HTMLButtonElement>('#guide-cat-winery')?.click();
    expect(root.querySelectorAll('[data-guide-card]').length).toBe(3);

    // Reset via Clear -> restores all 68 entries
    root.querySelector<HTMLButtonElement>('#guides-search-clear')?.click();
    expect(root.querySelectorAll('[data-guide-card]').length).toBe(68);

    // Section filter: Zion & Springdale Confirmed Dining & Meal Plan (Sec 2.1 -> 4 entries)
    root.querySelector<HTMLButtonElement>('#guide-sec-zionDining')?.click();
    expect(root.querySelectorAll('[data-guide-card]').length).toBe(4);
    const zionDiningText = root.querySelector('#panel-guides')?.textContent ?? '';
    expect(zionDiningText).toContain('Scout Bar and Grill');
    expect(zionDiningText).toContain('Spotted Dog Cafe');
    expect(zionDiningText).toContain('Red Rock Grill');
    expect(zionDiningText).toContain("Oscar's Cafe");

    // Reset via Clear -> Open on Holiday filter shows only verified 'open' venues (51), excluding Jardin, Awakening & TrainTown
    root.querySelector<HTMLButtonElement>('#guides-search-clear')?.click();
    root.querySelector<HTMLButtonElement>('#guide-tag-open-on-holiday')?.click();
    expect(root.querySelectorAll('[data-guide-card]').length).toBe(51);
    const guidesPanelText = root.querySelector('#panel-guides')?.textContent ?? '';
    expect(guidesPanelText).not.toContain('Permanently Closed');
    expect(guidesPanelText).not.toContain('Closed for Winter');

    // Verify zh-TW localized section kicker (分頁二 · 第 1 節 & 第 2.1 節) and 節慶照常營業 chip
    root.querySelector<HTMLButtonElement>('#btn-lang-toggle')?.click();
    expect(root.textContent).toContain('分頁二 · 第 1 節');
    expect(root.textContent).toContain('分頁二 · 第 2.1 節');
    expect(root.querySelector('#guide-tag-open-on-holiday')?.textContent).toContain('節慶照常營業');
    root.querySelector<HTMLButtonElement>('#btn-lang-toggle')?.click();

    // Reset tag filter and select Korean section -> exposes soup vs smokeless KBBQ sub-filter
    root.querySelector<HTMLButtonElement>('#guides-search-clear')?.click();
    root.querySelector<HTMLButtonElement>('#guide-sec-vegasKoreanDining')?.click();
    const soupSubBtn = root.querySelector<HTMLButtonElement>('#korean-sub-smoke-free-soup');
    expect(soupSubBtn).not.toBeNull();
    soupSubBtn?.click();
    const filteredKoreanCards = root.querySelectorAll('[data-guide-card]');
    expect(filteredKoreanCards.length).toBeGreaterThan(0);
    expect(filteredKoreanCards.length).toBeLessThan(15);

    // Switch to Tab 4: All 115 Places Directory
    root.querySelector<HTMLButtonElement>('#tab-btn-places')?.click();
    const placeCards = root.querySelectorAll('[data-place-card]');
    expect(placeCards.length).toBe(115);

    const allPlaceMapButtons = Array.from(
      root.querySelectorAll<HTMLAnchorElement>('[data-place-card] a.btn-maps'),
    );
    expect(allPlaceMapButtons.length).toBe(115);
    for (const a of allPlaceMapButtons) {
      expect(a.href.startsWith('https://www.google.com/maps/')).toBe(true);
    }

    // Search filter narrows results instantaneously
    const searchInput = root.querySelector<HTMLInputElement>('#places-search-input');
    expect(searchInput).not.toBeNull();
    if (searchInput) {
      searchInput.value = 'Antelope Canyon X';
      searchInput.dispatchEvent(new Event('input', { bubbles: true }));
    }
    expect(root.querySelectorAll('[data-place-card]').length).toBe(1);
    expect(root.textContent).toContain('RM9R+XH Page, Arizona');
  });

  it('Slice 4: opens focus-trapped ActionAlert <dialog> drawer surfacing the 5 open alerts, chronological cutoffs, Dec 27 Blossom vs Din Tai Fung conflict, 2nd vehicle logistics, and 2026 closures (with resolved pet fees & doc comment cleared)', () => {
    mountHolidayTripApp(root, {
      dataset: tripDataset,
      places,
      vaultEnvelope: encryptedVaultEnvelope,
    });

    const openAlertsBtn = root.querySelector<HTMLButtonElement>('#btn-open-alerts');
    openAlertsBtn?.click();

    const dialog = root.querySelector<HTMLDialogElement>('#alerts-dialog');
    expect(dialog).not.toBeNull();
    expect(dialog?.open).toBe(true);

    const dialogText = dialog?.textContent ?? '';
    expect(dialogText).toContain('Blossom');
    expect(dialogText).toContain('Din Tai Fung');
    expect(dialogText).not.toContain('doco.kJ4K7BKtuXFsDvENuWTLNA');
    expect(dialogText).not.toContain('Remaining Pet Fee');
    expect(dialogText).toContain('Zion Canyon Hot Springs');
    expect(dialogText).toContain('2nd Family Vehicle');
    expect(dialogText).toContain('Room 1 pet fee removed Dec 1');
    expect(dialogText).toContain('Jardin');
    expect(dialogText).toContain('Awakening');
    expect(dialogText).toContain('Castle Dome Café');

    // Escape closes the dialog cleanly
    dialog?.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(dialog?.open).toBe(false);
  });

  it('Slice 5: manages BookingVault PIN modal lifecycle (wrong PIN error, valid PIN WebCrypto unlock, inline code/eTicket/rate reveal, zero storage leaks, and immediate wipe on Lock Vault)', async () => {
    const sampleTicket = ['027', '998877', '6655'].join('');
    const sampleTotal = ['$', '688', '.40'].join('');
    const testPayload: BookingVaultPayload = {
      schemaVersion: 1,
      generatedAt: '2026-11-28T20:07:46.577Z',
      records: {
        'vault-flight-as718': {
          id: 'vault-flight-as718',
          category: 'flight',
          title: { en: 'AS 718 Flight Record', 'zh-TW': 'AS 718 航班紀錄' },
          dateLabel: '2026-12-19',
          confirmationCodes: ['PNR-SYNTH-77A'],
          eTickets: [sampleTicket],
        },
        'vault-hotel-wynn-1': {
          id: 'vault-hotel-wynn-1',
          category: 'hotel',
          title: { en: 'Wynn Resort King', 'zh-TW': 'Wynn Resort King — 豪華大床房' },
          dateLabel: '2026-12-19 – 2026-12-21',
          confirmationCodes: ['WYNN-SYNTH-901'],
          totalCost: sampleTotal,
          privateLinks: [
            {
              label: { en: 'Sample Waiver', 'zh-TW': '範例切結書' },
              url: 'https://example.com/waiver-check',
              kind: 'waiver',
            },
          ],
        },
      },
    };

    const testEnvelope = await encryptVault(testPayload, '8826');

    const app = mountHolidayTripApp(root, {
      dataset: tripDataset,
      places,
      vaultEnvelope: testEnvelope,
    });

    // Initially locked: zero secrets in DOM or storage
    expect(app.isVaultUnlocked()).toBe(false);
    expect(root.innerHTML).not.toContain('PNR-SYNTH-77A');
    expect(root.innerHTML).not.toContain(sampleTicket);
    expect(root.innerHTML).not.toContain('WYNN-SYNTH-901');

    // Open vault modal
    root.querySelector<HTMLButtonElement>('#btn-vault-status')?.click();
    const vaultDialog = root.querySelector<HTMLDialogElement>('#vault-dialog');
    expect(vaultDialog).not.toBeNull();
    expect(vaultDialog?.open).toBe(true);

    // 1. Submit WRONG PIN -> shows localized error, stays locked
    const pinInput = vaultDialog?.querySelector<HTMLInputElement>('#vault-pin-input');
    const pinForm = vaultDialog?.querySelector<HTMLFormElement>('#vault-pin-form');
    expect(pinInput).not.toBeNull();
    expect(pinForm).not.toBeNull();

    if (pinInput) {
      pinInput.value = '0000';
    }
    pinForm?.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));

    // Wait for async PBKDF2 rejection
    await viWaitFor(() => {
      const errEl = root.querySelector('#vault-error-msg');
      expect(errEl?.textContent).toContain('Incorrect passcode');
    });
    expect(app.isVaultUnlocked()).toBe(false);

    // 2. Submit CORRECT PIN -> unlocks in memory and reveals codes inline on Dec 19 Itinerary
    const pinInputRetry = root.querySelector<HTMLInputElement>('#vault-pin-input');
    const pinFormRetry = root.querySelector<HTMLFormElement>('#vault-pin-form');
    if (pinInputRetry) {
      pinInputRetry.value = '8826';
    }
    pinFormRetry?.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));

    await viWaitFor(() => {
      expect(app.isVaultUnlocked()).toBe(true);
    });

    expect(root.querySelector('#btn-vault-status')?.textContent).toContain('Unlocked');
    expect(root.textContent).toContain('PNR-SYNTH-77A');
    expect(root.textContent).toContain(sampleTicket);
    expect(root.textContent).toContain('WYNN-SYNTH-901');
    expect(root.textContent).toContain(sampleTotal);

    // Zero card over-nesting in Week / Calendar Summary view
    expect(root.querySelectorAll('.sub-panel .sub-panel').length).toBe(0);
    expect(root.querySelectorAll('.editorial-card .editorial-card').length).toBe(0);

    // Drill down to Dec 19 Day Details -> reveals inline lodging & flight vault records with max 2 card levels
    root.querySelector<HTMLButtonElement>('#calendar-day-2026-12-19')?.click();
    expect(app.getItineraryViewMode()).toBe('day');
    expect(root.querySelectorAll('.sub-panel .sub-panel').length).toBe(0);
    expect(root.querySelectorAll('.editorial-card .editorial-card').length).toBe(0);
    expect(root.querySelectorAll('.lodging-vault-inline').length).toBeGreaterThan(0);

    // Storage MUST remain 100% free of decrypted records and PIN
    const lsDump = JSON.stringify(localStorage);
    const ssDump = JSON.stringify(sessionStorage);
    expect(lsDump).not.toContain('PNR-SYNTH-77A');
    expect(lsDump).not.toContain('8826');
    expect(ssDump).not.toContain('PNR-SYNTH-77A');
    expect(ssDump).not.toContain('8826');

    // 3. Open unlocked vault modal and click "Lock Vault" -> wipes memory & DOM immediately
    root.querySelector<HTMLButtonElement>('#btn-vault-status')?.click();
    const lockBtn = root.querySelector<HTMLButtonElement>('#btn-lock-vault');
    expect(lockBtn).not.toBeNull();
    lockBtn?.click();

    expect(app.isVaultUnlocked()).toBe(false);
    expect(root.querySelector('#btn-vault-status')?.textContent).toContain('Unlock');
    expect(root.innerHTML).not.toContain('PNR-SYNTH-77A');
    expect(root.innerHTML).not.toContain(sampleTicket);
    expect(root.innerHTML).not.toContain('WYNN-SYNTH-901');
  });

  it('Slice 6: translates all tabs, Week Calendar Summary, Day Details, alerts drawer, and unlocked BookingVault into authentic Taiwan Mandarin (zh-TW) and traps Tab focus inside open dialogs', async () => {
    const testPayload: BookingVaultPayload = {
      schemaVersion: 1,
      generatedAt: '2026-11-28T20:07:46.577Z',
      records: {
        'vault-flight-as718': {
          id: 'vault-flight-as718',
          category: 'flight',
          title: { en: 'AS 718 Flight Record', 'zh-TW': 'AS 718 航班紀錄' },
          dateLabel: '2026-12-19',
          confirmationCodes: ['PNR-TW-101'],
          eTickets: [['027', '554433', '2211'].join('')],
        },
        'vault-hotel-wynn-1': {
          id: 'vault-hotel-wynn-1',
          category: 'hotel',
          title: { en: 'Wynn Resort King', 'zh-TW': 'Wynn Resort King — 豪華大床房' },
          dateLabel: '2026-12-19 – 2026-12-21',
          confirmationCodes: ['HOTEL-TW-202'],
        },
      },
    };
    const testEnvelope = await encryptVault(testPayload, '9527');

    mountHolidayTripApp(root, {
      dataset: tripDataset,
      places,
      vaultEnvelope: testEnvelope,
      initialLocale: 'zh-TW',
    });

    expect(root.textContent).toContain('行事曆總覽');
    expect(root.textContent).toContain('每日詳情');

    // Open vault dialog & test Tab focus wrap inside dialog
    root.querySelector<HTMLButtonElement>('#btn-vault-status')?.click();
    const vaultDialog = root.querySelector<HTMLDialogElement>('#vault-dialog');
    expect(vaultDialog?.open).toBe(true);

    const focusables = Array.from(
      vaultDialog?.querySelectorAll<HTMLElement>(
        'button:not([disabled]), input:not([disabled])',
      ) ?? [],
    );
    expect(focusables.length).toBeGreaterThanOrEqual(3);
    const firstEl = focusables[0]!;
    const lastEl = focusables[focusables.length - 1]!;
    lastEl.focus();
    vaultDialog?.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', bubbles: true }));
    expect(document.activeElement).toBe(firstEl);

    // Unlock in zh-TW and verify Taiwanese terms: 訂位代號, 電子機票, 訂房代號, 飯店, 租車, 導航
    const pinInput = vaultDialog?.querySelector<HTMLInputElement>('#vault-pin-input');
    const pinForm = vaultDialog?.querySelector<HTMLFormElement>('#vault-pin-form');
    if (pinInput) {
      pinInput.value = '9527';
    }
    pinForm?.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));

    await viWaitFor(() => {
      expect(root.querySelector('#btn-vault-status')?.textContent).toContain('已解鎖');
    });

    expect(root.textContent).toContain('訂位代號');
    expect(root.textContent).toContain('電子機票');
    expect(root.textContent).toContain('訂房代號');
    expect(root.textContent).toContain('飯店');
    expect(root.textContent).toContain('租車');
    expect(root.textContent).toContain('導航');

    // Drill down to Dec 26 Day Details in zh-TW -> verifies 接駁車 & Plus Code
    root.querySelector<HTMLButtonElement>('#calendar-day-2026-12-26')?.click();
    expect(root.textContent).toContain('接駁車');
    expect(root.textContent).toContain('RM9R+XH Page, Arizona');

    // Open Alerts Drawer in zh-TW -> verifies 免費取消期限 & 無菸路線
    root.querySelector<HTMLButtonElement>('#btn-open-alerts')?.click();
    const alertsDialog = root.querySelector<HTMLDialogElement>('#alerts-dialog');
    expect(alertsDialog?.textContent).toContain('免費取消期限');
  });

  it('Slice 7: keeps all proper names (people, hotels, restaurants, parks, shows, airlines) in English when switched to zh-TW while translating UI chrome & operational guidance', () => {
    mountHolidayTripApp(root, {
      dataset: tripDataset,
      places,
      vaultEnvelope: encryptedVaultEnvelope,
      initialLocale: 'zh-TW',
    });

    const bannedProperNames = [
      '陳麗冠',
      '永利',
      '安可',
      '鼎泰豐',
      '百花廳',
      '羚羊峽谷',
      '錫安',
      '索諾瑪',
      '綠野仙蹤',
      '星宇航空',
      '阿拉斯加航空',
      '西南航空',
      '聯合航空',
      '百樂宮',
    ];

    // Tab 1 (Itinerary — Week Calendar Summary + Day Details): zh-TW UI chrome + English person/venue names
    expect(root.textContent).toContain('每日行程');
    expect(root.textContent).toContain('行事曆總覽');
    expect(root.textContent).toContain('飯店');
    expect(root.textContent).toContain('Likuan Chen');
    expect(root.textContent).toContain('Wynn & Encore Las Vegas');
    for (const banned of bannedProperNames) {
      expect(root.textContent).not.toContain(banned);
    }

    root.querySelector<HTMLButtonElement>('#calendar-day-2026-12-19')?.click();
    expect(root.textContent).toContain('Shengfu Wang');
    for (const banned of bannedProperNames) {
      expect(root.textContent).not.toContain(banned);
    }

    // Tab 2 (Bookings & Transit): English airlines, hotels, restaurants + zh-TW operational labels
    root.querySelector<HTMLButtonElement>('#tab-btn-bookings')?.click();
    expect(root.textContent).toContain('Alaska Airlines');
    expect(root.textContent).toContain('Southwest Airlines');
    expect(root.textContent).toContain('United Airlines');
    expect(root.textContent).toContain('STARLUX Airlines');
    expect(root.textContent).toContain('Red Cliffs Lodge Zion');
    expect(root.textContent).toContain('The Lodge at Sonoma Resort');
    expect(root.textContent).toContain('Din Tai Fung');
    expect(root.textContent).toContain('The Wizard of Oz at Sphere');
    expect(root.textContent).toContain('無菸路線');
    for (const banned of bannedProperNames) {
      expect(root.textContent).not.toContain(banned);
    }

    // Tab 3 (Dining & Sights) & Tab 4 (All 115 Places): all 115 place cards render exact English names in zh-TW
    root.querySelector<HTMLButtonElement>('#tab-btn-guides')?.click();
    for (const banned of bannedProperNames) {
      expect(root.textContent).not.toContain(banned);
    }

    root.querySelector<HTMLButtonElement>('#tab-btn-places')?.click();
    expect(root.querySelectorAll('[data-place-card]').length).toBe(115);
    expect(root.textContent).toContain('Garionban');
    expect(root.textContent).not.toContain('가리온반');
    for (const banned of bannedProperNames) {
      expect(root.textContent).not.toContain(banned);
    }

    // Alerts drawer in zh-TW: English proper names + zh-TW cutoffs
    root.querySelector<HTMLButtonElement>('#btn-open-alerts')?.click();
    const alertsText = root.querySelector('#alerts-dialog')?.textContent ?? '';
    expect(alertsText).toContain('免費取消期限');
    expect(alertsText).toContain('Antelope Canyon X');
    expect(alertsText).toContain('Zion Canyon Hot Springs');
    expect(alertsText).toContain('Shengfu');
    expect(alertsText).toContain('Blossom');
    expect(alertsText).toContain('Din Tai Fung');
    for (const banned of bannedProperNames) {
      expect(alertsText).not.toContain(banned);
    }
  });

  it('Slice 8 (Issue 05): renders Sun–Sat 7-slot week grids with Dec 13–18 padding cells, concise 2–4 line DayPlan summary tiles, verified Google Maps links on all 16 days, top-of-view drill-down focus, session-only view state (always week on reload), and empty-day back button', () => {
    const app = mountHolidayTripApp(root, {
      dataset: tripDataset,
      places,
      vaultEnvelope: encryptedVaultEnvelope,
    });

    const main = root.querySelector<HTMLElement>('#main-view');
    expect(main?.classList.contains('app-main')).toBe(true);
    expect(main?.getAttribute('data-itinerary-view')).toBe('week');

    // 3 Sun–Sat core week sections + 1 separated Extended Return section
    const coreWeekSections = Array.from(
      root.querySelectorAll<HTMLElement>('.calendar-week-section:not(.calendar-extended-section)'),
    );
    expect(coreWeekSections.length).toBe(3);
    for (const sec of coreWeekSections) {
      expect(sec.querySelectorAll('.calendar-week-grid > *').length).toBe(7);
      expect(
        Array.from(sec.querySelectorAll('.calendar-weekday-label')).map((s) => s.textContent),
      ).toEqual(['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']);
    }

    // Week 1 has 6 padding cells (Dec 13..Dec 18) + Sat Dec 19 active DayPlan summary
    expect(coreWeekSections[0]?.querySelectorAll('.calendar-pad-cell').length).toBe(6);
    expect(
      Array.from(coreWeekSections[0]?.querySelectorAll('.calendar-pad-cell') ?? []).map((n) =>
        n.getAttribute('data-pad-date'),
      ),
    ).toEqual([
      '2026-12-13',
      '2026-12-14',
      '2026-12-15',
      '2026-12-16',
      '2026-12-17',
      '2026-12-18',
    ]);
    expect(coreWeekSections[0]?.querySelectorAll('[data-day-plan]').length).toBe(1);
    expect(coreWeekSections[1]?.querySelectorAll('[data-day-plan]').length).toBe(7);
    expect(coreWeekSections[2]?.querySelectorAll('[data-day-plan]').length).toBe(7);

    const extSection = root.querySelector<HTMLElement>('.calendar-extended-section');
    expect(extSection).not.toBeNull();
    expect(extSection?.querySelector('[data-day-plan="2027-02-22"]')).not.toBeNull();
    expect(extSection?.textContent).toContain('STARLUX JX 011');

    // Strict card nesting & concise 2–4 line invariants: max 2 visible card levels, zero nested cards, zero Leg/Day meta clutter, zero inline hazardNote bloat, and tabular-nums on all summary badges
    expect(root.querySelectorAll('.editorial-card .editorial-card').length).toBe(0);
    expect(root.querySelectorAll('.sub-panel .sub-panel').length).toBe(0);
    expect(root.querySelectorAll('.day-plan-summary .editorial-card').length).toBe(0);
    expect(root.querySelectorAll('.day-plan-summary .sub-panel').length).toBe(0);
    expect(root.querySelector('[data-day-plan="2026-12-19"]')?.textContent).not.toContain(
      'Leg 1 · Day 1',
    );
    expect(root.querySelector('[data-day-plan="2026-12-26"]')?.textContent).not.toContain(
      'RM9R+XH Page, Arizona',
    );
    const summaryBadges = Array.from(
      root.querySelectorAll<HTMLElement>('.day-plan-summary .badge'),
    );
    expect(summaryBadges.length).toBeGreaterThanOrEqual(2);
    for (const badge of summaryBadges) {
      expect(badge.classList.contains('tabular-nums')).toBe(true);
    }

    // Every single one of the 16 DayPlan summary tiles exposes a verified Google Maps link with target="_blank" rel="noopener noreferrer"
    const dayPlanTiles = Array.from(root.querySelectorAll<HTMLElement>('[data-day-plan]'));
    expect(dayPlanTiles.length).toBe(16);
    for (const tile of dayPlanTiles) {
      const date = tile.getAttribute('data-day-plan') ?? '';
      expect(tile.querySelector(`#calendar-day-${date}`)).not.toBeNull();
      const mapAnchor = tile.querySelector<HTMLAnchorElement>('a.btn-maps');
      expect(mapAnchor).not.toBeNull();
      expect(mapAnchor?.href.startsWith('https://www.google.com/maps/')).toBe(true);
      expect(mapAnchor?.getAttribute('target')).toBe('_blank');
      expect(mapAnchor?.getAttribute('rel')).toBe('noopener noreferrer');
    }

    // Drill down to Christmas Day (2026-12-25) -> switches to Day Details, highlights #day-pill-2026-12-25, focuses #back-to-calendar at top of Day Details
    root.querySelector<HTMLButtonElement>('#calendar-day-2026-12-25')?.click();
    expect(app.getItineraryViewMode()).toBe('day');
    expect(root.querySelector('#main-view')?.getAttribute('data-itinerary-view')).toBe('day');
    expect(root.querySelector('#itinerary-view-day')?.getAttribute('aria-pressed')).toBe('true');
    expect(root.querySelector('#day-pill-2026-12-25')?.getAttribute('aria-pressed')).toBe('true');
    expect(document.activeElement?.id).toBe('back-to-calendar');
    expect(root.textContent).toContain('Red Rock Grill at Zion Lodge');

    // Switching primary tabs within the same session preserves 'day' view in memory, without writing to localStorage
    root.querySelector<HTMLButtonElement>('#tab-btn-bookings')?.click();
    root.querySelector<HTMLButtonElement>('#tab-btn-itinerary')?.click();
    expect(app.getItineraryViewMode()).toBe('day');
    expect(localStorage.getItem('holiday-trip-itinerary-view')).toBeNull();

    // Fresh reload / remount ALWAYS starts back on 'week' (Calendar Summary)
    const reloadedApp = mountHolidayTripApp(root, {
      dataset: tripDataset,
      places,
      vaultEnvelope: encryptedVaultEnvelope,
    });
    expect(reloadedApp.getItineraryViewMode()).toBe('week');

    // Drill down & return via #back-to-calendar -> switches back to 'week' and restores focus to #calendar-day-2026-12-25
    root.querySelector<HTMLButtonElement>('#calendar-day-2026-12-25')?.click();
    expect(reloadedApp.getItineraryViewMode()).toBe('day');
    root.querySelector<HTMLButtonElement>('#back-to-calendar')?.click();
    expect(reloadedApp.getItineraryViewMode()).toBe('week');
    expect(root.querySelector('#main-view')?.getAttribute('data-itinerary-view')).toBe('week');
    expect(document.activeElement?.id).toBe('calendar-day-2026-12-25');

    // Toggle to zh-TW -> verifies 日..六 weekday headers
    root.querySelector<HTMLButtonElement>('#btn-lang-toggle')?.click();
    const firstWeekZhHeaders = Array.from(
      root
        .querySelector('.calendar-week-section')
        ?.querySelectorAll('.calendar-weekday-label') ?? [],
    ).map((s) => s.textContent);
    expect(firstWeekZhHeaders).toEqual(['日', '一', '二', '三', '四', '五', '六']);

    // Empty dayPlans in 'day' mode still renders #back-to-calendar so user is never stranded
    const emptyApp = mountHolidayTripApp(root, {
      dataset: { ...tripDataset, dayPlans: [] },
      places,
      vaultEnvelope: encryptedVaultEnvelope,
      initialItineraryView: 'day',
    });
    expect(emptyApp.getItineraryViewMode()).toBe('day');
    const emptyBackBtn = root.querySelector<HTMLButtonElement>('#back-to-calendar');
    expect(emptyBackBtn).not.toBeNull();
    emptyBackBtn?.click();
    expect(emptyApp.getItineraryViewMode()).toBe('week');
  });
});

async function viWaitFor(assertion: () => void, timeoutMs = 4000): Promise<void> {
  const deadline = Date.now() + timeoutMs;
  let lastError: unknown;
  while (Date.now() < deadline) {
    try {
      assertion();
      return;
    } catch (err) {
      lastError = err;
      await new Promise((resolve) => setTimeout(resolve, 25));
    }
  }
  throw lastError;
}
