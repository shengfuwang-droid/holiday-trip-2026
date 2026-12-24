// @vitest-environment happy-dom
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { beforeEach, describe, expect, it } from 'vitest';
import {
  PRINTED_HIKING_GUIDE_16_TRAIL_IDS,
  ZION_TRAIL_MAP_DATA,
  encryptedVaultEnvelope,
  places,
  placesById,
  tripDataset,
} from '../src/data/index.ts';
import { type HolidayTripAppController, mountHolidayTripApp } from '../src/ui/index.ts';
import { clearMemoryStorageFallback } from '../src/utils/index.ts';
import { validateStaticTextContent } from '../src/validation/index.ts';

const REPO_ROOT = resolve(import.meta.dirname, '..');

describe('Issue 11: Interactive Zion National Park Trail & Shuttle Map Sub-Page', () => {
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

  function expectStructuralInvariants(): void {
    expect(root.querySelectorAll('[role="tab"]').length).toBe(4);
    expect(root.querySelectorAll('.editorial-card .editorial-card').length).toBe(0);
    expect(root.querySelectorAll('.sub-panel .sub-panel').length).toBe(0);
    const anchors = Array.from(root.querySelectorAll<HTMLAnchorElement>('a[href]'));
    expect(anchors.length).toBeGreaterThan(0);
    for (const a of anchors) {
      expect(a.getAttribute('target')).toBe('_blank');
      expect(a.getAttribute('rel')).toBe('noopener noreferrer');
      expect(a.href.toLowerCase()).not.toContain('maps.apple.com');
    }
  }

  it('validates complete NPS dataset integrity: 28 individual trails across 5 regions, 9 Canyon stops, 9 Springdale stops, Dec 2026 conditions, 100% HTTPS Google Maps, zero banned zh-TW or stroller/senior terms', () => {
    expect(ZION_TRAIL_MAP_DATA.zones.map((z) => z.id)).toEqual(['canyon', 'parkwide', 'kolob']);
    expect(ZION_TRAIL_MAP_DATA.regions.map((r) => r.id)).toEqual([
      'zion-canyon',
      'east-rim',
      'kolob-canyons',
      'kolob-terrace',
      'southwest-desert',
    ]);
    expect(ZION_TRAIL_MAP_DATA.canyonStops.length).toBe(9);
    expect(ZION_TRAIL_MAP_DATA.springdaleStops.length).toBe(9);
    expect(ZION_TRAIL_MAP_DATA.familyHotelsMarker.id).toBe('family-hotels');
    expect(ZION_TRAIL_MAP_DATA.trails.length).toBe(28);
    expect(PRINTED_HIKING_GUIDE_16_TRAIL_IDS.length).toBe(16);

    // Down-canyon-only Canyon Shuttle Stops: 2, 3, and 8
    expect(
      ZION_TRAIL_MAP_DATA.canyonStops.filter((s) => s.downCanyonOnly).map((s) => s.stopCode),
    ).toEqual(['2', '3', '8']);

    // All 9 Springdale stops are flag-stops, with S4 & S5 marked adjacent to family hotel
    expect(ZION_TRAIL_MAP_DATA.springdaleStops.every((s) => s.flagStop)).toBe(true);
    expect(
      ZION_TRAIL_MAP_DATA.springdaleStops
        .filter((s) => s.adjacentToFamilyHotels)
        .map((s) => s.stopCode),
    ).toEqual(['S4', 'S5']);

    // Every region has >= 1 trail
    for (const reg of ZION_TRAIL_MAP_DATA.regions) {
      expect(ZION_TRAIL_MAP_DATA.trails.some((tr) => tr.region === reg.id)).toBe(true);
    }

    // Only Pa'rus Trail allows pets & bikes
    expect(
      ZION_TRAIL_MAP_DATA.trails.filter((tr) => tr.petsAllowed).map((tr) => tr.id),
    ).toEqual(['parus-trail']);
    expect(
      ZION_TRAIL_MAP_DATA.trails.filter((tr) => tr.bikesAllowed).map((tr) => tr.id),
    ).toEqual(['parus-trail']);

    // Permit-required trails: Angels Landing & The Subway
    expect(
      ZION_TRAIL_MAP_DATA.trails.filter((tr) => tr.permitRequired).map((tr) => tr.id),
    ).toEqual(['angels-landing', 'subway-left-fork']);

    // Verified Dec 2026 closures & reopenings
    const byId = new Map(ZION_TRAIL_MAP_DATA.trails.map((tr) => [tr.id, tr]));
    expect(byId.get('watchman-trail')?.status).toBe('closed');
    expect(byId.get('hidden-canyon-trail')?.status).toBe('closed');
    expect(byId.get('northgate-peaks-trail')?.status).toBe('closed');
    expect(byId.get('lava-point-west-rim-top-down')?.status).toBe('closed');
    expect(byId.get('hop-valley-trail')?.status).toBe('closed');
    expect(byId.get('lower-emerald-pool')?.status).toBe('open');
    expect(byId.get('lower-emerald-pool')?.summary.en).toContain('June 10, 2025');
    expect(byId.get('weeping-rock-trail')?.status).toBe('seasonal-caution');
    expect(byId.get('weeping-rock-trail')?.winterAndSafetyNote.en).toContain('Reopened Sept 5, 2025');

    // Referential integrity on optional placeId + 100% HTTPS Google Maps URLs
    for (const tr of ZION_TRAIL_MAP_DATA.trails) {
      expect(tr.googleMapsUrl).toMatch(/^https:\/\/www\.google\.com\/maps\//);
      if (tr.placeId) {
        expect(placesById.has(tr.placeId)).toBe(true);
      }
      expect(tr.zones.length).toBeGreaterThan(0);
      expect(tr.zones).toContain(tr.defaultZone);
      for (const z of tr.zones) {
        expect(tr.svgPaths[z]).toBeDefined();
      }
    }
    for (const st of [
      ...ZION_TRAIL_MAP_DATA.canyonStops,
      ...ZION_TRAIL_MAP_DATA.springdaleStops,
      ZION_TRAIL_MAP_DATA.familyHotelsMarker,
    ]) {
      expect(st.googleMapsUrl).toMatch(/^https:\/\/www\.google\.com\/maps\//);
      if (st.placeId) {
        expect(placesById.has(st.placeId)).toBe(true);
      }
    }

    // Source files pass static zh-TW & zero-stroller/wheelchair/senior guardrails
    for (const relPath of ['src/data/zion-trail-map.ts', 'src/ui/zion-trail-map.ts']) {
      const src = readFileSync(resolve(REPO_ROOT, relPath), 'utf8');
      expect(validateStaticTextContent(src, relPath)).toEqual([]);
      expect(src).not.toMatch(
        /\b(?:stroller|wheelchair|step-free|seniors?|elderly|mobility)\b|推車|嬰兒車|輪椅|無障礙|長輩|免爬坡|♿|🦯/iu,
      );
    }
  });

  it('allows selecting EVERY single trail from the uploaded NPS Zion Information Guide via #zion-map-trail-select, 1-tap quick-pick pills, AND direct SVG trail taps', () => {
    const app = mount();
    app.openZionTrailMap();
    expect(app.getGuidesSubView()).toBe('zion-map');

    const printedSheetTrailIds: readonly string[] = [
      ...PRINTED_HIKING_GUIDE_16_TRAIL_IDS,
      'angels-landing',
      'hop-valley-trail',
    ];
    expect(printedSheetTrailIds.length).toBe(18);

    // 1. Select every printed brochure trail via the top <select id="zion-map-trail-select">
    for (const trailId of printedSheetTrailIds) {
      const expectedTrail = ZION_TRAIL_MAP_DATA.trails.find((tr) => tr.id === trailId)!;
      expect(expectedTrail).toBeDefined();

      const selectEl = root.querySelector<HTMLSelectElement>('#zion-map-trail-select');
      expect(selectEl).not.toBeNull();
      const optionEl = selectEl?.querySelector<HTMLOptionElement>(`option[value="${trailId}"]`);
      expect(optionEl).not.toBeNull();

      selectEl!.value = trailId;
      selectEl!.dispatchEvent(new Event('change', { bubbles: true }));

      // SVG map automatically switches to a zone displaying that trail and highlights its SVG path
      const activeSvg = root.querySelector<SVGElement>('#zion-interactive-svg');
      expect(activeSvg).not.toBeNull();
      const activeZone = activeSvg?.getAttribute('data-active-zone');
      expect(expectedTrail.zones).toContain(activeZone);

      const svgPathNode = root.querySelector<SVGElement>(
        `#zion-interactive-svg .zion-svg-trail[data-trail-id="${trailId}"]`,
      );
      expect(svgPathNode).not.toBeNull();
      expect(svgPathNode?.getAttribute('data-selected')).toBe('true');

      // Quick-pick brochure pill reflects aria-pressed="true"
      const quickPill = root.querySelector<HTMLButtonElement>(`#zion-quick-trail-${trailId}`);
      expect(quickPill).not.toBeNull();
      expect(quickPill?.getAttribute('aria-pressed')).toBe('true');

      // Inspector displays full details & verified HTTPS Google Maps link for that exact trail
      const inspector = root.querySelector<HTMLElement>('#zion-map-inspector');
      expect(inspector?.getAttribute('data-inspected-kind')).toBe('trail');
      expect(inspector?.getAttribute('data-inspected-id')).toBe(trailId);
      expect(inspector?.textContent).toContain(expectedTrail.name.en);
      expect(inspector?.textContent).toContain(expectedTrail.roundTripDistance.en);
      const mapsLink = inspector?.querySelector<HTMLAnchorElement>('a.btn-maps');
      expect(mapsLink?.href).toBe(expectedTrail.googleMapsUrl);
    }

    // 2. Specifically verify Canyon Overlook Trail is drawn & tappable right on the default Canyon SVG view east of the tunnel, AND Kolob trails are tappable on the Kolob SVG view
    for (const trailId of printedSheetTrailIds) {
      const expectedTrail = ZION_TRAIL_MAP_DATA.trails.find((tr) => tr.id === trailId)!;
      root.querySelector<HTMLButtonElement>(`#zion-zone-${expectedTrail.defaultZone}`)?.click();

      // Switch to a different trail first or shuttle stop so tapping the SVG path proves live selection
      const stopNode = root.querySelector<SVGElement>('#zion-interactive-svg .zion-svg-stop');
      if (stopNode) {
        stopNode.dispatchEvent(new Event('click', { bubbles: true }));
      }

      const targetSvgTrail = root.querySelector<SVGElement>(
        `#zion-interactive-svg .zion-svg-trail[data-trail-id="${trailId}"]`,
      );
      expect(targetSvgTrail).not.toBeNull();
      targetSvgTrail?.dispatchEvent(new Event('click', { bubbles: true }));

      expect(root.querySelector('#zion-map-inspector')?.getAttribute('data-inspected-id')).toBe(
        trailId,
      );
      expect(root.querySelector<HTMLSelectElement>('#zion-map-trail-select')?.value).toBe(trailId);
    }

    expectStructuralInvariants();
  });

  it('launches Zion Trail Map from Itinerary toolbar, Zion Day Details, Dec 26 Shuttle Card, Bookings tab, Header Menu, and Dining & Sights banner, and returns cleanly via #btn-zion-map-back', () => {
    const app = mount();
    expect(app.getGuidesSubView()).toBe('directory');

    // 1. Launch from Itinerary top toolbar (#btn-open-zion-map) -> Back returns to Itinerary
    const itinBtn = root.querySelector<HTMLButtonElement>('#btn-open-zion-map');
    expect(itinBtn).not.toBeNull();
    itinBtn?.click();
    expect(root.querySelector('#panel-zion-trail-map')).not.toBeNull();
    expect(root.querySelector('#btn-zion-map-back')).not.toBeNull();
    expectStructuralInvariants();

    root.querySelector<HTMLButtonElement>('#btn-zion-map-back')?.click();
    expect(root.querySelector('#panel-itinerary')).not.toBeNull();
    expect(app.getGuidesSubView()).toBe('directory');

    // 2. Drill into Sat Dec 26 Day Details -> Launch from #btn-shuttle-zion-map (pre-selects Riverside Walk!)
    root.querySelector<HTMLButtonElement>('#itinerary-view-week')?.click();
    root.querySelector<HTMLButtonElement>('#calendar-day-2026-12-26')?.click();
    expect(root.querySelector('#btn-day-zion-map')).not.toBeNull();
    const shuttleBtn = root.querySelector<HTMLButtonElement>('#btn-shuttle-zion-map');
    expect(shuttleBtn).not.toBeNull();
    shuttleBtn?.click();
    expect(root.querySelector('#zion-map-inspector')?.getAttribute('data-inspected-id')).toBe(
      'riverside-walk',
    );
    root.querySelector<HTMLButtonElement>('#btn-zion-map-back')?.click();
    expect(root.querySelector('#panel-itinerary')).not.toBeNull();
    expect(app.getItineraryViewMode()).toBe('day');

    // 3. Launch from Bookings & Transit (#tab-btn-bookings -> #btn-shuttle-zion-map) -> Back returns to Bookings
    root.querySelector<HTMLButtonElement>('#tab-btn-bookings')?.click();
    root.querySelector<HTMLButtonElement>('#btn-shuttle-zion-map')?.click();
    expect(root.querySelector('#panel-zion-trail-map')).not.toBeNull();
    root.querySelector<HTMLButtonElement>('#btn-zion-map-back')?.click();
    expect(root.querySelector('#sec-transit')).not.toBeNull();

    // 4. Launch from Header Menu (#btn-header-menu -> #btn-menu-zion-map)
    root.querySelector<HTMLButtonElement>('#btn-header-menu')?.click();
    const menuMapBtn = root.querySelector<HTMLButtonElement>('#btn-menu-zion-map');
    expect(menuMapBtn).not.toBeNull();
    menuMapBtn?.click();
    expect(root.querySelector<HTMLElement>('#header-menu-panel')?.hidden).toBe(true);
    expect(root.querySelector('#panel-zion-trail-map')).not.toBeNull();
    root.querySelector<HTMLButtonElement>('#btn-zion-map-back')?.click();
    expect(root.querySelector('#sec-transit')).not.toBeNull();

    // 5. Launch from Dining & Sights featured banner (#btn-guides-banner-zion-map) and toggle switcher
    root.querySelector<HTMLButtonElement>('#tab-btn-guides')?.click();
    expect(root.querySelector('#guides-view-directory')?.getAttribute('aria-pressed')).toBe('true');
    expect(root.querySelector('#guides-view-zion-map')?.getAttribute('aria-pressed')).toBe('false');
    root.querySelector<HTMLButtonElement>('#btn-guides-banner-zion-map')?.click();
    expect(root.querySelector('#guides-view-zion-map')?.getAttribute('aria-pressed')).toBe('true');
    expect(root.querySelector('#panel-zion-trail-map')).not.toBeNull();

    root.querySelector<HTMLButtonElement>('#guides-view-directory')?.click();
    expect(root.querySelector('#guides-results')).not.toBeNull();
    expectStructuralInvariants();
  });

  it('supports shuttle stop inspection, zoom/layer controls, directory filters, Show on Map, and bilingual en <-> zh-TW parity in Full & Phone view', () => {
    const app = mount();
    app.openZionTrailMap();

    // Tap Canyon Stop 2 (Museum — Down-canyon ONLY) on SVG map
    const stop2 = root.querySelector<SVGElement>(
      '#zion-interactive-svg .zion-svg-stop[data-stop-id="canyon-2"]',
    );
    expect(stop2).not.toBeNull();
    stop2?.dispatchEvent(new Event('click', { bubbles: true }));
    const inspector = root.querySelector<HTMLElement>('#zion-map-inspector');
    expect(inspector?.getAttribute('data-inspected-kind')).toBe('stop');
    expect(inspector?.getAttribute('data-inspected-id')).toBe('canyon-2');
    expect(inspector?.textContent).toContain('Down-Canyon Shuttle ONLY');

    // Click connected Pa'rus Trail chip inside stop inspector -> jumps inspector back to trail
    root
      .querySelector<HTMLButtonElement>('#zion-map-inspector [data-inspect-trail-id="parus-trail"]')
      ?.click();
    expect(root.querySelector('#zion-map-inspector')?.getAttribute('data-inspected-id')).toBe(
      'parus-trail',
    );

    // Tap Family Hotel marker (★ Red Cliffs Lodge Zion between S4 & S5)
    root
      .querySelector<SVGElement>('#zion-interactive-svg .zion-svg-stop[data-stop-id="family-hotels"]')
      ?.dispatchEvent(new Event('click', { bubbles: true }));
    expect(root.querySelector('#zion-map-inspector')?.textContent).toContain(
      'Red Cliffs Lodge Zion',
    );

    // Zoom controls update viewBox & zoom readout
    const initialVb = root.querySelector('#zion-interactive-svg')?.getAttribute('viewBox');
    expect(root.querySelector('#zion-map-zoom-reset')?.textContent).toBe('100%');
    root.querySelector<HTMLButtonElement>('#zion-map-zoom-in')?.click();
    expect(root.querySelector('#zion-map-zoom-reset')?.textContent).toBe('140%');
    const zoomedVb = root.querySelector('#zion-interactive-svg')?.getAttribute('viewBox');
    expect(zoomedVb).not.toBe(initialVb);
    root.querySelector<HTMLButtonElement>('#zion-map-zoom-reset')?.click();
    expect(root.querySelector('#zion-map-zoom-reset')?.textContent).toBe('100%');
    expect(root.querySelector('#zion-interactive-svg')?.getAttribute('viewBox')).toBe(initialVb);

    // Layer toggles hide/show closed routes, Springdale stops, Canyon shuttle, and distance ruler
    expect(root.querySelectorAll('#zion-interactive-svg .zion-svg-distance-ruler').length).toBe(1);
    root.querySelector<HTMLButtonElement>('#zion-layer-scale')?.click();
    expect(root.querySelectorAll('#zion-interactive-svg .zion-svg-distance-ruler').length).toBe(0);

    expect(
      root.querySelector('#zion-interactive-svg .zion-svg-trail[data-trail-id="watchman-trail"]'),
    ).not.toBeNull();
    root.querySelector<HTMLButtonElement>('#zion-layer-closed')?.click();
    expect(
      root.querySelector('#zion-interactive-svg .zion-svg-trail[data-trail-id="watchman-trail"]'),
    ).toBeNull();

    // Directory filters & "Show on Map" (#zion-focus-trail-<id>)
    expect(root.querySelectorAll('[data-zion-trail-card]').length).toBe(28);
    root.querySelector<HTMLButtonElement>('#zion-filter-quick-pets')?.click();
    expect(root.querySelectorAll('[data-zion-trail-card]').length).toBe(1);
    root.querySelector<HTMLButtonElement>('#zion-filter-quick-trip')?.click();
    expect(root.querySelectorAll('[data-zion-trail-card]').length).toBe(5);
    root.querySelector<HTMLButtonElement>('#zion-filter-quick-brochure')?.click();
    expect(root.querySelectorAll('[data-zion-trail-card]').length).toBe(18);
    root.querySelector<HTMLButtonElement>('#zion-trail-clear')?.click();
    expect(root.querySelectorAll('[data-zion-trail-card]').length).toBe(28);

    // Filtering by Kolob Canyons region syncs SVG map zone to 'kolob'
    root.querySelector<HTMLButtonElement>('#zion-filter-region-kolob-canyons')?.click();
    expect(root.querySelector('#zion-interactive-svg')?.getAttribute('data-active-zone')).toBe(
      'kolob',
    );
    expect(root.querySelectorAll('[data-zion-trail-card]').length).toBe(4);

    // Reset filters, search for "East Mesa", and click Show on Map -> switches to 'parkwide'
    root.querySelector<HTMLButtonElement>('#zion-trail-clear')?.click();
    const searchInput = root.querySelector<HTMLInputElement>('#zion-trail-search')!;
    searchInput.value = 'East Mesa';
    searchInput.dispatchEvent(new Event('input', { bubbles: true }));
    expect(root.querySelectorAll('[data-zion-trail-card]').length).toBe(1);
    root
      .querySelector<HTMLButtonElement>('#zion-focus-trail-observation-point-east-mesa')
      ?.click();
    expect(root.querySelector('#zion-interactive-svg')?.getAttribute('data-active-zone')).toBe(
      'parkwide',
    );
    expect(root.querySelector('#zion-map-inspector')?.getAttribute('data-inspected-id')).toBe(
      'observation-point-east-mesa',
    );

    // Switch to zh-TW AND Phone view -> verify Taiwan Mandarin copy, English proper names, and 4 bottom tabs
    root.querySelector<HTMLButtonElement>('#btn-header-menu')?.click();
    root.querySelector<HTMLButtonElement>('#btn-lang-toggle')?.click();
    root.querySelector<HTMLButtonElement>('#btn-header-menu')?.click();
    root.querySelector<HTMLButtonElement>('#ui-mode-toggle')?.click();

    expect(app.getLocale()).toBe('zh-TW');
    expect(app.getUiMode()).toBe('phone');
    expect(root.querySelector('.bottom-tab-bar')).not.toBeNull();
    const zhText = root.querySelector('#panel-zion-trail-map')?.textContent ?? '';
    expect(zhText).toContain('Zion National Park 互動步道與接駁地圖');
    expect(zhText).toContain('Observation Point via East Mesa Trail');
    expect(zhText).toContain('接駁車');
    expect(zhText).toContain('Google 地圖導航');
    expect(zhText).toContain('🚨 24 小時緊急醫療與搜救專線：立即撥打 911');
    expect(zhText).not.toContain('🚨 24-HOUR EMERGENCY RESPONSE: CALL 911');
    expect(zhText).toContain('（Visitor Center 與 Zion Lodge 提供免費 Wi-Fi）');
    expect(zhText).not.toContain('山莊提供免費 Wi-Fi');
    expect(zhText).not.toContain('錫安');
    expect(zhText).not.toContain('翡翠池');

    // Inspect Family Hotel marker in zh-TW -> verifies localized Stay 3 hotel badge
    root
      .querySelector<SVGElement>('#zion-interactive-svg .zion-svg-stop[data-stop-id="family-hotels"]')
      ?.dispatchEvent(new Event('click', { bubbles: true }));
    expect(root.querySelector('#zion-map-inspector')?.textContent).toContain('★ 第 3 段下榻飯店');
    expectStructuralInvariants();
  });

  it('enforces WAI-ARIA SVG group/button semantics, allows re-selecting the previously active trail from #zion-map-trail-select while inspecting a stop, and suppresses accidental post-drag clicks when panning zoomed SVG', () => {
    const app = mount();
    app.openZionTrailMap({ trailId: 'parus-trail' });

    // 1. WAI-ARIA: #zion-interactive-svg is role="group", all role="group" containers inside #panel-zion-trail-map have aria-label, and SVG trail/stop buttons expose aria-pressed
    const svgEl = root.querySelector<SVGElement>('#zion-interactive-svg');
    expect(svgEl?.getAttribute('role')).toBe('group');
    const groups = Array.from(root.querySelectorAll<HTMLElement>('#panel-zion-trail-map [role="group"]'));
    expect(groups.length).toBeGreaterThanOrEqual(7);
    for (const grp of groups) {
      expect((grp.getAttribute('aria-label') ?? '').trim().length).toBeGreaterThan(0);
    }

    const selectedParusNode = root.querySelector<SVGElement>(
      '#zion-interactive-svg .zion-svg-trail[data-trail-id="parus-trail"]',
    );
    const unselectedRiversideNode = root.querySelector<SVGElement>(
      '#zion-interactive-svg .zion-svg-trail[data-trail-id="riverside-walk"]',
    );
    expect(selectedParusNode?.getAttribute('aria-pressed')).toBe('true');
    expect(unselectedRiversideNode?.getAttribute('aria-pressed')).toBe('false');

    // 2. Stop mode -> re-selecting the PREVIOUSLY active trail ('parus-trail') from #zion-map-trail-select fires change and restores trail inspector!
    const stop2Node = root.querySelector<SVGElement>(
      '#zion-interactive-svg .zion-svg-stop[data-stop-id="canyon-2"]',
    );
    expect(stop2Node?.getAttribute('aria-pressed')).toBe('false');
    stop2Node?.dispatchEvent(new Event('click', { bubbles: true }));

    expect(root.querySelector('#zion-map-inspector')?.getAttribute('data-inspected-kind')).toBe(
      'stop',
    );
    expect(
      root
        .querySelector('#zion-interactive-svg .zion-svg-stop[data-stop-id="canyon-2"]')
        ?.getAttribute('aria-pressed'),
    ).toBe('true');
    expect(
      root
        .querySelector('#zion-interactive-svg .zion-svg-trail[data-trail-id="parus-trail"]')
        ?.getAttribute('aria-pressed'),
    ).toBe('false');

    const selectAfterStop = root.querySelector<HTMLSelectElement>('#zion-map-trail-select')!;
    expect(selectAfterStop.value).toBe('');
    expect(selectAfterStop.querySelector('option[value=""]')).not.toBeNull();

    // Pick 'parus-trail' (the previously active trail before clicking canyon-2!)
    selectAfterStop.value = 'parus-trail';
    selectAfterStop.dispatchEvent(new Event('change', { bubbles: true }));
    expect(root.querySelector('#zion-map-inspector')?.getAttribute('data-inspected-kind')).toBe(
      'trail',
    );
    expect(root.querySelector('#zion-map-inspector')?.getAttribute('data-inspected-id')).toBe(
      'parus-trail',
    );

    // 3. Zoomed drag-to-pan (>= 10px) updates viewBox AND suppresses a synthesized click on a trail node
    root.querySelector<HTMLButtonElement>('#zion-map-zoom-in')?.click();
    const zoomedSvg = root.querySelector<SVGElement>('#zion-interactive-svg')!;
    const zoomedViewport = root.querySelector<HTMLElement>('.zion-svg-viewport')!;
    const beforePanViewBox = zoomedSvg.getAttribute('viewBox');
    expect(zoomedViewport.getAttribute('data-zoomed')).toBe('true');

    zoomedViewport.dispatchEvent(
      new PointerEvent('pointerdown', {
        bubbles: true,
        clientX: 120,
        clientY: 120,
        pointerId: 1,
      }),
    );
    zoomedViewport.dispatchEvent(
      new PointerEvent('pointermove', {
        bubbles: true,
        clientX: 165,
        clientY: 155,
        pointerId: 1,
      }),
    );
    const pannedViewBox = zoomedSvg.getAttribute('viewBox');
    expect(pannedViewBox).not.toBe(beforePanViewBox);

    zoomedViewport.dispatchEvent(
      new PointerEvent('pointerup', {
        bubbles: true,
        clientX: 165,
        clientY: 155,
        pointerId: 1,
      }),
    );

    // Synthesize the browser click that fires if the pointer finished over another trail node
    const riversideAfterPan = root.querySelector<SVGElement>(
      '#zion-interactive-svg .zion-svg-trail[data-trail-id="riverside-walk"]',
    )!;
    riversideAfterPan.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));

    // Suppresses accidental selection AND preserves panned viewBox!
    expect(root.querySelector('#zion-map-inspector')?.getAttribute('data-inspected-id')).toBe(
      'parus-trail',
    );
    expect(root.querySelector('#zion-interactive-svg')?.getAttribute('viewBox')).toBe(
      pannedViewBox,
    );

    // Subsequent normal click (without dragging) selects riverside-walk cleanly
    riversideAfterPan.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
    expect(root.querySelector('#zion-map-inspector')?.getAttribute('data-inspected-id')).toBe(
      'riverside-walk',
    );
    expectStructuralInvariants();
  });
});

