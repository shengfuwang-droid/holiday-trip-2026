# Issue 11: Interactive Zion National Park Trail & Shuttle Map Sub-Page

Status: done
Blocked-by: 10-three-day-calendar-view

## User Request (`2026-12-23`)

> *"Based on this map and the latest and more complete maps you can find online, make an interactive trail map for Zion national park and then add this content to the app as a different section (or sub-page)"*
> *"I want to be able to select in the tool any of the trail listed on the image I uploaded"*
> Attached reference: Official NPS **Zion Information Guide** (`Hiking Guide` + `Zion Canyon & Springdale Shuttle Map` + `Kolob Canyons Inset` + `Permits & 24-Hour Emergency Response`).

## Acceptance Criteria

1. **Dedicated Sub-Page Architecture (`zion-map` Sub-Page, Preserving 4 Primary `[role="tab"]` Tabs)**:
   - Keep `PRIMARY_TAB_SPECS` at strictly 4 `[role="tab"]` tabs (`Itinerary`, `Bookings & Transit`, `Dining & Sights`, `All 134 Places`) so Phone view's fixed bottom bar and all ARIA tab invariants stay 100% intact.
   - Add a dedicated **Zion Trail Map** sub-page (`#panel-zion-trail-map`) inside `Dining & Sights` (`guidesSubView: 'directory' | 'zion-map'`) with a top 2-option `role="group"` sub-page switcher (`#guides-view-directory` `🧭 Dining & Sights` / `美食與景點` | `#guides-view-zion-map` `🗺️ Zion Trail Map` / `Zion 步道地圖`, `aria-pressed`, `>= 48px`).
   - Expose 1-tap launch buttons to open the **Zion Trail Map** sub-page directly from:
     1. **Itinerary top toolbar** (`#btn-open-zion-map`: `🗺️ Zion Trail Map` / `🗺️ Zion 步道地圖`),
     2. **Header `☰ Menu` dropdown** (`#btn-menu-zion-map`: `🗺️ Zion Trail Map` / `🗺️ Zion 步道地圖`),
     3. **Zion Day Details (`Dec 23–27`)** masthead & **Dec 26 Zion Shuttle Card** (`#btn-shuttle-zion-map`),
     4. **`Dining & Sights` directory** featured Zion Trail Map callout banner when `all` or `zion-utah` is active (`#btn-guides-banner-zion-map`).
   - When opened from `Itinerary`, `Bookings & Transit`, or `☰ Menu`, render a `#btn-zion-map-back` (`← Back` / `← 返回`) button that restores the user's prior tab and view state cleanly.

