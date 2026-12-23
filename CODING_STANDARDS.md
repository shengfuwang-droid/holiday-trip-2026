# Coding Standards

Every pull request, ticket implementation, and `code-review` pass in `holiday-trip-app` is graded against these invariants.

## 1. Editorial Vanilla CSS & Visual Design

- **Vanilla CSS only.** Author styles in modular `.css` files backed by CSS custom properties (`tokens.css`). Do not install or use TailwindCSS, CSS-in-JS runtimes, or utility-class frameworks.
- **Warm editorial travel-companion aesthetic.** Design for sunlit outdoor legibility in Las Vegas, Zion Canyon, Page, and Sonoma: warm paper and sandstone neutrals, crisp high-contrast ink typography (WCAG AA ≥ 4.5:1 for body text, ≥ 7:1 for critical times/warnings), subtle tactile elevation, and semantic regional accents (terracotta, sage, warm amber).
- **Zero AI design clichés.** Pair clean editorial structure with restraint. Never introduce:
  - Purple-on-dark palettes or neon violet accents
  - Colored border accents or glowing colored outlines
  - CSS gradient text fills on headline keywords
  - Grid-line or particle-mesh backgrounds
  - Pulsing "biscuit pill" badges above headlines
  - Over-nested cards (cap container nesting at 2 visible card levels)
  - Icon-stuffed bento grids or enterprise dashboard chrome

## 2. Mobile-First Ergonomics for Families & Seniors

- **Mobile-first layout.** Design for `360px–430px` portrait viewports first, scaling gracefully to a centered editorial layout on tablets and desktops without horizontal overflow.
- **Senior-friendly typography.** Maintain a minimum `16px` (`1rem`) base font size with `≥ 1.5` line-height for body copy, generous paragraph/row spacing, and `font-variant-numeric: tabular-nums` on all flight times, shuttle windows, durations, and cancellation cutoffs. Never use huge untracked display typefaces.
- **Generous touch targets.** Every interactive element (day tabs, filter chips, `EN` / `繁體中文` switch, Google Maps navigation buttons, `tel:` links, drawer triggers, PIN keypad buttons) must provide at least a `48px × 48px` (`3rem`) hit area with `≥ 8px` separation.
- **Unified `All (7)` display & `SF & Amber only` marking (`2026-12-01` user rule, superseding the `2026-11-29` 4-group filter bar UI).** Always render the full `All (7)` itinerary and bookings with zero traveler-group filter UI in `Itinerary` or `Bookings & Transit`, and clearly badge Dec 19–21 days and couples-only bookings (Stay 1 `Wynn & Encore Las Vegas`, `AS 718`, `SW Steakhouse`, `KABUTO EDOMAE SUSHI`) as `SF & Amber only` / `僅 SF & Amber`. Keep `TravelerGroupId` and `dataset.travelerGroups` scoped strictly to the 4 split-window metadata slices in exact order (`'all'`, `'dec26-zion'`, `'dec26-antelope'`, `'couples-dec19-21'`) in the data/utils layer so `couples-dec19-21` and Dec 26 split schedules remain data-driven. Never add per-household filter chips during daily sync updates.
- **Accessible interactions.** Use semantic HTML (`<main>`, `<nav>`, `<section>`, `<dialog>`, `<button>`), explicit `aria-pressed` / `aria-expanded` states, focus trapping inside modals/drawers, and `@media (prefers-reduced-motion: reduce)` fallbacks.

## 3. Strict TypeScript & Deep Modules

- **Compiler strictness.** Enable `"strict": true`, `"noUncheckedIndexedAccess": true`, and `"noImplicitOverride": true` in `tsconfig.json`. Zero `any` types and zero unvalidated `as` type assertions in production modules.
- **Deep modules.** Hide cryptographic details behind a minimal `BookingVault` module (`encryptVault` / `unlockVault`), schema checks behind `validateDataset`, and bilingual lookup behind typed locale helpers. Keep UI components free of raw Web Crypto byte manipulation or ad-hoc URL string concatenation.

## 4. 100% Google Maps Coverage & Safe Navigation Invariant

- **Every physical venue resolves to Google Maps.** Every `Place` record — and every `TimelineItem` or `GuideEntry` referencing a physical venue — must expose a verified `https://www.google.com/maps/...` or `https://maps.google.com/...` URL.
- **Never generate Apple Maps links.** Antelope Canyon X (`antelope-canyon-x-taadidiin-tours`) must route via its verified Google Maps query / Plus Code (`RM9R+XH Page, Arizona`, `36.819938, -111.308563`) and surface a prominent warning against typing `MP 308 Hwy 98` into Apple Maps or in-car GPS.
- **Smoke-free & location/logistics notes (`2026-12-23` update).** Preserve indoor smoke-free wayfinding (such as Park MGM ↔ ARIA Express Tram ↔ Vdara ↔ ARIA / Cosmopolitan / Bellagio) and core location/logistics notes (`locationAndLogisticsNote`: parking, airport terminals, resort wings/floors, shuttle flag-stops, bag limits, hours, and trail conditions) directly on `Place` cards. Do **not** include stroller or senior movement/mobility/accessibility notes, tags, or filter chips in app copy or UI.
- **Automated validation gate.** `npm run validate` must fail with a non-zero exit code if any `Place` lacks a valid HTTPS Google Maps URL or if any `TimelineItem` / `GuideEntry` references an unknown `placeId`.

