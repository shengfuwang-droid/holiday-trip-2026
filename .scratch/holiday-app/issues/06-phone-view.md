# Issue 06: Manual Phone View UI Mode

Status: done
Blocked-by: 05-week-calendar-summary-view

## User Request & Ratified Decisions (`2026-12-01`)

Add a **Phone view** UI mode alongside the existing (Full view) UI. Only layout and navigation chrome differ; every feature behaves identically.

1. **Manual switch only (`UiMode = 'full' | 'phone'`)**:
   - The existing UI stays the default for everyone — including the pre-rendered `dist-single/holiday-trip-preview.html` and first visits on phones. **No automatic switching by screen width.**
   - A header action button (`#ui-mode-toggle`, plain button with no `aria-pressed` so destination labels never contradict screen readers, explicit `aria-label` containing visible text, `>= 48px` hit target) toggles `📱 Phone view` / `📱 手機版` ↔ `🖥️ Full view` / `🖥️ 完整版`.
   - The chosen mode is remembered per device via `safe-storage.ts` (key `holiday-trip-ui-mode`, values `'full' | 'phone'`; invalid / missing → `'full'`) so a family member who picks Phone view is not forced to re-tap on every open.
2. **Bottom tab bar**: In Phone view the 4 primary tabs (`Itinerary`, `Bookings & Transit`, `Dining & Sights`, `All 115 Places` + `zh-TW` labels) move from the top header to a fixed, thumb-reachable bottom bar:
   - Aligned bilingual short label (`Plan`/`行程`, `Booking`/`預訂`, `Explore`/`探索`, `Places`/`地點`) + simple glyph per tab (`>= 1rem`, `line-height: 1.5`), `>= 48px` targets, `>= 8px` separation, `env(safe-area-inset-bottom)` padding.
   - Page content is padded so nothing hides behind the bar.
   - The DOM contains **exactly 4** `[role="tab"]` elements in either mode (tabs render in one place per mode, never duplicated).
3. **Phone-optimized layout**:
   - Single column; compact header (title, `EN` / `繁體中文`, Phone / Full toggle).
   - `TravelerGroup` chips and day pills render as horizontally scrollable rails (sharing `.scroll-rail` in `layout.css`).
   - Week / Calendar Summary renders as a stacked list of `DayPlan` summaries (no 7-column grid, even on wide screens).
   - Full-width Google Maps buttons.
   - On wide screens Phone view renders as a centered phone-width column (`~30rem` max).
4. **Feature parity**: Week / Day itinerary views, `BookingVault` unlock, alerts drawer, filters, language toggle, and Google Maps links work identically in Phone view.

## Acceptance Criteria

1. **Deep `ui-mode` & `primary-nav` modules (`src/ui/ui-mode.ts`, `src/ui/primary-nav.ts`)**: `ui-mode.ts` owns `UiMode`, pure `normalizeUiMode` / `getNextUiMode`, persistence (`readPersistedUiMode` / `persistUiMode`), and the `#ui-mode-toggle` destination-action button via a `Record<UiMode, ...>` map; `primary-nav.ts` owns `MainTabId`, `PRIMARY_TAB_SPECS`, and per-mode primary tab placement (`renderPrimaryNav` → top `nav.primary-nav` in `'full'`, fixed `nav.bottom-tab-bar` in `'phone'`). The UI controller only holds `uiMode` state and stamps `.app-shell[data-ui-mode]`; CSS keys every Phone view rule off that attribute.
2. **Defaults & persistence**: Fresh mounts default to `'full'`; a stored `'phone'` restores on mount (hydration of the pre-rendered preview included); invalid stored values fall back to `'full'`; `build-preview.ts` pre-renders with an explicit `initialUiMode: 'full'`.
3. **Navigation parity**: Exactly 4 `[role="tab"]` in both modes with stable `#tab-btn-*` ids and `aria-selected`; bottom-bar tabs switch `#main-view` panels; toggling back to `'full'` restores the top tabs and removes the bottom bar.
4. **Standards (`CODING_STANDARDS.md`)**: Vanilla CSS reusing `tokens.css` (zero raw `rgba(...)` in `phone-view.css` or `.site-header`); zero colored border accents; max 2 visible card levels (`0` `.editorial-card .editorial-card`, `0` `.sub-panel .sub-panel`); `>= 1rem` text with `>= 1.5` line-height (including `.bottom-tab-glyph`); WCAG contrast (`>= 7:1` for critical times); `prefers-reduced-motion` respected; zero horizontal overflow at `360px`; every `<a>` keeps `target="_blank" rel="noopener noreferrer"`.
5. **Bilingual parity**: New `UI_LABELS` in `en` / Taiwan Mandarin `zh-TW` (`Phone view` / `手機版`, `Full view` / `完整版`, `Plan` / `行程`, `Booking` / `預訂`, `Explore` / `探索`, `Places` / `地點`), proper names in English.
6. **Tests**: `tests/phone-view.test.ts` covers the above; `npm run check` is fully green.
