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

  it('Slice 1: renders header utility bar + 4 primary tabs + default 3-Day Calendar view (plus Week & Day switcher) and toggles EN <-> 繁體中文 (zh-TW) persisted in localStorage', () => {
    const app = mountHolidayTripApp(root, {
      dataset: tripDataset,
      places,
      vaultEnvelope: encryptedVaultEnvelope,
    });

    expect(app.getItineraryViewMode()).toBe('3day');
    expect(root.querySelector('#itinerary-view-3day')?.getAttribute('aria-pressed')).toBe('true');
    expect(root.querySelector('#itinerary-view-week')?.getAttribute('aria-pressed')).toBe('false');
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
      'All 134 Places',
    ]);

    // Compact collapsible header menu starts closed with alert count badge
    const menuTrigger = root.querySelector<HTMLButtonElement>('#btn-header-menu');
    const menuPanel = root.querySelector<HTMLElement>('#header-menu-panel');
    expect(menuTrigger).not.toBeNull();
    expect(menuTrigger?.getAttribute('aria-expanded')).toBe('false');
    expect(menuTrigger?.getAttribute('aria-controls')).toBe('header-menu-panel');
    expect(menuTrigger?.hasAttribute('aria-haspopup')).toBe(false);
    expect(menuTrigger?.textContent).toContain('Menu');
    expect(menuTrigger?.textContent).toContain('4');
    expect(menuPanel?.hidden).toBe(true);

    // Open header dropdown menu and inspect utility items
    menuTrigger?.click();
    expect(menuTrigger?.getAttribute('aria-expanded')).toBe('true');
    expect(menuPanel?.hidden).toBe(false);

    const alertsBtn = root.querySelector<HTMLButtonElement>('#btn-open-alerts');
    expect(alertsBtn).not.toBeNull();
    expect(alertsBtn?.closest('#header-menu-panel')).toBe(menuPanel);
    expect(alertsBtn?.textContent).toContain('4');

    const vaultBtn = root.querySelector<HTMLButtonElement>('#btn-vault-status');
    expect(vaultBtn?.closest('#header-menu-panel')).toBe(menuPanel);
    expect(vaultBtn?.textContent).toContain('Unlock');

    const langBtn = root.querySelector<HTMLButtonElement>('#btn-lang-toggle');
    expect(langBtn?.closest('#header-menu-panel')).toBe(menuPanel);
    expect(langBtn?.textContent).toBe('繁體中文');

    // Toggle to zh-TW on default 3-Day Calendar view -> auto-closes menu & returns focus to #btn-header-menu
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
    expect(root.querySelector('#itinerary-view-3day')?.textContent).toBe('3 日檢視');
    expect(root.querySelector('#itinerary-view-week')?.textContent).toBe('週檢視');
    expect(root.querySelector('#itinerary-view-day')?.textContent).toBe('每日詳情');
    expect(root.querySelector('#cal3-range-heading')?.textContent).toBe('12/19 – 12/21');

    // Switch to Week view in zh-TW and verify week headings & authentic Taiwanese terms
    root.querySelector<HTMLButtonElement>('#itinerary-view-week')?.click();
    expect(app.getItineraryViewMode()).toBe('week');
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
      '全部 134 個地點',
    ]);

    // Verify authentic Taiwanese terminology + English proper names appear in rendered Week view
    expect(root.textContent).toContain('飯店');
    expect(root.textContent).toContain('導航');
    expect(root.textContent).toContain('分組行程');
    expect(root.textContent).toContain('Wynn & Encore Las Vegas');
    expect(root.textContent).toContain('SW Steakhouse');
    expect(root.textContent).not.toContain('永利');

    // Drill down to Day Details in zh-TW -> verifies 第 1 段, 第 1 天, 日期導覽 & ← 週檢視, then return to week view
    root.querySelector<HTMLButtonElement>('#calendar-day-2026-12-19')?.click();
    expect(app.getItineraryViewMode()).toBe('day');
    expect(root.textContent).toContain('第 1 段');
    expect(root.textContent).toContain('第 1 天');
    expect(root.querySelector('nav[aria-label="日期導覽"]')).not.toBeNull();
    expect(root.querySelector('#back-to-calendar')?.textContent).toBe('← 週檢視');
    root.querySelector<HTMLButtonElement>('#back-to-calendar')?.click();
    expect(app.getItineraryViewMode()).toBe('week');

    // Open menu and toggle back to EN
    root.querySelector<HTMLButtonElement>('#btn-header-menu')?.click();
    root.querySelector<HTMLButtonElement>('#btn-lang-toggle')?.click();
    expect(localStorage.getItem('holiday-trip-locale')).toBe('en');
    expect(document.documentElement.lang).toBe('en');
    expect(root.querySelector<HTMLElement>('#header-menu-panel')?.hidden).toBe(true);
  });

  it('Slice 2 (Issue 08): removes TravelerGroup filter UI, always renders unified All (7) across all 16 days, marks Dec 19–21 as SF & Amber only (僅 SF & Amber), and preserves Split Schedule & both Dec 26 split guides', () => {
    // Even if a browser still holds a stale legacy group key, UI always renders unified All (7) with zero filter controls
    localStorage.setItem('holiday-trip-group', 'couples-dec19-21');

    const app = mountHolidayTripApp(root, {
      dataset: tripDataset,
      places,
      vaultEnvelope: encryptedVaultEnvelope,
    });

    // Fresh mount defaults to 3-Day Calendar with ZERO traveler-group filter panels/chips; switch to Week view to inspect all 16 DayPlan summary tiles
    expect(app.getItineraryViewMode()).toBe('3day');
    root.querySelector<HTMLButtonElement>('#itinerary-view-week')?.click();
    expect(app.getItineraryViewMode()).toBe('week');
    expect(root.querySelectorAll('.group-filter-panel').length).toBe(0);
    expect(root.querySelectorAll('.group-chip-rail').length).toBe(0);
    expect(root.querySelectorAll('[id^="group-chip-"]').length).toBe(0);
    expect(root.querySelectorAll('[data-day-plan]').length).toBe(16);
    expect(root.querySelector('#calendar-day-2027-02-22')).not.toBeNull();

    // Dec 19, Dec 20, Dec 21 Calendar Summary tiles carry warm amber "SF & Amber only" badge instead of Split Schedule
    for (const couplesDate of ['2026-12-19', '2026-12-20', '2026-12-21']) {
      const tile = root.querySelector<HTMLElement>(`[data-day-plan="${couplesDate}"]`);
      expect(tile).not.toBeNull();
      const couplesBadge = tile?.querySelector<HTMLElement>('.badge.badge-amber.tabular-nums');
      expect(couplesBadge?.textContent?.trim()).toBe('SF & Amber only');
      expect(tile?.textContent).not.toContain('Split Schedule');
    }

    // Dec 26, Dec 28, Jan 2, Feb 22 Calendar Summary tiles preserve "⇄ Split Schedule" and do NOT show "SF & Amber only"
    for (const splitDate of ['2026-12-26', '2026-12-28', '2027-01-02', '2027-02-22']) {
      const tile = root.querySelector<HTMLElement>(`[data-day-plan="${splitDate}"]`);
      expect(tile).not.toBeNull();
      expect(tile?.textContent).toContain('⇄ Split Schedule');
      expect(tile?.textContent).not.toContain('SF & Amber only');
    }

    // Toggle to zh-TW -> verifies "僅 SF & Amber" on Dec 19–21 and "⇄ 分組行程" on Dec 26
    root.querySelector<HTMLButtonElement>('#btn-header-menu')?.click();
    root.querySelector<HTMLButtonElement>('#btn-lang-toggle')?.click();
    for (const couplesDate of ['2026-12-19', '2026-12-20', '2026-12-21']) {
      const tile = root.querySelector<HTMLElement>(`[data-day-plan="${couplesDate}"]`);
      expect(tile?.textContent).toContain('僅 SF & Amber');
      expect(tile?.textContent).not.toContain('分組行程');
    }
    expect(root.querySelector('[data-day-plan="2026-12-26"]')?.textContent).toContain('⇄ 分組行程');
    root.querySelector<HTMLButtonElement>('#btn-header-menu')?.click();
    root.querySelector<HTMLButtonElement>('#btn-lang-toggle')?.click();

    // Drill down to Dec 19 Day Details -> zero group filter panel, all 16 day pills, SF & Amber only badge + splitSummary preserved
    root.querySelector<HTMLButtonElement>('#calendar-day-2026-12-19')?.click();
    expect(app.getItineraryViewMode()).toBe('day');
    expect(root.querySelectorAll('.group-filter-panel').length).toBe(0);
    expect(root.querySelectorAll('[id^="group-chip-"]').length).toBe(0);
    expect(root.querySelectorAll('.day-pill').length).toBe(16);
    expect(root.querySelector('#day-pill-2026-12-19')?.getAttribute('aria-pressed')).toBe('true');
    expect(root.querySelector('.badge.badge-amber.tabular-nums')?.textContent?.trim()).toBe(
      'SF & Amber only',
    );
    expect(root.textContent).not.toContain('Split-Group Day');
    expect(root.textContent).toContain('Couples pre-trip arrival for Shengfu & Wanning');

    // Dec 21 Day Details -> carries SF & Amber only badge, shows Polin Wang's 5:00 PM Avis Cadillac CT5 pickup, Park MGM family reunion splitSummary & smoke-free tram warning
    root.querySelector<HTMLButtonElement>('#day-pill-2026-12-21')?.click();
    expect(root.querySelector('#header-active-leg')?.textContent).toContain('Leg 2');
    expect(root.querySelector('.badge.badge-amber.tabular-nums')?.textContent?.trim()).toBe(
      'SF & Amber only',
    );
    expect(root.textContent).toContain('2nd Rental Car Pick-Up: Avis Cadillac CT5 (Polin Wang)');
    expect(root.textContent).toContain('5:00 PM');
    expect(root.textContent).toContain('all 7 reunite at The Reserve at Park MGM & Soho Japanese Restaurant');
    expect(root.textContent).toContain('DO NOT exit at the middle "ARIA" station');
    expect(root.textContent).toContain('Vdara');
    expect(root.textContent).toContain('Level 2 Skybridge');
    const routeMapImg = root.querySelector<HTMLImageElement>('img.route-map-img');
    expect(routeMapImg).not.toBeNull();
    expect(routeMapImg?.getAttribute('src')).toBe('./images/park-mgm-smoke-free-route.webp');
    expect(routeMapImg?.getAttribute('alt')).toContain('Vdara');
    expect(root.querySelector('.route-map-caption')?.textContent).toContain('Momofuku');

    // Dec 27 Day Details -> Blossom at ARIA confirmed with zero Din Tai Fung overlap
    root.querySelector<HTMLButtonElement>('#day-pill-2026-12-27')?.click();
    expect(root.textContent).toContain('Dinner: Blossom at ARIA (Peking Duck Pre-Reserved');
    expect(root.textContent).not.toContain('DINNER OVERLAP');

    // Dec 28 Day Details -> both Avis rental returns render (Shengfu's Equinox + Polin's Cadillac CT5)
    root.querySelector<HTMLButtonElement>('#day-pill-2026-12-28')?.click();
    expect(root.textContent).toContain("Return Shengfu Wang's Avis Chevrolet Equinox (LAS)");
    expect(root.textContent).toContain("Return Polin Wang's Avis Cadillac CT5 (LAS)");

    // Dec 26 Day Details -> preserves Split-Group Day badge + BOTH Zion Shuttle card AND Antelope Canyon X hazard banner under unified All (7)
    root.querySelector<HTMLButtonElement>('#day-pill-2026-12-26')?.click();
    expect(root.querySelector('#day-pill-2026-12-26')?.getAttribute('aria-pressed')).toBe('true');
    expect(root.querySelector('#header-active-leg')?.textContent).toContain('Leg 3');
    expect(root.textContent).toContain('⇄ Split-Group Day');
    expect(root.textContent).not.toContain('SF & Amber only');
    expect(root.textContent).toContain('5:45 PM');
    expect(root.textContent).toContain('4-Step Route & Stop Maps');
    expect(root.textContent).toContain('Springdale Shuttle Stop 4');
    expect(root.textContent).toContain('AVOID APPLE MAPS');
    expect(root.textContent).toContain('RM9R+XH Page, Arizona');

    const mapLinks = Array.from(root.querySelectorAll<HTMLAnchorElement>('a.btn-maps'));
    expect(mapLinks.length).toBeGreaterThan(0);
    for (const link of mapLinks) {
      expect(link.href.startsWith('https://www.google.com/maps/')).toBe(true);
      expect(link.href.toLowerCase()).not.toContain('apple.com');
    }

    // Return to Calendar Summary -> all 16 days remain rendered
    root.querySelector<HTMLButtonElement>('#back-to-calendar')?.click();
    expect(app.getItineraryViewMode()).toBe('week');
    expect(root.querySelectorAll('[data-day-plan]').length).toBe(16);
    expect(root.querySelector('#calendar-day-2027-02-22')).not.toBeNull();
  });

  it('Slice 3: renders Tab 2 (0 group filter panels, 6 Flights, 4 Hotels / 13 Rooms, 2 confirmed Avis Rental Cars without hazard shortfall banner, SF & Amber only badges strictly on Dec 19–21 couples bookings including Dune & Avengers movies and Terrace Pointe Café & Tableau breakfasts, 18 Confirmed Dining Reservations & 5 Ticketed Attractions), Tab 3 (Region, Category, Open on Holiday, Korean sub-filter & zh-TW section codes), and Tab 4 (all 134 Places with HTTPS Google Maps links)', () => {
    mountHolidayTripApp(root, {
      dataset: tripDataset,
      places,
      vaultEnvelope: encryptedVaultEnvelope,
    });

    // Switch to Tab 2: Flights, Hotels & Transit (active Leg header hides outside Itinerary; zero group filter controls)
    root.querySelector<HTMLButtonElement>('#tab-btn-bookings')?.click();
    expect(root.querySelector('#header-active-leg')).toBeNull();
    expect(root.querySelectorAll('.group-filter-panel').length).toBe(0);
    expect(root.querySelectorAll('[id^="bookings-group-"]').length).toBe(0);
    expect(root.querySelectorAll('[data-flight-card]').length).toBe(6);
    expect(root.querySelectorAll('[data-hotel-stay]').length).toBe(4);
    expect(root.querySelectorAll('[data-hotel-room]').length).toBe(13);
    expect(root.querySelectorAll('[data-rental-car]').length).toBe(2);
    expect(root.querySelector('[data-rental-car="rental-avis-las"]')?.textContent).toContain(
      'Shengfu Wang',
    );
    expect(root.querySelector('[data-rental-car="rental-avis-las"]')?.textContent).toContain(
      '2ND VEHICLE CONFIRMED',
    );
    expect(
      root.querySelector('[data-rental-car="rental-avis-las"] .callout-banner.hazard'),
    ).toBeNull();
    expect(
      root.querySelector('[data-rental-car="rental-avis-las"] .callout-banner.sage'),
    ).not.toBeNull();
    expect(root.querySelector('[data-rental-car="rental-avis-las-2"]')?.textContent).toContain(
      'Polin Wang',
    );
    expect(root.querySelector('[data-rental-car="rental-avis-las-2"]')?.textContent).toContain(
      'Cadillac CT5',
    );
    expect(root.textContent).not.toContain('CAPACITY SHORTFALL');
    expect(root.textContent).toContain('5 Seats');
    expect(root.textContent).toContain('Confirmed Dining Reservations (18) & Ticketed Attractions (5)');
    expect(root.querySelectorAll('[data-ticketed-attraction]').length).toBe(5);
    expect(root.querySelectorAll('[data-dining-reservation]').length).toBe(18);
    expect(root.textContent).toContain('Jardin');

    // SF & Amber only badge appears ONLY on Stay 1 Wynn, AS 718, SW Steakhouse, Terrace Pointe Café, KABUTO EDOMAE SUSHI, Tableau, Dune: Part Three, and Avengers: Doomsday — never on All-7 or Dec 26 split bookings
    expect(root.querySelector('[data-flight-card="flight-1-as718"]')?.textContent).toContain(
      'SF & Amber only',
    );
    expect(root.querySelector('[data-flight-card="flight-2-wn4257"]')?.textContent).not.toContain(
      'SF & Amber only',
    );
    expect(root.querySelector('[data-flight-card="flight-3-as613"]')?.textContent).not.toContain(
      'SF & Amber only',
    );
    expect(root.querySelector('[data-hotel-stay="stay-1-wynn"]')?.textContent).toContain(
      'SF & Amber only',
    );
    expect(root.querySelector('[data-hotel-stay="stay-2-park-mgm"]')?.textContent).not.toContain(
      'SF & Amber only',
    );
    expect(
      root.querySelector('[data-dining-reservation="meal-01-sw-steakhouse"]')?.textContent,
    ).toContain('SF & Amber only');
    expect(
      root.querySelector('[data-dining-reservation="meal-02-terrace-pointe-cafe"]')?.textContent,
    ).toContain('SF & Amber only');
    expect(
      root.querySelector('[data-dining-reservation="meal-02-kabuto"]')?.textContent,
    ).toContain('SF & Amber only');
    expect(
      root.querySelector('[data-dining-reservation="meal-04-tableau"]')?.textContent,
    ).toContain('SF & Amber only');
    expect(
      root.querySelector('[data-dining-reservation="meal-05-soho-japanese"]')?.textContent,
    ).not.toContain('SF & Amber only');
    expect(
      root.querySelector(
        '[data-dining-reservation="meal-08b-scout-christmas-breakfast"]',
      )?.textContent,
    ).not.toContain('SF & Amber only');
    expect(
      root.querySelector('[data-dining-reservation="meal-12-enka-izakaya"]')?.textContent,
    ).not.toContain('SF & Amber only');
    expect(
      root.querySelector('[data-dining-reservation="meal-15-le-garage-sausalito"]')?.textContent,
    ).not.toContain('SF & Amber only');
    expect(
      root.querySelector('[data-ticketed-attraction="show-dune-part-three"]')?.textContent,
    ).toContain('SF & Amber only');
    expect(
      root.querySelector('[data-ticketed-attraction="show-avengers-doomsday"]')?.textContent,
    ).toContain('SF & Amber only');
    expect(
      root.querySelector('[data-ticketed-attraction="show-sphere-wizard-of-oz"]')?.textContent,
    ).not.toContain('SF & Amber only');
    expect(
      root.querySelector('[data-ticketed-attraction="tour-antelope-canyon-x"]')?.textContent,
    ).not.toContain('SF & Amber only');
    expect(
      root.querySelector('[data-ticketed-attraction="tour-muir-woods-parking"]')?.textContent,
    ).not.toContain('SF & Amber only');
    expect(root.querySelectorAll('#panel-bookings .badge-amber').length).toBe(8);

    // Toggle zh-TW briefly on Tab 2 to verify 5 人座, 駕駛人 & 僅 SF & Amber badges
    root.querySelector<HTMLButtonElement>('#btn-header-menu')?.click();
    root.querySelector<HTMLButtonElement>('#btn-lang-toggle')?.click();
    expect(root.textContent).toContain('5 人座');
    expect(root.textContent).toContain('駕駛人: Polin Wang');
    expect(root.textContent).toContain('4 站路線與站點導航');
    expect(root.querySelector('[data-hotel-stay="stay-1-wynn"]')?.textContent).toContain(
      '僅 SF & Amber',
    );
    expect(root.querySelector('[data-flight-card="flight-1-as718"]')?.textContent).toContain(
      '僅 SF & Amber',
    );
    expect(
      root.querySelector('[data-ticketed-attraction="show-dune-part-three"]')?.textContent,
    ).toContain('僅 SF & Amber');
    expect(
      root.querySelector('[data-dining-reservation="meal-05-soho-japanese"]')?.textContent,
    ).not.toContain('僅 SF & Amber');
    root.querySelector<HTMLButtonElement>('#btn-header-menu')?.click();
    root.querySelector<HTMLButtonElement>('#btn-lang-toggle')?.click();

    // Switch to Tab 3: Dining & Activity Guides (74 entries across 9 sections after rev 302 guide cleanup)
    root.querySelector<HTMLButtonElement>('#tab-btn-guides')?.click();
    expect(root.querySelectorAll('[data-guide-card]').length).toBe(74);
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

    // Reset via Clear -> restores all 74 entries
    root.querySelector<HTMLButtonElement>('#guides-search-clear')?.click();
    expect(root.querySelectorAll('[data-guide-card]').length).toBe(74);

    // Section filter: Zion & Springdale Confirmed Dining & Meal Plan (Sec 2.1 -> 7 entries)
    root.querySelector<HTMLButtonElement>('#guide-sec-zionDining')?.click();
    expect(root.querySelectorAll('[data-guide-card]').length).toBe(7);
    const zionDiningText = root.querySelector('#panel-guides')?.textContent ?? '';
    expect(zionDiningText).toContain('Scout Bar and Grill');
    expect(zionDiningText).toContain('Spotted Dog Cafe');
    expect(zionDiningText).toContain('Red Rock Grill');
    expect(zionDiningText).toContain("Oscar's Cafe");
    expect(zionDiningText).toContain('Bonrue Bakery');
    expect(zionDiningText).toContain('Bit & Spur Restaurant & Saloon');

    // Section filter: Zion & Springdale Parking, Shuttle & Transit Strategy (Sec 2.2 -> 4 entries)
    root.querySelector<HTMLButtonElement>('#guide-sec-zionTransitStrategy')?.click();
    expect(root.querySelectorAll('[data-guide-card]').length).toBe(4);
    expect(root.querySelector('#panel-guides')?.textContent ?? '').toContain(
      'Springdale Shuttle Stop 5 (Bumbleberry Inn)',
    );

    // Reset via Clear -> Open on Holiday filter shows only verified 'open' venues (54), excluding Jardin, Awakening, TrainTown & Bonrue/Bit & Spur/King's Landing
    root.querySelector<HTMLButtonElement>('#guides-search-clear')?.click();
    root.querySelector<HTMLButtonElement>('#guide-tag-open-on-holiday')?.click();
    expect(root.querySelectorAll('[data-guide-card]').length).toBe(54);
    const guidesPanelText = root.querySelector('#panel-guides')?.textContent ?? '';
    expect(guidesPanelText).not.toContain('Permanently Closed');
    expect(guidesPanelText).not.toContain('Closed for Winter');

    // Verify zh-TW localized section kicker (分頁二 · 第 1 節, 第 2.1 節 & 第 2.2 節) and 節慶照常營業 chip
    root.querySelector<HTMLButtonElement>('#btn-lang-toggle')?.click();
    expect(root.textContent).toContain('分頁二 · 第 1 節');
    expect(root.textContent).toContain('分頁二 · 第 2.1 節');
    expect(root.textContent).toContain('分頁二 · 第 2.2 節');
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

    // Switch to Tab 4: All 134 Places Directory
    root.querySelector<HTMLButtonElement>('#tab-btn-places')?.click();
    const placeCards = root.querySelectorAll('[data-place-card]');
    expect(placeCards.length).toBe(134);

    const allPlaceMapButtons = Array.from(
      root.querySelectorAll<HTMLAnchorElement>('[data-place-card] a.btn-maps'),
    );
    expect(allPlaceMapButtons.length).toBe(134);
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

  it('Slice 4: opens focus-trapped ActionAlert <dialog> drawer surfacing the 4 high-consequence open alerts, 12 chronological cutoffs (omitting alert-07, cutoff-03 & cancelled cutoff-05-momofuku), and 2026 closures without Google Maps buttons on permanently-closed venues', () => {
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

    // Strictly 4 high-consequence open ActionAlerts (alert-07 removed; alert-08 Muir Woods added)
    const alertCards = Array.from(dialog?.querySelectorAll<HTMLElement>('article.editorial-card') ?? []);
    expect(alertCards.map((card) => card.id)).toEqual([
      'alert-02-second-vehicle-flights-nua-id',
      'alert-03-kabuto-allergy-and-wynn-credits',
      'alert-04-antelope-waivers-and-navigation',
      'alert-08-muir-woods-voucher-and-driver',
    ]);
    expect(dialog?.querySelector('#alert-07-sonoma-cutoffs-and-jan1-brunch')).toBeNull();

    // alert-02 has zero driving Maps buttons (packing physical IDs/cards, park passes & online seat checks)
    const alert02 = dialog?.querySelector<HTMLElement>('#alert-02-second-vehicle-flights-nua-id');
    expect(alert02?.textContent).toContain(
      'Pack Licenses/Cards, Park Passes + Photo IDs, Partner Check-In ID & Flight Checks',
    );
    expect(alert02?.querySelectorAll('a.btn-maps').length).toBe(0);

    // alert-03 links only KABUTO EDOMAE SUSHI — zero Jardin/Awakening/Tableau/Terrace Pointe navigate buttons
    const alert03 = dialog?.querySelector<HTMLElement>('#alert-03-kabuto-allergy-and-wynn-credits');
    expect(alert03?.textContent).toContain('KABUTO EDOMAE SUSHI Allergy Notice & 24-Hr Cancel Cutoff');
    const alert03MapButtons = Array.from(alert03?.querySelectorAll<HTMLAnchorElement>('a.btn-maps') ?? []);
    expect(alert03MapButtons.length).toBe(1);
    expect(alert03MapButtons[0]?.textContent).toContain('KABUTO EDOMAE SUSHI');
    const allAlertMapText = alertCards
      .flatMap((c) => Array.from(c.querySelectorAll('a.btn-maps')).map((a) => a.textContent ?? ''))
      .join(' ');
    expect(allAlertMapText).not.toContain('Jardin');
    expect(allAlertMapText).not.toContain('Awakening');

    // Strictly 12 real chronological cutoffs (cutoff-03 non-cutoff & cancelled cutoff-05-momofuku removed; cutoff-11 Muir Woods added)
    const cutoffRows = Array.from(dialog?.querySelectorAll<HTMLElement>('[data-cutoff-id]') ?? []);
    expect(cutoffRows.length).toBe(12);
    expect(dialog?.querySelector('[data-cutoff-id="cutoff-11-muir-woods-parking"]')).not.toBeNull();
    expect(dialog?.querySelector('[data-cutoff-id="cutoff-05-momofuku"]')).toBeNull();
    expect(dialog?.querySelector('[data-cutoff-id="cutoff-03-zion-nua-window"]')).toBeNull();

    const dialogText = dialog?.textContent ?? '';
    expect(dialogText).not.toContain('doco.kJ4K7BKtuXFsDvENuWTLNA');
    expect(dialogText).not.toContain('Remaining Pet Fee');
    expect(dialogText).not.toContain('ARIA Dinner Overlap');
    expect(dialogText).toContain('Zion Canyon Hot Springs');
    expect(dialogText).toContain('Sun, Dec 20 at 5:00 PM PT');
    expect(dialogText).toContain('Avis Cadillac CT5');
    expect(dialogText).toContain(
      'Red Cliffs Lodge Zion (3 rooms, Dec 23–27) free cancellation deadline',
    );
    expect(dialogText).toContain('Bonrue Bakery');
    expect(dialogText).toContain('Bit & Spur Restaurant & Saloon');
    expect(dialogText).toContain("King's Landing Bistro");
    expect(dialogText).toContain('Jardin');
    expect(dialogText).toContain('Awakening');
    expect(dialogText).toContain('Castle Dome Café');

    // Permanently-closed venues render their warning text WITHOUT a Google Maps navigate button
    for (const closedId of ['jardin-encore', 'awakening-wynn-theater']) {
      const closedRow = dialog?.querySelector<HTMLElement>(`[data-closure-place="${closedId}"]`);
      expect(closedRow).not.toBeNull();
      expect(closedRow?.querySelectorAll('a.btn-maps').length).toBe(0);
    }
    // Non-permanently-closed restricted venues (e.g. holiday-schedule-warning) retain their Maps button
    const hotSpringsRow = dialog?.querySelector<HTMLElement>(
      '[data-closure-place="zion-canyon-hot-springs"]',
    );
    expect(hotSpringsRow?.querySelectorAll('a.btn-maps').length).toBe(1);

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

    // Zero card over-nesting in 3-Day Calendar view
    expect(root.querySelectorAll('.sub-panel .sub-panel').length).toBe(0);
    expect(root.querySelectorAll('.editorial-card .editorial-card').length).toBe(0);

    // Drill down to Dec 19 Day Details -> reveals inline lodging & flight vault records with max 2 card levels
    root.querySelector<HTMLButtonElement>('#cal3-day-2026-12-19')?.click();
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

  it('Slice 6: translates all tabs, 3-Day Calendar, Week Summary, Day Details, alerts drawer, and unlocked BookingVault into authentic Taiwan Mandarin (zh-TW) and traps Tab focus inside open dialogs', async () => {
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

    expect(root.textContent).toContain('3 日檢視');
    expect(root.textContent).toContain('週檢視');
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
    expect(root.textContent).toContain('租車');
    expect(root.textContent).toContain('導航');

    // Switch to Week view to verify 飯店 & drill down to Dec 26 Day Details in zh-TW -> verifies 接駁車 & Plus Code
    root.querySelector<HTMLButtonElement>('#itinerary-view-week')?.click();
    expect(root.textContent).toContain('飯店');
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

    // Tab 1 (Itinerary — 3-Day Calendar + Week Summary + Day Details): zh-TW UI chrome + English person/venue names
    expect(root.textContent).toContain('每日行程');
    expect(root.textContent).toContain('3 日檢視');
    expect(root.textContent).toContain('Wynn & Encore Las Vegas');
    for (const banned of bannedProperNames) {
      expect(root.textContent).not.toContain(banned);
    }

    root.querySelector<HTMLButtonElement>('#itinerary-view-week')?.click();
    expect(root.textContent).toContain('週檢視');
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

    // Tab 3 (Dining & Sights) & Tab 4 (All 134 Places): all 134 place cards render exact English names in zh-TW
    root.querySelector<HTMLButtonElement>('#tab-btn-guides')?.click();
    for (const banned of bannedProperNames) {
      expect(root.textContent).not.toContain(banned);
    }

    root.querySelector<HTMLButtonElement>('#tab-btn-places')?.click();
    expect(root.querySelectorAll('[data-place-card]').length).toBe(134);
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
    expect(alertsText).toContain('Polin Wang');
    expect(alertsText).toContain('Avis Cadillac CT5');
    for (const banned of bannedProperNames) {
      expect(alertsText).not.toContain(banned);
    }
  });

  it('Slice 8 (Issues 05 & 10): renders default 3-Day Calendar + switchable Sun–Sat 7-slot Week Summary grids with Dec 13–18 padding cells, verified Google Maps links on all 16 days, top-of-view drill-down focus, session-only view state (always 3day on reload), and empty-day back button', () => {
    const app = mountHolidayTripApp(root, {
      dataset: tripDataset,
      places,
      vaultEnvelope: encryptedVaultEnvelope,
    });

    const main = root.querySelector<HTMLElement>('#main-view');
    expect(main?.classList.contains('app-main')).toBe(true);
    expect(main?.getAttribute('data-itinerary-view')).toBe('3day');

    // Switch to Week Summary via #itinerary-view-week
    root.querySelector<HTMLButtonElement>('#itinerary-view-week')?.click();
    expect(app.getItineraryViewMode()).toBe('week');
    expect(root.querySelector('#main-view')?.getAttribute('data-itinerary-view')).toBe('week');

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

    // Fresh reload / remount ALWAYS starts back on '3day' (3-Day Calendar)
    const reloadedApp = mountHolidayTripApp(root, {
      dataset: tripDataset,
      places,
      vaultEnvelope: encryptedVaultEnvelope,
    });
    expect(reloadedApp.getItineraryViewMode()).toBe('3day');

    // Switch to Week, drill down & return via #back-to-calendar -> switches back to 'week' and restores focus to #calendar-day-2026-12-25
    root.querySelector<HTMLButtonElement>('#itinerary-view-week')?.click();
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
    expect(emptyApp.getItineraryViewMode()).toBe('3day');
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