2. **Multi-Zone Offline-Ready Interactive SVG Cartography (`src/ui/zion-trail-map.ts`)**:
   - **100% self-contained inline SVG** (works completely offline inside Zion Canyon with zero external tile/CDN dependencies) featuring **3 switchable cartographic views** (`role="group"`) plus an immediate top **`#zion-map-trail-select` grouped `<select>`** and 1-tap brochure quick-pick pills (`#zion-quick-trail-<id>`):
     1. **`Zion Canyon & Springdale Shuttle`** (`#zion-zone-canyon`, default):
        - Sandstone topographic contours, Virgin River & Pine Creek, major peaks (`Temple of Sinawava`, `Angels Landing`, `Great White Throne`, `Observation Point`, `Cable Mountain`, `Lady Mountain`, `Court of the Patriarchs`, `The Sentinel`, `Bridge Mountain`, `The Watchman`), Zion–Mt. Carmel Highway switchbacks & 1.1-mi Tunnel to East Entrance (`US-89`).
        - Toggleable **Distance-from-Visitor-Center Ruler** (`0 mi` → `1.7 mi` → `3.2 mi` → `4.3 mi` → `4.9 mi` → `6.5 mi` → `7.7 mi / 12.4 km` up-canyon; `0.2 mi` → `2.8 mi / 4.5 km` south through Springdale).
        - **Zion Canyon Shuttle Line (Stops 1–9, Green)** with down-canyon-only indicators on Stops `2` (Museum), `3` (Canyon Junction), and `8` (Big Bend), plus reopened Stop `5` Zion Lodge Emerald Pools Footbridge.
        - **Springdale Town Shuttle Line (Stops S1–S9, Orange)** from `S1` Zion Canyon Village (`0.2 mi`) to `S9` Canyon Ranch / Hotel De Novo (`2.8 mi`), marking **`★ Family Hotels`** between `S4` (`1.0 mi`) and `S5` (`1.4 mi`) plus Lion Blvd Clinic.
        - **Interactive Trail Polylines & Markers** for all Zion Canyon & Tunnel hikes including `Canyon Overlook Trail` east of the tunnel (styled by Easy / Moderate / Strenuous / Closed; tapping any trail path, trailhead pin, or shuttle stop selects & highlights it on the map and updates the **Inspector Panel**).
     2. **`Park-Wide All 5 Regions`** (`#zion-zone-parkwide`):
        - Complete Zion National Park overview across all **5 official NPS hiking regions** (`Zion Canyon`, `East Rim & Mt. Carmel`, `Kolob Canyons`, `Kolob Terrace`, `Southwest Desert`), showing `I-15`, `SR-9`, `Kolob Canyons Rd`, `Kolob Terrace Rd` (Maloney Hill winter snow gate), `Lava Point Rd` (winter snow closure), `North Fork Rd`, `US-89`, and clickable trailhead pins/routes for every regional trail.
     3. **`Kolob Canyons Detail Inset`** (`#zion-zone-kolob`):
        - `I-15 Exit 40`, `Kolob Canyons Visitor Center`, 5-mi `Kolob Canyons Road`, `Taylor Creek Trail` (`5.0 mi RT` past homestead cabins to `Double Arch Alcove`), `Lee Pass Trailhead` → `La Verkin Creek Trail` → `Kolob Arch` (`14.0 mi RT`), `Kolob Canyons Viewpoint`, `Timber Creek Overlook Trail` (`1.0 mi RT`), and `Hop Valley Trail`.
   - **Zoom, Pan & Layer Controls**:
     - `Zoom +` (`#zion-map-zoom-in`), `Zoom −` (`#zion-map-zoom-out`), `Reset` (`#zion-map-zoom-reset`, all `>= 48px`), pointer drag-to-pan when zoomed in, keyboard-focusable map nodes, and Layer Toggles (`Shuttle Stops`, `Springdale Line`, `Closed Routes`, `Distance Ruler`).

