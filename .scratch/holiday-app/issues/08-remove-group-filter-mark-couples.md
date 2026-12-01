# Issue 08: Remove Traveler Group Filter UI & Mark Dec 19–21 as `SF & Amber only`

Status: done
Blocked-by: 07-header-menu-title-and-maps-fix

## User Request (`2026-12-01`)

> *"remove the travel group filter and just default to all(7). just mark 12/19-21 as SF & Amber only. update the web app accordingly"*

## Acceptance Criteria

1. **Remove Traveler Group Filter UI (Always Render `All (7)`):**
   - Remove the `FILTER BY TRAVELER GROUP` panel, `#group-chip-*`, `#bookings-group-*`, `.group-chip-rail`, and filter reset controls from both `Itinerary` (`src/ui/tab-itinerary.ts`) and `Bookings & Transit` (`src/ui/tab-bookings.ts`).
   - Remove `selectedGroupId` state, `setGroup`, and `holiday-trip-group` `localStorage` persistence from `src/ui/index.ts`; always compute `filterItineraryByGroup(dataset, 'all')` so the app shows all 16 `DayPlan`s, all flights/hotels/dining/attractions, and both Dec 26 split options (`All (7)`).
   - Remove dead `.group-filter-panel`, `.group-filter-desc`, and `.group-chip-rail` CSS rules from `src/styles/phone-view.css` and `src/styles/layout.css`.
   - Retain `travelerGroups` metadata and `filterItineraryByGroup` in the data/utils layer (`src/data/travelers-and-legs.ts`, `src/utils/filter-itinerary.ts`) as the single data-driven source identifying `couples-dec19-21` and Dec 26 split schedules.

2. **Mark `12/19–21` Clearly as `SF & Amber only` (`僅 SF & Amber`):**
   - Add bilingual label `sfAmberOnlyBadge`: `{ en: 'SF & Amber only', 'zh-TW': '僅 SF & Amber' }` in `src/utils/i18n.ts` (keeping `SF & Amber` in English per `CODING_STANDARDS.md` §6).
   - **Calendar Summary (`src/utils/calendar-summary.ts`, `src/ui/itinerary-calendar.ts`)**: Derive `dayBadgeKind: 'couples-only' | 'split' | null` from `day.travelerGroups.includes('couples-dec19-21')`; render `SF & Amber only` / `僅 SF & Amber` (`.badge` with `.tabular-nums`) on `2026-12-19`, `2026-12-20`, and `2026-12-21` tiles instead of `⇄ Split Schedule`, while keeping `⇄ Split Schedule` / `分組行程` on other split days (`2026-12-26`, `2026-12-28`, `2027-01-02`, `2027-02-22`).
   - **Day Details (`src/ui/tab-itinerary.ts`)**: Render `SF & Amber only` / `僅 SF & Amber` badge in the Day Details masthead for `2026-12-19`, `2026-12-20`, and `2026-12-21` (preserving each day's `splitSummary` note, e.g., Dec 21 family arrival & reunion at Park MGM).
   - **Bookings & Transit (`src/ui/tab-bookings.ts`)**: Display the `SF & Amber only` / `僅 SF & Amber` badge on Dec 19–21 couples-only bookings (Stay 1 `Wynn & Encore Las Vegas`, `AS 718` Dec 19 flight, `SW Steakhouse` Dec 19, and `KABUTO EDOMAE SUSHI` Dec 20) so they stand out cleanly in the unified `All (7)` view.

3. **Docs, Tests & Visual Verification:**
   - Update `CODING_STANDARDS.md` §2 and `GLOSSARY.md` to reflect the `2026-12-01` supersession of the 4-group filter bar UI.
   - Update affected tests in `tests/editorial-ui.test.ts`, `tests/phone-view.test.ts`, and `tests/calendar-summary.test.ts` (asserting 0 group-filter chips/panels in DOM, all 16 days always visible, `SF & Amber only` / `僅 SF & Amber` rendered on Dec 19–21 and Stay 1 Wynn, and `⇄ Split Schedule` preserved on Dec 26).
   - Verify in headless Chrome (`360×780` & `390×844` Phone view + `1280×900` Full view, `en` & `zh-TW`) that Day 1 (`Sat, Dec 19`) with its `SF & Amber only` badge and full red Google Maps button sits completely visible above the bottom tab bar even on `360×780`, with `0` overflow and `0` `.btn-maps` cutoffs.
   - Pass `npm run check` (`0` secret leaks).
