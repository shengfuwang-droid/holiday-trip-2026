# 03: Offline Zero-Signal PWA, GitHub Pages CI/CD & Standalone Preview Export

**What to build:** Equip the travel companion with an offline-first Service Worker and installable Web App Manifest so the full bilingual itinerary, `115` `Place` cards, `GuideEntry` directory, and encrypted `BookingVault` PIN unlock work with zero cellular signal inside Zion Canyon and Antelope Canyon X; configure GitHub Actions deployment to GitHub Pages with automated `dist/` secret-leak verification; and generate a standalone single-file HTML preview bundle.

**Blocked by:** `02: Editorial Mobile-First Bilingual Travel Companion Web App`

**Status:** done

## Context Pointers

- Architecture & security: `CODING_STANDARDS.md`, `wiki/architecture-and-vault.md`, `docs/adr/0001-client-side-aes-gcm-booking-vault.md`
- Spec: `.scratch/holiday-app/spec.md`

## Acceptance Criteria

- [x] Installable Web App Manifest (`manifest.webmanifest`) and crisp app/apple-touch icons configured with bilingual-friendly title, theme/background colors matching the warm editorial palette, and relative paths (`./`) compatible with any GitHub Pages `/<repo>/` base URL.
- [x] Service Worker precaches the complete application shell (`index.html`, JS, CSS, icons, dataset chunks, and encrypted `BookingVaultEnvelope`) on first visit and serves cached assets offline so reloading the app in airplane mode renders all `DayPlan` schedules, `TravelerGroup` filters, `EN`/`繁體中文` switches, `GuideEntry` tabs, and offline WebCrypto `BookingVault` PIN decryption with zero network requests.
- [x] Subtle, non-intrusive offline/cached-ready status indicator in the app header/footer confirms when the canyon offline bundle is cached and ready (localized in `en` and `zh-TW`), while keeping decrypted `BookingVault` secrets strictly out of `CacheStorage` and `localStorage`.
- [x] GitHub Actions workflow (`.github/workflows/deploy.yml`) runs `npm ci`, `npm test`, `npm run validate`, and `npm run build` (including the post-build `dist/` zero-plaintext-secret leak scanner) before deploying `dist/` to GitHub Pages via `actions/upload-pages-artifact` and `actions/deploy-pages`.
- [x] `npm run build:preview` generates a self-contained single-file HTML export (`dist-single/holiday-trip-preview.html` or artifact export) for instant standalone previewing, and runs the automated secret-leak scanner against the single-file output to guarantee zero plaintext confirmation codes, eTickets, rates, or private URLs.
- [x] Automated tests + build verification confirm Service Worker precache manifest completeness, subpath-safe asset URLs, and clean pass of `npm test && npm run validate && npm run build && npm run build:preview`.

