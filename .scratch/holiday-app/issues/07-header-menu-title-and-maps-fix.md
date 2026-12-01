# Issue 07: Compact Header Menu, Title Update & Phone View Google Maps Button Fix

Status: done
Blocked-by: 06-phone-view

## User Request (`2026-12-01`)

1. **Title Update**: Update the title of Full view (and shared app title / HTML `<title>` / PWA manifest) to **`Wang Family Trip 2026`**.
2. **Minimize Top Buttons in Both Views**: Collapse the top utility buttons (`繁體中文 / EN`, `Phone view / Full view`, `Alerts`, `Unlock`, plus `Offline Ready` status) into a clean, accessible **dropdown menu** triggered by a single compact header button (`#btn-header-menu`) in both Full view and Phone view so top chrome stops blocking content — especially on phones.
3. **Fix Phone View Red Google Maps Button Cutoff**: Fix the layout bug in Phone view where the red/terracotta Google Maps link button (`.btn-maps` / `.calendar-maps-btn`) on Calendar Summary cards is pushed off the right edge of the phone screen and clipped.

## Acceptance Criteria

1. **Title (`Wang Family Trip 2026`)**:
   - `UI_LABELS.appTitle` displays `Wang Family Trip 2026` in both `en` and `zh-TW` (English proper name per `CODING_STANDARDS.md` §6; concise single-line fit on `360px` phones).
   - `index.html` `<title>`, `public/manifest.webmanifest` (`name` / `short_name`), `public/icons/icon.svg`, and `scripts/verify-pages.ts` (`EXPECTED_PAGES_HTML_TITLE`) are updated consistently so `npm run verify:pages` passes.

2. **Compact Collapsible Header Menu (Both Full View & Phone View)**:
   - Extract a clean, cohesive header-menu helper (e.g., `src/ui/header-menu.ts`) following the WAI-ARIA Disclosure pattern: owning the trigger (`#btn-header-menu`, `aria-expanded`, `aria-controls="header-menu-panel"`, no `aria-haspopup`, `>= 48px × 48px` touch target, showing a compact alert count pill when open alerts > 0) and anchored dropdown panel (`#header-menu-panel`, `hidden` when collapsed).
   - `#header-menu-panel` houses `#btn-lang-toggle`, `#ui-mode-toggle`, `#btn-open-alerts`, `#btn-vault-status`, and `#header-pwa-slot` (`#header-pwa-badge`), each maintaining `>= 48px` height and `>= 8px` spacing.
   - Menu interactions:
     - Clicking `#btn-header-menu` toggles open/closed and updates `aria-expanded`.
     - Pressing `Escape` or clicking outside closes the menu (returning focus to `#btn-header-menu` on `Escape`).
     - Clicking `#btn-open-alerts` or `#btn-vault-status` closes the menu before opening the modal/drawer.
     - Clicking `#btn-lang-toggle` or `#ui-mode-toggle` applies the change and closes the menu cleanly (moving focus cleanly to `#btn-header-menu` so the user lands back on visible page chrome).
   - **Header Height Reduction**:
     - `.site-header` in Full view becomes `position: static` on narrow mobile screens (`< 768px`) so it never pins over half the screen during scroll, staying sticky only at `>= 768px` where the slim header + single-row primary nav stays compact (`< 150px`).
     - `.site-header` in Phone view shrinks from `~221px` to a single slim header row (`<= 96px`), and `#panel-itinerary` `.group-filter-desc` stays compact on `All (7)` in Phone view (leaving the Bookings tab's scope description intact) so Day 1 (`Sat, Dec 19`) and its action buttons appear clearly on screen.

3. **Phone View Google Maps Button Layout Fix**:
   - In `src/styles/phone-view.css` (and `src/styles/components.css` for column-direction `.day-plan-actions`), add `flex-wrap: nowrap` on `.day-plan-actions` and ensure `.calendar-maps-btn` retains `flex: 0 0 auto; width: 100%; max-width: 100%;` (scoping `flex: 1 1 100%` strictly to horizontal `.card-actions > .btn-maps`).
   - Across `360×780` and `390×844` (`en` and `zh-TW`) in headless Chrome, **every** `.btn-maps` across all 5 Phone views (`Calendar Summary`, `Day Details`, `Booking`, `Explore`, `Places`) must satisfy `rect.left >= cardRect.left`, `rect.right <= cardRect.right`, `rect.right <= window.innerWidth`, and `parent.scrollWidth <= parent.clientWidth`, with full visible label text.

4. **Standards, Tests & Parity**:
   - Vanilla CSS using `tokens.css` custom properties only (zero raw `rgba(...)`), max 2 visible card nesting levels, zero colored border accents, `>= 1rem` text with `>= 1.5` line-height, `>= 48px × 48px` touch targets, `prefers-reduced-motion` respected, Taiwan Mandarin `zh-TW` with English proper names.
   - Unit + DOM tests updated and extended (`tests/phone-view.test.ts`, `tests/editorial-ui.test.ts`, `tests/pwa-and-preview.test.ts`, `tests/verify-pages.test.ts`).
   - Full `npm run check` passes (`0` secret leaks).
