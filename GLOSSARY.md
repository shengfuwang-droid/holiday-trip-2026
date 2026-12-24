# Holiday Trip Companion Glossary

Ubiquitous domain language for the 2026–2027 Wang–Tseng–Chen family holiday trip companion covering Las Vegas, Zion National Park, Page (AZ), the Bay Area, and Sonoma Wine Country.

## Trip Structure & Schedule

**Leg**:
A contiguous geographic and lodging phase of the holiday journey (such as the Wynn Couples Pre-Trip, Zion National Park Stay, or Sonoma NYE Stay) spanning one or more consecutive days.
_Avoid_: Stage, chapter, trip segment, phase

**DayPlan**:
The complete schedule, lodging context, active traveler groups, and operational callouts for a single calendar date of the trip.
_Avoid_: Daily view, day card, date bucket

**TimelineItem**:
A single time-ordered scheduled event within a `DayPlan` — such as a flight segment, hotel check-in, confirmed meal, ticketed show/tour, shuttle leg, or transit window — scoped to one or more `TravelerGroup` slices.
_Avoid_: Activity row, calendar event, slot, itinerary row

**TravelerGroup**:
One of the four named party slices retained in data-layer metadata (`dataset.travelerGroups`, `filterItineraryByGroup`) to classify split-group windows without exposing a traveler-group filter bar in the UI (superseded `2026-12-01` in favor of always rendering `All (7)` and badging Dec 19–21 as `SF & Amber only` / `僅 SF & Amber`): `All (7)` (`'all'`, full seven-person party plus pet context), `Dec 26 Zion (5)` (`'dec26-zion'`, five-person car-free shuttle group), `Dec 26 Antelope (2)` (`'dec26-antelope'`, Shengfu & Amber Page AZ tour), and `SF & Amber 12/19-21 (2)` (`'couples-dec19-21'`, Wynn couples pre-trip).
_Avoid_: Role, persona, user profile, team, household filter

## Venues, Curated Guides & Readiness

**Place**:
A verified physical venue, trailhead, shuttle stop, transit station, winery, hotel, or restaurant with bilingual names, address, Google Maps navigation link, indoor/smoke-free route and location/logistics notes (`locationAndLogisticsNote`), and verified seasonal operating status.
_Avoid_: Location, POI, pin, venue stub

**GuideEntry**:
A curated dining, sightseeing, winery, spa, or credit-redemption recommendation from the companion guides — linked to a `Place` — that helps the family choose walk-in meals, backup options, or daytime outings without cluttering confirmed `TimelineItem` schedules.
_Avoid_: Backup row, tip card, directory listing

**ActionAlert**:
An open pre-trip or in-trip decision, cancellation cutoff, waiver requirement, booking conflict, venue closure warning, or collaborative question that requires family attention before a specific deadline.
_Avoid_: Todo item, notification, banner warning, bug

## Security & Upstream Sync

**BookingVault**:
The PIN-protected collection of sensitive reservation records — confirmation numbers, airline eTickets, room rates and fee breakdowns, partner-rate badge requirements, waiver links, and private email references — unlocked only by authorized family members.
_Avoid_: Secret store, password manager, admin panel, private tab

**SyncState**:
The recorded upstream snapshot metadata of the read-only Master Google Doc — capturing its revision identifier, last-modified timestamp, unresolved comment anchors, and last verification date — used to detect itinerary edits during daily sync checks.
_Avoid_: Cache file, lockfile, webhook state

## Presentation & Navigation Modes

**UiMode**:
The explicit per-device layout chrome mode (`'full' | 'phone'`) persisted under `holiday-trip-ui-mode`, defaulting to `'full'` and switched only via manual user action (`#ui-mode-toggle`) — never automatically by viewport width.
_Avoid_: Responsive breakpoint, mobile auto-mode, theme, device type

**Full view**:
The default editorial layout (`UiMode = 'full'`) featuring the top header (static on narrow mobile screens `< 768px`, compact sticky at `>= 768px`) with the shared collapsible `☰ Menu` dropdown (`#btn-header-menu`), top-bar primary tabs (`nav.primary-nav`), unified `All (7)` itinerary and bookings (with `SF & Amber only` / `僅 SF & Amber` badges on Dec 19–21), and the 7-column Week / Calendar Summary grid on wide screens.
_Avoid_: Desktop mode, classic view, web view

**Phone view**:
The opt-in, phone-optimized layout (`UiMode = 'phone'`) featuring a slim static single-row header (`<= 96px`) with the shared collapsible `☰ Menu` dropdown (`#btn-header-menu`), fixed thumb-reachable bottom tab bar (`nav.bottom-tab-bar`), horizontally scrollable day-picker and leg-jump rails, 3-column Google Calendar–style 3-Day time-grid (default) plus stacked `DayPlan` Week summary list (with `SF & Amber only` / `僅 SF & Amber` badges on Dec 19–21), full-width Google Maps buttons, and a centered `30rem` column on wide screens — with 100% feature parity to Full view.
_Avoid_: Mobile mode, compact view, mini app, responsive view

**ItineraryViewMode**:
The session-only itinerary presentation mode (`'3day' | 'week' | 'day'`, never persisted to `localStorage`) controlled by the 3-option `role="group"` view switcher (`#itinerary-view-3day`, `#itinerary-view-week`, `#itinerary-view-day`). Fresh mounts default to **`'3day'`** (the Google Calendar–style **3-Day Calendar** time-grid anchored to today's Pacific date when within `2026-12-19` – `2027-01-02`, or `Dec 19–21` outside the trip window), with side-by-side hourly overlap packing, overnight All-Day strip + verified Google Maps links, and direct event drill-down to `#item-<id>` in **Day Details** (`'day'`).
_Avoid_: Schedule tab, timeline mode, calendar filter

**GuidesSubView**:
The session-only sub-page mode (`'directory' | 'zion-map'`) inside the `Dining & Sights` primary tab (`#panel-guides`), keeping `PRIMARY_TAB_SPECS` strictly at four `[role="tab"]` tabs while hosting the offline-ready interactive 3-zone SVG **Zion Trail Map** (`#panel-zion-trail-map`) covering all 28 official NPS trails, 9 Zion Canyon Shuttle stops, and 9 Springdale Town Shuttle stops.
_Avoid_: Fifth tab, external map modal, Zion tab