## 5. Zero Plaintext Secrets in `dist/` (and Tracked Public Assets)

- **Vault boundary.** Confirmation codes, airline eTicket numbers, hotel room rates/totals/pet fees, partner-rate badge notes, private webmail or cloud-note links, and UUID waiver links belong exclusively inside the encrypted `BookingVault` payload.
- **Real authenticated encryption.** Encrypt the vault at build time using Web Crypto / Node WebCrypto `PBKDF2` (`SHA-256`, `≥ 210,000` iterations, random 16-byte salt) + `AES-256-GCM` (random 12-byte IV, 128-bit authentication tag). Never store the PIN, derived key, or plaintext secret JSON in committed files or `dist/`.
- **Automated leak scanner.** `npm run validate` and the `vitest` security suite must scan all built files in `dist/` (HTML, JS, CSS, JSON, Service Worker cache manifests, and single-file preview exports) plus tracked public dataset files to guarantee **zero occurrences** of plaintext confirmation numbers, eTicket numbers, dollar hotel rates, raw Google Doc IDs, personal email addresses, or private webmail / cloud-note URLs.

## 6. Bilingual Parity & Taiwan Mandarin (`zh-TW`) Terminology

- **Complete `en` / `zh-TW` coverage.** Every user-visible label, `Leg`, `DayPlan`, `TimelineItem`, `Place`, `GuideEntry`, and `ActionAlert` must provide both English (`en`) and Traditional Chinese (`zh-TW`) text.
- **English-only proper names in `zh-TW` (`2026-11-29` user rule).** Never translate proper names — including people, hotels, casinos, restaurants, cafés, wineries, parks, trails, shuttle stops, museums, shows, airlines, airports, cities, or states — into Chinese when rendering `zh-TW`; always use their exact English names (`Place.name['zh-TW'] === Place.name.en`, `TravelerMember.name['zh-TW'] === TravelerMember.name.en`, e.g., `Shengfu Wang`, `Likuan Chen`, `Wynn`, `Encore`, `Bellagio`, `The Cosmopolitan`, `Din Tai Fung`, `Blossom`, `Red Cliffs Lodge Zion`, `Red Rock Grill`, `Zion National Park`, `Antelope Canyon X`, `Sonoma`, `The Wizard of Oz at Sphere`, `STARLUX Airlines`, `Southwest Airlines`, `Alaska Airlines`, `United Airlines`). Remove non-English parenthetical scripts (such as Hangul or Hanzi) from `Place` and `TravelerMember` names.
- **Authentic Taiwan Mandarin (`zh-TW`) for UI chrome & prose.** Write natural Taiwanese phrasing and Traditional characters (`繁體中文`) for UI labels, operational instructions, and safety guidance. Never output Simplified Chinese characters or Mainland China (`zh-CN`) vocabulary. Enforce these canonical terms across UI chrome and data:

| Concept | Required `zh-TW` Term | Avoid (`zh-CN` / Non-Taiwanese) |
| :--- | :--- | :--- |
| Hotel | `飯店` (pair with English hotel proper names, e.g., `Wynn Las Vegas 渡假飯店`) | `賓館`, generic `酒店`, translated hotel names (`永利`) |
| Confirmation code | `訂位代號` (dining/flights/tours), `訂房代號` (hotels) | `確認號`, `預訂號` |
| eTicket | `電子機票` | `客票號` |
| Car rental | `租車` | `租賃汽車` |
| Shuttle | `接駁車` | `班車`, `擺渡車` |
| Google Maps action | `導航` / `Google 地圖導航` | `去這裡`, `路線規劃` |
| Smoke-free route / resort | `無菸路線` / `全館禁菸` | `無煙通道` (use `菸` for tobacco smoke in app copy) |
| Cancellation deadline | `免費取消期限` | `退改截止` |

## 7. Read-Only Automated Sync & Owner-Authorized Surgical Master Doc Edits (`2026-12-12` Policy Refinement)