3. **Authoritative Complete NPS Trail & Shuttle Dataset (`src/data/zion-trail-map.ts`)**:
   - Includes **all 16 Hiking Guide trails** from the user's printed NPS **Zion Information Guide** (`Pa'rus Trail`, `The Grotto Trail`, `Weeping Rock Trail`, `Riverside Walk`, `Canyon Overlook Trail`, `Watchman Trail`, `Sand Bench Trail`, `Kayenta Trail`, `Lower Emerald Pool Trail`, `Middle Emerald Pools Trail`, `Upper Emerald Pool Trail`, `Scout Lookout via West Rim Trail`, `The Narrows — Bottom-Up`, `Timber Creek Overlook Trail`, `Taylor Creek Trail`, `Kolob Arch via La Verkin Creek Trail`) + `Angels Landing` + `Hop Valley Trail` (18 printed trails) **PLUS** **10 extended official NPS regional trails** (`Observation Point via East Mesa Trail`, `East Rim Trail`, `Cable Mountain & Deertrap Mountain Trails`, `Many Pools Route`, `Hidden Canyon Trail` [closed rockfall reference], `The Subway — Left Fork of North Creek`, `Northgate Peaks Trail`, `West Rim Trail Top-Down from Lava Point`, `Chinle Trail — Petrified Forest`, `Coalpits Wash Trail`) = **28 individually selectable trails** across all 5 NPS regions, plus **all 9 Zion Canyon Shuttle Stops** and **all 9 Springdale Shuttle Stops**.
   - **Verified Dec 2026 NPS Conditions**:
     - `Watchman Trail`: **CLOSED** pending repairs (NPS alert posted Aug 31, 2026; *Watchman Campground* remains open).
     - `Hidden Canyon` & `East Rim Trail (Weeping Rock through Echo Canyon)`: **CLOSED** long-term due to rockfall (*Observation Point* reachable ONLY from the east via *East Mesa Trail* or *East Rim / Stave Spring*).
     - `Lava Point Road & Upper West Rim Trailhead`: **CLOSED** seasonally for winter snow (*Kolob Terrace Rd* also closes seasonally above Maloney Hill).
     - `Lower Emerald Pool Footbridge (Stop 5 Zion Lodge)`: **REOPENED** (June 10, 2025).
     - `Weeping Rock Trail (Stop 7)`: **REOPENED** (Sept 5, 2025; cleared Dec 19, 2026 after mid-Dec falling-ice closure — winter falling-ice/icy-steps caution noted; also align the two parenthetical notes in `day-plans.ts` & `guides-and-alerts.ts` to match).
     - `Dec 2026 Shuttle Schedule`: No shuttle Nov 29 – Dec 25 (private cars allowed; temporary closures if lots fill); **Holiday Shuttle ACTIVE Dec 26 – Jan 2** (`8:00 AM`–`4:30 PM` up-canyon / `5:45 PM` last bus from Stop 9; Springdale Line `8:00 AM`–`6:00 PM`).
     - `Permits & 24-Hr Emergency`: Angels Landing, Subway (Left Fork), Narrows Top-Down & overnight Wilderness permits (+ photo ID); `911` & Park Emergency `(435) 772-3322`, Lion Blvd Clinic, Hurricane Urgent Care, St. George Hospital; cyanobacteria & `>150 cfs` Narrows river closure warnings.

4. **Interactive Trail Directory, Search, Filters & Two-Way Map Sync**:
   - Search box (`#zion-trail-search`), Region filter chips (`all`, `zion-canyon`, `east-rim`, `kolob-canyons`, `kolob-terrace`, `southwest-desert`), Difficulty chips (`all`, `easy`, `moderate`, `strenuous`), and Quick filter chips (`#zion-filter-quick-*`: `all`, `brochure`, `trip`, `open`, `pets`, `alerts`).
   - Clicking **"Show on Map"** (`#zion-focus-trail-<id>`) on any trail card highlights & centers that trail on the active/appropriate SVG map view and updates the Inspector Card.
   - Every trail card and shuttle stop inspector provides a **100% verified HTTPS Google Maps button** (`https://www.google.com/maps/...`, `target="_blank" rel="noopener noreferrer"`, `0` Apple Maps).

5. **Hard Guardrails & Standards Compliance**:
   - **ZERO stroller, wheelchair, step-free, ADA-mobility, or senior-movement icons, legend items, or prose** anywhere in `zion-trail-map.ts` or UI (`2026-12-23` user rule).
   - **100% Taiwan Mandarin (`zh-TW`) prose with 100% English proper names** (never emit banned tokens like `錫安`, `帕魯斯`, `河濱步道`, `翡翠池`, `希納瓦瓦`, `石窟區`, `棋盤山`, `卡梅爾山`, `維京河`, `史普林代爾`, `聖喬治`, `拉弗金`, `洛克維爾`, `猶他`).
   - **Vanilla CSS (`tokens.css`) & `phone-view.css` static guardrails**: zero `rgba(...)` in `phone-view.css`, all `phone-view.css` selectors scoped to `.app-shell[data-ui-mode='phone']` or `.bottom-tab`, `>= 1rem` font sizes in `phone-view.css`, neutral borders only on cards/containers, zero `.editorial-card .editorial-card` or `.sub-panel .sub-panel` nesting, `>= 48px × 48px` touch targets, `prefers-reduced-motion` honored, and `0px` horizontal page overflow at `360×780`, `390×844`, and `1280×900` in both Full & Phone views (`en` & `zh-TW`).
   - **Every `<a href>`** uses `target="_blank" rel="noopener noreferrer"`.
