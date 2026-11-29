# Spec: Wang–Tseng–Chen Family Holiday Trip Companion PWA (`holiday-trip-app`)

**Status:** ready-for-agent

## Problem Statement

Seven family members spanning three generations — `Shengfu Wang` & `Wanning Tseng` (Bay Area couple), `Polin Wang` & `Meiyin Chen` with young children `Enyu` (age 6) and `PJ` (age 4), and senior mother `Likuan Chen` (`陳麗冠`), plus a family pet — are traveling together from **December 19, 2026 through January 2, 2027** (with `Likuan`'s return flight to Taipei on **February 22, 2027**) across Las Vegas, Zion National Park, Page (AZ), the Bay Area, and Sonoma Wine Country.

While their two-tab Master Itinerary Google Doc (`MASTER_DOC_ID` in `.env`) holds detailed plans, relying on the raw Google Doc on phones during the trip creates five concrete problems:

1. **Missing & Hazardous Navigation Links:** All 4 hotels, all airport/rental/shuttle transit hubs, both ticketed show/tour venues, 15 Tab 1 food stops, and 44 Tab 2 guide venues lack Google Maps links (`88` of `115` total places). Worse, typing `Antelope Canyon X`'s highway milepost (`MP 308 Hwy 98`) into Apple Maps or in-car GPS misroutes drivers 9 miles away, and mutating the live Google Doc risks disturbing collaborative anchors (`doco.kJ4K7BKtuXFsDvENuWTLNA`) and native cross-tab links.
2. **Stale Venue Status & Split-Group Friction:** Primary-source verification on `2026-11-28` uncovered permanent closures (`Jardin` at Encore, `Awakening` at Wynn Theater), seasonal/holiday closures (`Castle Dome Café` in winter, `Zion Visitor Center` on Christmas Day, `Larson Family Winery` on Wednesdays, `Wit & Wisdom` on New Year's Day), an unshared Traditional Chinese smoke-free route companion Doc (`shared: false`), and split-day logistics (`Dec 19–21` couples pre-trip; `Dec 26` Zion shuttle group vs. Page AZ Antelope Canyon X couple) that are hard to scan in wide desktop tables.
3. **Language & Senior Ergonomics:** Senior family member `Likuan Chen` and Mandarin-preferring relatives benefit from natural Taiwan Mandarin (`繁體中文` / `zh-TW`), large tap targets, high-contrast sunlit legibility, and clear indoor `無菸路線` (smoke-free route) and stroller/elevation guidance.
4. **Zero-Signal Canyon Dead Zones:** Both `Zion Canyon` (Shuttle Stops 1–9) and `Antelope Canyon X` have zero cellular reception, where Google Docs and live web links frequently fail to load when confirmation codes, shuttle cutoff times (`5:45 PM` last bus from Stop 9), or trail notes are needed most.
5. **Public Hosting vs. Private Booking Secrets:** Hosting on public GitHub Pages makes sharing effortless across households, but airline confirmation codes, 13-digit eTicket numbers, hotel nightly rates/fees, partner-rate badge requirements, and private webmail / cloud-note / waiver links must never appear in plaintext in built static bundles (`dist/`) or tracked public files.

## Solution

Build an offline-first, mobile-ergonomic, bilingual (`EN` / `繁體中文` `zh-TW`) editorial travel companion PWA hosted on GitHub Pages that treats the Master Itinerary Google Doc (`MASTER_DOC_ID` in `.env`) as strictly **READ-ONLY**:

- **Complete Verified Bilingual Dataset:** Every `Leg`, `DayPlan`, `TimelineItem`, `Place` (`115` verified venues), `GuideEntry`, and `ActionAlert` carries natural `en` and Taiwan Mandarin (`zh-TW`) copy, 100% verified HTTPS Google Maps URLs, indoor `無菸路線` / stroller / senior / pet access notes, and prominent `2026-11-28` closure and navigation warnings.
- **Tailored Filtering & Editorial Mobile UI:** Built with Vite, strict TypeScript, and modular Vanilla CSS (warm sunlit sandstone & ink palette, zero Tailwind, zero AI clichés, `≥ 16px` body text, `≥ 48px` tap targets), letting travelers filter by `TravelerGroup` (`All`, `Couples Dec 19–21`, `Dec 26 Zion Group`, `Dec 26 Antelope Canyon Group`, or per-household), switch `EN` / `繁體中文` in one tap, browse curated `GuideEntry` picks, and inspect open `ActionAlert` deadlines and unresolved Doc comments.
- **Client-Side Encrypted `BookingVault`:** Encrypts all confirmation codes, eTickets, hotel rates/fees, partner-rate badge reminders, waiver URLs, and private webmail/cloud-note links at build time using `PBKDF2-HMAC-SHA256` + `AES-256-GCM` from gitignored local inputs. Authorized family members unlock the `BookingVault` offline or online with a shared family PIN via the browser's Web Crypto API, while automated CI checks enforce **zero plaintext secrets in `dist/`**.
- **Zero-Signal Offline PWA + Daily Read-Only Sync:** Pre-caches the entire app shell, bilingual data, and encrypted `BookingVault` via a Service Worker for full offline operation in Zion and Page, exports a single-file standalone preview artifact, and provides an automated `npm run sync` read-only Google Doc check against `SyncState` (`headRevisionId: 221`) daily through **January 3, 2027**.

## User Stories

1. As a family traveler on a phone in bright desert sunlight, I want a high-contrast editorial Day-by-Day `DayPlan` view with large touch targets (`≥ 48px`) and `≥ 16px` text, so that I can read today's schedule at a glance without pinching and zooming wide tables.
2. As `Likuan Chen` (`Mom`) or a Mandarin-speaking family member, I want a persistent 1-tap `EN` / `繁體中文` toggle using authentic Taiwan Mandarin (`zh-TW`: `飯店`、`訂位代號`、`租車`、`接駁車`、`導航`、`無菸路線`), so that every schedule item, venue note, guide recommendation, and alert reads naturally in Taiwanese Traditional Chinese.
3. As any driver or walker in the group, I want every single `Place` (`115/115`) to have a verified 1-tap Google Maps `導航` button, so that I never have to copy-paste addresses while in transit.
4. As `Shengfu` & `Wanning` driving to `Antelope Canyon X` on `Sat, Dec 26`, I want a high-visibility navigation hazard banner warning against Apple Maps / `MP 308 Hwy 98` and launching Google Maps directly to Plus Code `RM9R+XH Page, Arizona` (`36.819938, -111.308563`), so that we are not misrouted 9 miles away before our `11:20 AM` check-in cutoff.
5. As parents with ages `4` & `6` and `Mom` staying at `The Reserve at Park MGM`, I want the indoor `無菸路線` (smoke-free route via the Park MGM–ARIA interior connector and `ARIA Express Tram` to `Crystals`, `ARIA`, `Cosmopolitan`, and `Bellagio`) embedded directly on `Place` and `TimelineItem` cards, so that we bypass casino smoke without hitting the unshared Google Drive doc's permission wall.
6. As `Shengfu` & `Wanning`, I want to filter the itinerary to `Couples Dec 19–21` or `Dec 26 Antelope Canyon Group`, so that I can focus on our Wynn stay, Bilt credits, fine dining, and Page AZ drive without scrolling past 7-person logistics.
7. As the 5-person `Tampa Family + Likuan` group on `Sat, Dec 26`, I want to filter to `Dec 26 Zion Group` and see our step-by-step car-free shuttle plan (`Springdale Shuttle Stop 4` → `Visitor Center Stop 1` → `Temple of Sinawava Stop 9` `Riverside Walk` → `Zion Lodge Stop 5` lunch at `Red Rock Grill` & reopened `Lower Emerald Pool` bridge → `Pa'rus Trail`, plus the `5:45 PM` last-bus warning), so that we navigate Zion smoothly while the car is in Arizona.
8. As a household member (`Bay Area Couple`, `Tampa Nuclear Family`, or `Likuan / Mom`), I want a per-household `TravelerGroup` filter showing only my flights, assigned hotel rooms, and daily timeline items, so that early-morning airport departures (`AS 718`, `WN 4257`, `AS 613`, `UA 1924`, `UA 742`, `JX 011`) are unmistakable.
9. As a traveler checking into a hotel, airline desk, or restaurant with zero cell signal inside Zion Canyon, I want to tap "Unlock Booking Vault" and enter our family PIN to decrypt confirmation codes, 13-digit eTickets, room assignments, partner-rate badge reminders, and rates completely offline, so that sensitive booking records are instant for family yet invisible to the public internet.
10. As the trip owner hosting the app on public GitHub Pages, I want `PBKDF2` + `AES-256-GCM` encryption enforced with an automated build scanner verifying zero plaintext confirmation numbers, eTickets, rates, or private webmail / cloud-note URLs in `dist/`, so that personal travel records and financials cannot be scraped from static assets or source bundles.
11. As `Shengfu` & `Wanning` planning Wynn breakfasts and evenings on `Dec 19–21`, I want the `Wynn` `GuideEntry` view to clearly flag that `Jardin` (Encore) and `Awakening` (Wynn Theater) permanently closed in 2026 and highlight verified open Bilt-credit venues (`Tableau`, `Terrace Pointe Café`, `Caffè Al Teatro`, `Espresso`, `Tower Suites Bar`; `Urth Caffé` excluded), so that we do not waste credits or walk to closed venues.
12. As the family dining inside Zion National Park on `Dec 25` or `Dec 26`, I want `Place` and `DayPlan` cards to note that `Castle Dome Café` is closed for winter, `Red Rock Grill` is the sole open winter restaurant inside Zion NP, and `Zion Canyon Visitor Center` is typically closed on Christmas Day (`Dec 25`, pick up Junior Ranger booklets `Dec 24` or `Dec 26`), so that kids and seniors are never left without food or Junior Ranger badges.
13. As the family choosing Las Vegas meals on `Dec 21`, `Dec 22`, or `Dec 27`, I want `GuideEntry` filters by region, category, smoke-free status (`Smoke-Free Soup House` vs. `Smokeless Tableside KBBQ`), and date suitability (flagging `DISCOVERY Children's Museum` Monday closures, `Bouchon` Thu–Sun-only brunch, `Yi's` Tuesday 4 PM close, and phone-booking requirements for parties of 7 at `COTE Vegas` and `Stark's`), so that spontaneous meal swaps always work for 7 guests.
14. As the family spending `Dec 30 – Jan 1` in Sonoma, I want accurate holiday schedule badges showing `Sonoma TrainTown` closed midweek, `Larson Family Winery` closed `Wed Dec 30` (open `Thu Dec 31`), `Charles M. Schulz Museum` NYE balloon drops at `12:00 PM` & `3:00 PM` alongside `Snoopy's Home Ice` (`12:30–3:30 PM`), and `Wit & Wisdom` closed `Jan 1` (pointing to `Layla at MacArthur Place` or `Basque Boulangerie` for New Year's Day brunch), so that every holiday outing lands during open hours.
15. As a family member traveling with a pet, I want clear pet-policy badges on hotels and trails (highlighting `Pa'rus Trail` as the sole pet-permitted trail in Zion, zero pets on Zion shuttles or `Antelope Canyon X` or `Container Park`, and the `Park MGM` pet-fee discrepancy action item), so that pet logistics are never surprised at a trailhead.
16. As `Shengfu` and `Ariel` (`Meiyin`), I want an `ActionAlert` drawer sorted by chronological cutoff deadline — surfacing the `Dec 17` `Park MGM` pet/guest-count cutoff, `Dec 18` `Avis` 2nd-vehicle & `Red Cliffs` NUA check, `Dec 19` `Kabuto` allergy cutoff, `Dec 23` `Antelope Canyon X` FareHarbor waiver deadline, `Dec 26 6:00 PM` cutoff for the `Sun Dec 27` `Blossom` vs. `Din Tai Fung` double-booking, and open Google Doc comment `doco.kJ4K7BKtuXFsDvENuWTLNA` on `Zion Canyon Hot Springs` — so that no cancellation penalty or family decision slips through.
17. As a mobile user adding the trip app to my iOS or Android Home Screen before leaving Wi-Fi, I want an installable PWA with automatic offline caching of all schedules, `115` `Place` cards, `GuideEntry` items, and the encrypted `BookingVault`, so that the app launches instantly in airplane mode inside Zion Canyon and Page, AZ.
18. As the Chief of Staff maintaining itinerary accuracy from `2026-11-28` through `2027-01-03`, I want `npm run sync` to poll the Master Itinerary Google Doc (`MASTER_DOC_ID` in `.env`) strictly read-only, compare `headRevisionId` and comments against `SyncState`, emit a structured diff report when family members edit or comment on the Doc, and gate rebuilds behind full schema and zero-secret validation.

## Implementation Decisions

### 1. Domain Model & Bilingual Text Contract

All domain types use the canonical vocabulary in `GLOSSARY.md` (`Leg`, `DayPlan`, `TimelineItem`, `Place`, `BookingVault`, `TravelerGroup`, `GuideEntry`, `ActionAlert`, `SyncState`). User-facing prose fields use a strict bilingual record:

```ts
export type Locale = 'en' | 'zh-TW';

export interface LocalizedText {
  readonly en: string;
  readonly 'zh-TW': string;
}

export type TravelerGroupId =
  | 'all'
  | 'couples-dec19-21'
  | 'dec26-zion'
  | 'dec26-antelope'
  | 'household-bay-area'
  | 'household-tampa'
  | 'household-mom';

export type VenueOperationalStatus =
  | 'open'
  | 'permanently-closed'
  | 'seasonal-closed'
  | 'holiday-schedule-warning';
```

Every `Place` carries `id`, `name` (`LocalizedText`), `category`, `region`, `subArea`, `address`, `googleMapsUrl` (verified HTTPS Google Maps URL), `appleMapsHazardWarning?: LocalizedText`, `smokeFreeRouteNote?: LocalizedText`, `accessAndStrollerNote: LocalizedText`, `petPolicyNote?: LocalizedText`, `operationalStatus: VenueOperationalStatus`, `statusSummary: LocalizedText`, `websiteUrl`, `phone`, and `vaultRefIds?: readonly string[]`.

### 2. Public Dataset vs. Encrypted `BookingVault` Seam

- **Public Dataset:** Contains zero confirmation codes, zero 13-digit eTicket numbers, zero hotel dollar rates/totals/pet-fee dollar figures (policy existence may be noted qualitatively in `ActionAlert`, while exact reservation codes and rate breakdowns live in the vault), and zero private webmail, cloud-note, or UUID waiver URLs. Each booked `TimelineItem`, flight, hotel stay, rental car, or `ActionAlert` holds an opaque `vaultItemId` key (e.g., `vault-flight-as718`, `vault-hotel-wynn-1`).
- **Cryptographic Envelope (`BookingVaultEnvelope`):**

```ts
export interface BookingVaultEnvelope {
  readonly version: 1;
  readonly kdf: {
    readonly algorithm: 'PBKDF2';
    readonly hash: 'SHA-256';
    readonly iterations: number; // >= 210_000
    readonly saltBase64: string; // 16 random bytes
  };
  readonly cipher: {
    readonly algorithm: 'AES-256-GCM';
    readonly ivBase64: string; // 12 random bytes
    readonly ciphertextBase64: string; // includes 128-bit GCM auth tag
  };
}
```

- **Build & Runtime Flow:** Plaintext secrets live only in gitignored local storage (`data/vault.secrets.local.json` + `VAULT_PIN` in `.env`, with dummy structure documented in `.env.example`). A build script encrypts them into a static `BookingVaultEnvelope` JSON asset bundled with the app. In the browser, `unlockVault(envelope, pin)` uses native `window.crypto.subtle` (`importKey` → `deriveKey` → `decrypt`) so zero third-party crypto dependencies are needed and offline canyon decryption works identically to online decryption. Unlocked state lives in memory (with an explicit "Lock" action; never written in plaintext to `localStorage` or Service Worker caches).

### 3. Editorial Mobile-First UI & Vanilla CSS Design System

- **Framework Choice:** Lightweight Vite + strict TypeScript (either clean modular DOM components or minimal Preact/React with zero UI framework bloat) styled exclusively with modular Vanilla CSS and custom properties (`tokens.css`), obeying every rule in `CODING_STANDARDS.md`.
- **Visual Direction:** Sunlit desert & wine-country editorial almanac — warm alabaster/sandstone surfaces (`#FAF7F2` / `#F3EDE2`), deep charcoal/espresso ink (`#1F1D1A`), burnt sienna / desert terracotta primary accent, canyon sage for `無菸路線` / accessibility badges, and ochre/crimson callouts for closures, navigation hazards, and cutoffs.
- **Primary Views & Navigation:**
  1. **Sticky Top Bar:** Trip title, active `Leg` context, 1-tap `EN` / `繁體中文` toggle, `ActionAlert` badge button (showing count of open alerts/conflicts), and `BookingVault` lock/unlock status button (`🔒` / `🔓`).
  2. **`TravelerGroup` Filter Strip + Horizontal Day Scroller:** Quick-jump chips for `All`, `Couples Dec 19–21`, `Dec 26 Zion Group`, `Dec 26 Antelope Canyon Group`, and household slices, paired with tactile date pills (`Dec 19` – `Jan 2` + `Feb 22`) that highlight active days for the selected group.
  3. **Itinerary View (`DayPlan` + `TimelineItem` Cards + Flights/Hotels Summary):** Chronological cards with tabular timestamps, traveler badges, 1-tap `Google Maps` (`導航`), expandable `無菸路線` & stroller/senior access notes, seasonal/hazard warnings (e.g., `Antelope Canyon X` Plus Code `RM9R+XH Page, Arizona`, `Sun Dec 27` `Blossom` vs. `Din Tai Fung` overlap badge), and inline decrypted `BookingVault` drawer/rows once unlocked.
  4. **Guides Explorer (`GuideEntry` Directory):** Filterable by region (`Las Vegas`, `Wynn Couples`, `Zion & Utah`, `Sonoma`), category (`Dining`, `Korean Soup vs. KBBQ`, `Kids & Sights`, `Wineries`, `Spa & Perks`), and tags (`Smoke-Free`, `Stroller-Friendly`, `Open on Holiday`), clearly marking permanently or seasonally closed venues (`Jardin`, `Awakening`, `Castle Dome Café`, `Sonoma TrainTown`, `Larson` on Wed, `Wit & Wisdom` on Jan 1) so nobody visits a closed spot.
  5. **`ActionAlert` Drawer & `BookingVault` PIN Modal:** Accessible `<dialog>` drawers with keyboard/touch focus management.

### 4. Offline PWA, GitHub Pages & Single-File Preview

- **PWA Offline Readiness:** Service Worker precaches HTML, JS, CSS, manifest icons, the full bilingual `115`-place + itinerary dataset, and the encrypted `BookingVaultEnvelope` on first load, using cache-first serving for versioned static assets so airplane-mode reloading inside Zion Canyon and Page, AZ succeeds 100% offline.
- **GitHub Pages Compatibility:** Relative asset base (`base: './'` or configurable `GITHUB_PAGES_BASE`) so the bundle works under any `/<repo-name>/` subpath as well as local preview servers, accompanied by `.github/workflows/deploy.yml`.
- **Single-File Standalone Preview:** A build script bundles a self-contained single-file `.html` preview artifact (for quick previewing in Antigravity or sharing offline) and runs the identical secret-leak scanner against that `.html` output.

### 5. Read-Only Daily Google Doc Sync Pipeline (`npm run sync`)

- Reads `data/sync-state.json` (`SyncState` initialized with SHA-256 `docId` digest for `MASTER_DOC_ID` in `.env`, `headRevisionId: "221"`, `modifiedTime: "2026-11-28T20:07:46.577Z"`, unresolved comment `doco.kJ4K7BKtuXFsDvENuWTLNA`).
- Invokes **only** `gdrive readonly` and `gdocs readonly` commands (enforced structurally by a wrapper module that rejects any CLI args containing `mutate`, `write`, `update`, `delete`, or `create`).
- Compares upstream `headRevisionId`, `modifiedTime`, and comment states; produces a human- and agent-readable markdown/JSON diff report when upstream changes occur; enforces daily sync readiness through `2027-01-03` while accounting for Antigravity VM pause/resume behavior (`wiki/daily-sync-protocol.md`).

## Testing Decisions

Good tests in `holiday-trip-app` assert observable external invariants at module and build boundaries rather than internal DOM or implementation details:

1. **Dataset & Invariant Seam (`validateDataset`):**
   - Verifies all `115` `Place` records exist with unique IDs, non-empty `en` and `zh-TW` copy, and valid `https://www.google.com/maps/...` or `https://maps.google.com/...` URLs (0 Apple Maps URLs, 0 broken `placeId` references from `TimelineItem` or `GuideEntry`).
   - Verifies required `zh-TW` terminology rules (zero Simplified characters from a banned-character check; presence of canonical Taiwanese terms; explicit `2026-11-28` status flags on `jardin-encore`, `awakening-wynn-theater`, `castle-dome-cafe-zion-lodge`, `antelope-canyon-x-taadidiin-tours`, `lower-emerald-pool-trailhead`, `larson-family-winery`, `wit-and-wisdom-sonoma`, and `charles-m-schulz-museum`).
2. **`BookingVault` Crypto Seam (`encryptVault` / `unlockVault`):**
   - Tests round-trip encryption and decryption with valid PINs (including Unicode/numeric passcodes), deterministic failure (`VaultAuthError`) on wrong PINs, tampered ciphertext, tampered IV, or tampered salt, and `≥ 210,000` PBKDF2 iteration enforcement.
3. **Zero-Plaintext-Leak Build Audit Seam (`scanForLeaks`):**
   - Scans built `dist/` files, standalone `.html` preview output, and tracked public `src/`/`data/` files against regexes and exact canary strings from the local vault secrets (confirmation codes, 13-digit eTickets, hotel dollar totals, raw Google Doc IDs / URLs, personal family emails, private webmail/cloud-note URLs, and digital waiver query tokens), failing immediately on any match.
4. **Schedule Filtering & UI Behavior Seam:**
   - Tests `TravelerGroup` filtering (`All`, `Couples Dec 19–21`, `Dec 26 Zion Group`, `Dec 26 Antelope Canyon Group`, and household slices), `EN` ↔ `繁體中文` switching, `GuideEntry` filtering, `ActionAlert` chronological sorting, and `BookingVault` unlock/lock state transitions.
5. **Read-Only Sync Seam (`checkUpstreamSync`):**
   - Tests command construction (proving `mutate` commands are rejected), no-op behavior when `headRevisionId === "221"` and comments match, and structured diff generation when mocked upstream revision/comment payloads change.

## Out of Scope

- Mutating, reformatting, commenting on, or writing Google Maps links back into the Master Itinerary Google Doc (`MASTER_DOC_ID` in `.env`) or Companion Smoke-Free Route Doc (`COMPANION_DOC_ID` in `.env`).
- Server-side backend APIs, cloud databases, user account registration, or OAuth login flows in the deployed web app.
- Live third-party flight-status polling APIs, live traffic routing APIs, or automated restaurant reservation cancellation bots.
- Modifying sharing permissions on Google Drive files.

## Further Notes

- Consult `wiki/index.md` and `wiki/venue-findings-2026-11-28.md` for dated provenance of every venue audit finding, and `CODING_STANDARDS.md` for non-negotiable Vanilla CSS, senior/family ergonomic, security, and Taiwan Mandarin (`zh-TW`) standards.