- **Strictly read-only automated sync pipelines & Companion Doc.** All automated sync and inspection pipelines (`npm run sync`, `npm run sync:sentinel`, `src/sync/read-only-guard.ts`) MUST remain strictly **READ-ONLY** — invoking only `gdocs readonly ...` and `gdrive readonly ...` commands against `MASTER_DOC_ID` and `COMPANION_DOC_ID` (never weaken `src/sync/read-only-guard.ts`). The Companion Smoke-Free Route Doc (`COMPANION_DOC_ID` in `.env`) remains strictly **READ-ONLY** under all circumstances. Raw 44-character Drive IDs, Google Doc URLs, and personal family email addresses must never appear in git-tracked files or `dist/`.
- **Explicit owner-authorized surgical edits on `MASTER_DOC_ID` only.** When — and **only** when — explicitly authorized by the trip owner, an agent may apply surgical, granular in-place edits to the Master Itinerary Google Doc (`MASTER_DOC_ID` in `.env`) using `gdocs mutate sed` or targeted `gdocs mutate replace` with an explicit `--tab <TAB_ID>` flag after verifying raw text uniqueness via `gdocs readonly dump-body`. Full-document or full-tab replacements (`gdocs mutate import-md`, `write`, `clear`, `batch --replace-all`) and `gdrive mutate` on `MASTER_DOC_ID` remain **strictly prohibited** so formatting, hyperlinks, tables, and comment anchors stay 100% intact. Any authorized edit must be verified immediately via `gdocs readonly read` and followed by a full sync + `BookingVault` check + `npm run ship`.

## 8. Mandatory Google Drive & GitHub Pages Ship Gate (`2026-11-29` – `2026-11-30` Standing Rule)

- **Mandatory 4-step `npm run ship` completion gate & clean-tree preflight guard (`scripts/ship.ts`).** Per the user's `2026-11-29T16:39-08:00` standing instruction (*"keep the app in the Google drive up to date with all future changes in this conversation"*), the `2026-11-30` dual-target GitHub Pages activation (`shengfuwang-droid/holiday-trip-2026`), and the `2026-11-30` Chief-of-Staff Retro hardening, every user-facing UI/CSS, dataset (`src/data/`), `BookingVault` (`src/data/encrypted-vault.json`), or upstream Google Doc sync change MUST be committed cleanly on `main` and finished with `npm run ship` plus syncing the `Holiday_Trip_Companion.html` chat preview artifact:
  0. **Preflight Clean-Tree Guard (`ShipDirtyWorkingTreeError`):** Before mutating Google Drive, `scripts/ship.ts` checks `git remote get-url origin` and `git status --porcelain`. Whenever `origin` push is active (`!noPush && !allowDirty`) and uncommitted changes exist, `runShip()` aborts immediately with `ShipDirtyWorkingTreeError` so uncommitted local builds can never diverge between Google Drive and GitHub Pages.
  1. **Step 1/4 (`npm run check`):** Full `tsc --noEmit`, `vitest`, PWA build, standalone preview build, and zero-leak validation (`--require-dist --require-preview`).
  2. **Step 2/4 (`npm run publish:drive`):** Updates `Holiday_Trip_Companion.html` in-place on Google Drive via `gdrive mutate update <DRIVE_PREVIEW_FILE_ID>` without changing sharing permissions and runs `verifyDriveParity()` (`remote.md5Checksum === localMd5` and `Number(remote.size) === localSize`).
  3. **Step 3/4 (`git push origin main`):** Pushes committed `main` to `origin` when configured (unless `--no-push` is passed).
  4. **Step 4/4 (`npm run verify:pages`):** Verifies live GitHub Actions `deploy.yml` completion and live GitHub Pages CDN parity (unless `--no-push` or `--skip-pages-verify` is passed).
- **Read-only Google Drive cryptographic parity verification (`npm run verify:drive`).** `tsx scripts/publish-drive.ts --verify-only` scans `dist-single/holiday-trip-preview.html` for secret leaks, queries `gdrive readonly info <DRIVE_PREVIEW_FILE_ID> --json` (falling back to `gdrive readonly download` in an ephemeral temp directory when the CLI omits `md5Checksum` from `info --json`), and exits non-zero with `DriveOutOfSyncError` (`"GOOGLE DRIVE OUT OF SYNC — run npm run ship"`) whenever `md5Checksum` or `size` differs.
- **Read-only GitHub Pages deployment & Service Worker parity verification (`npm run verify:pages`).** `tsx scripts/verify-pages.ts` extracts `CACHE_NAME` (`holiday-trip-pwa-v1-<hex>`) from local `dist/sw.js`, resolves `HEAD` (or `--sha <sha>`), polls `gh run list` / `gh run watch --exit-status` on `deploy.yml` (`branch=main`) to assert `conclusion === 'success'`, probes `https://shengfuwang-droid.github.io/holiday-trip-2026/` and `sw.js` with bounded Fastly CDN retries to assert HTTP `200`, `<title>Wang Family Trip 2026</title>`, and `remoteCacheName === localCacheName`, and exits non-zero with `PagesOutOfSyncError` (`"GITHUB PAGES OUT OF SYNC — run npm run ship"`) on any mismatch.

