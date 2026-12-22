# Issue 10: Google Calendar–Style 3-Day Time-Grid View (Default Itinerary View)

Status: done
Blocked-by: 05-week-calendar-summary-view, 08-remove-group-filter-mark-couples

## User Request (`2026-12-21`)

> *"Change the app view into calendar view like Google Calendar 3 days view"*

## Acceptance Criteria

1. **Default 3-Day Calendar View (`ItineraryViewMode = '3day' | 'week' | 'day'`)**:
   - Fresh mounts on the `Itinerary` tab default to **`'3day'`** (`3-Day` / `3 日檢視`).
   - Top of `Itinerary` renders a `role="group"` 3-option switcher (`#itinerary-view-3day`, `#itinerary-view-week`, `#itinerary-view-day` — **never** `role="tab"`, `>= 48px` touch targets, `aria-pressed`) so users can switch cleanly between **3-Day Calendar**, **Week Summary**, and **Day Details**.
   - **Smart Starting Window**: When today's Pacific date falls within the core trip (`2026-12-19` – `2027-01-02`), the 3-day window starts on today (clamped so 3 consecutive core days are shown, e.g., `Dec 21–23`; on `Jan 1`/`Jan 2` shows `Dec 31–Jan 2`). Outside the trip window (and in deterministic static `build-preview.ts` pre-rendering), starts at `2026-12-19` (`Dec 19–21`).
   - **Navigation Controls**: Compact navigation bar above the 3-day grid with `← Prev` (`#cal3-prev`), current 3-day range label (`Dec 21 – Dec 23`), `Next →` (`#cal3-next`), a `Today` / `今天` (`#cal3-today`, when today is in the trip) or quick date-jump button, plus a compact button (`#cal3-extended-return`) to jump to the detached `Feb 22, 2027` return flight (`Day Details`).

2. **Google Calendar 3-Day Time-Grid Anatomy (`src/utils/three-day-calendar.ts` + `src/ui/itinerary-three-day.ts`)**:
   - **Pure Layout Engine (`src/utils/three-day-calendar.ts`)**:
     - Computes 3-day windows over the 15 contiguous core trip days (`2026-12-19` – `2027-01-02`) and detects detached `isExtendedReturn` days (`2027-02-22`).
     - Separates true all-day items (`timeLabel.en === 'All Day'`) into the All-Day strip, and converts all timed `TimelineItem`s into `{ startMinutes, endMinutes, columnIndex, columnCount }` using parsed end times from `timeLabel.en` (e.g., `7:00 AM – 8:40 AM`, `12:15 PM – 4:45 PM`) with sensible `kind`-based fallback durations.
     - Computes non-overlapping side-by-side sub-columns (`columnIndex`, `columnCount`) for overlapping events (e.g., `Dec 21` `WN #4257` + `Park MGM Check-In`, `Dec 26` `Antelope` vs `Zion Shuttle`, `Dec 28` `AS 613` + `UA 1924`).
     - Dynamically sizes the visible hour range per 3-day window (`Math.min(7, earliestHour)` to `Math.max(20, latestEndHour)`).
   - **Column Headers & All-Day Overnight Strip**:
     - Left time gutter + 3 equal day columns side-by-side at ALL viewport widths (including `360px`–`430px` phones and Phone view!).
     - Each day column header (`#cal3-day-${date}`, clickable button `>= 48px` tall) shows weekday, date number (highlighted if Today), compact city/region, and `SF & Amber only` / `Split` / holiday pill when relevant.
     - Directly below the column headers sits an **All-Day / Overnight Strip** showing each column's overnight hotel, any all-day item (e.g. `Dec 29`), and a compact verified HTTPS Google Maps `<a target="_blank" rel="noopener noreferrer">` link (`>= 48px` tap target) for the day's anchor `Place`.
   - **Hourly Time Grid & Event Blocks**:
     - Left axis shows tabular hourly labels (`7 AM`.. / `07:00`..) aligned to subtle horizontal hour gridlines (`tokens.css` neutral borders only; zero colored border stripes).
     - Subtle current-time indicator hairline inside Today's column when today is visible and within the displayed hour span.
     - Each timed `TimelineItem` renders as a tappable `<button class="cal3-event">` (`min-height >= 48px`, `data-item-id`, `data-day-date`, semantic warm editorial surface wash from `tokens.css`, WCAG `>= 7:1` contrast on time text, `>= 4.5:1` on title) showing concise start time + short event title.
     - Tapping any day header OR event block opens `'day'` (`Day Details`) for that `date` (and scrolls/focuses that specific `#item-${item.id}` card when an event block was tapped), while `#back-to-calendar` returns cleanly to the previously active calendar view (`'3day'` or `'week'`).

3. **Standards, Responsive Ergonomics & Zero-Leak Compliance**:
   - Vanilla CSS using `tokens.css` custom properties only (zero raw `rgba(...)` in `phone-view.css`; all `phone-view.css` selectors scoped; `>= 1rem` base text in `phone-view.css`; zero colored border accents; max 2 card nesting levels; `prefers-reduced-motion` respected).
   - Zero horizontal overflow (`scrollWidth <= clientWidth`) at `360×780`, `390×844`, and `1280×900` in both Full view and Phone view, `en` and `zh-TW` (Taiwan Mandarin prose + 100% English proper names).
   - Every `<a href>` keeps `target="_blank" rel="noopener noreferrer"` and verified HTTPS Google Maps URLs (`0` Apple Maps).
   - Unit tests (`tests/three-day-calendar.test.ts`), updated UI/Phone/Preview tests, headless Chrome visual verification on `Dec 21–23` and `Dec 25–27` (360px, 390px, 1280px), and `npm run check` 100% green (`0` secret leaks).
