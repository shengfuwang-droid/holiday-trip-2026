# Issue 05: Default Week / Calendar Summary View

Status: done
Blocked-by: 02-editorial-mobile-web-app, 03-pwa-offline-and-gh-pages

## User Request & Ratified Decisions (`2026-11-30`)

1. **Default Home View (`'week'`)**: Make a simpler **Week / Calendar Summary** the default home view on the `Itinerary` tab, while preserving 1-tap drill-down to any day's full `DayPlan` timeline (`'day'`), Google Maps links, `BookingVault` unlock, and the 4 primary navigation tabs (`Itinerary`, `Bookings & Transit`, `Dining & Sights`, `All 115 Places`).
2. **Concise Day Content (2–4 Short Lines per Day)**: Each day in the Week / Calendar Summary displays only high-signal summary lines:
   - Date, weekday, and optional holiday / split-day badge (`.tabular-nums`)
   - Concise city / route label (semantic regional surface wash, zero colored border accents)
   - Overnight lodging (`lodgingLabel` / `Place` name)
   - Key highlights (1–3 concise items: flights, intercity drives, confirmed dining reservations, ticketed shows/tours; group-aware when filtered)

## Acceptance Criteria

1. **View Mode State & Controls (`ItineraryViewMode = 'week' | 'day'`)**:
   - Initial mount on `Itinerary` defaults to `'week'` (`Calendar Summary` / `行事曆總覽`).
   - Top of `Itinerary` renders a `role="group"` view toggle (`#itinerary-view-week` and `#itinerary-view-day`, `aria-pressed="true" | "false"`, **never** `role="tab"`, `>= 48px × 48px` hit targets with `>= 8px` gap).
   - Tapping any day's open-details control (`#calendar-day-${date}`, `>= 48px` hit target) sets `selectedDate = date`, switches to `'day'` (`Day Details` / `每日詳情`), and scrolls/focuses cleanly so the user sees the full `DayPlan` timeline, `BookingVault` buttons, and venue cards.
   - `Day Details` (`'day'`) includes both the top view switcher and a convenient `← Calendar Summary` / `← 行事曆總覽` (`#back-to-calendar`) button (`>= 48px` hit target) to return to `'week'` mode.

2. **Week / Calendar Topology & Responsive Layout**:
   - Organizes the 15 contiguous core days (`2026-12-19` – `2027-01-02`) into 3 US Sun–Sat calendar weeks (`Week 1: Dec 19`, `Week 2: Dec 20 – Dec 26`, `Week 3: Dec 27 – Jan 2`) plus a clearly separated **Extended Return** summary card/row for `2027-02-22` (`STARLUX JX 011 SFO → TPE`) when present in the filtered dataset.
   - **Mobile (`360px–430px` up to `< 1024px`)**: Renders stacked week sections with vertical/2-col `DayPlan` summary tiles (omitting or hiding empty non-trip `Dec 13–18` / `Jan 3` padding cells on small screens so mobile has zero wasted blank boxes and zero horizontal overflow).
   - **Desktop (`>= 1024px`)**: Expands `.app-main` width appropriately when the calendar view is active and renders a 7-column `Sun – Sat` calendar grid (`Sun`, `Mon`, `Tue`, `Wed`, `Thu`, `Fri`, `Sat` / `日`, `一`, `二`, `三`, `四`, `五`, `六`) with subtle muted non-trip padding cells for `Dec 13–18` in Week 1 and `Jan 3` in Week 3.

3. **Pure Summary Helper & 4-Group Filter Compatibility**:
   - Extract pure, unit-tested week-grouping and highlight-selection helpers (e.g., `src/utils/calendar-summary.ts`) respecting `GLOSSARY.md` terms (`Leg`, `DayPlan`, `TimelineItem`, `TravelerGroup`, `Place`).
   - Respect `filterItineraryByGroup(dataset, activeGroup)` across all 4 `TravelerGroup` chips (`All (7)`, `Dec 26 Zion (5)`, `Dec 26 Antelope (2)`, `SF & Amber 12/19-21 (2)`), rendering only matching weeks/days and group-relevant highlights.

4. **Standards, Ergonomics, Maps & Zero-Leak Guardrails (`CODING_STANDARDS.md`)**:
   - Vanilla CSS only; max 2 visible card nesting levels (`0` `.editorial-card .editorial-card` and `0` `.sub-panel .sub-panel`); zero colored border stripes; `>= 16px` (`1rem`) body text; `>= 48px × 48px` touch targets; `@media (prefers-reduced-motion: reduce)` respected.
   - Every day tile exposes a verified HTTPS Google Maps `<a target="_blank" rel="noopener noreferrer">` action (`>= 48px × 48px`) for the day's anchor `Place` (overnight hotel or primary venue).
   - Complete `en` / `zh-TW` parity with authentic Taiwan Mandarin UI prose (`行事曆總覽`, `每日詳情`, `飯店`, `導航`, `分組行程`) and 100% English proper names (`BANNED_ZH_TW_PROPER_NAMES` clean).
   - Pre-rendered `dist-single/holiday-trip-preview.html` (`npm run build:preview`) renders the default Week / Calendar Summary cleanly and passes `npm run check` (`0` secret leaks).
