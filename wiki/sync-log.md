# Upstream Sync Execution Log

Related pages: [Wiki Index](./index.md) • [Daily Sync Protocol](./daily-sync-protocol.md) • [Source Documents](./source-documents.md) • [Venue Findings (2026-11-28)](./venue-findings-2026-11-28.md)

Chronological record of strictly read-only upstream polls against the Master Itinerary Google Doc (`MASTER_DOC_ID` in `.env`) and Companion Smoke-Free Route Doc (`COMPANION_DOC_ID` in `.env`), plus Option B Google Drive single-file HTML publication milestones.

## 2026-11-29 — 4-Group `TravelerGroup` Filter Simplification, Validator Invariant & In-Place Google Drive Republish

- **Executed On:** `2026-11-29` (evening Pacific Time, building on `holiday-trip-app@dda4d2a` following the user's `2026-11-29T16:38-08:00` instruction: *"Change the filter group to only 4 groups: All(7), Dec 26 Zion (5) and Dec 26 Antelope (2), and SF & Amber 12/19-21 (2)"*).
- **Dataset, Storage Fallback & Mechanical Guardrail Updates:** Superseded the `2026-11-28` 7-group layout by removing `'household-bay-area'`, `'household-tampa'`, and `'household-mom'` from `TravelerGroupId`, `travelerGroups`, and all dataset arrays across `src/data/*.ts`, ordered `travelerGroups` strictly as `['all', 'dec26-zion', 'dec26-antelope', 'couples-dec19-21']` with exact compact labels (`All (7)` / `全部 (7)`, `Dec 26 Zion (5)`, `Dec 26 Antelope (2)`, `SF & Amber 12/19-21 (2)`), added graceful `'all'` fallback in `normalizeTravelerGroupId` and `src/ui/index.ts`, codified the rule in `CODING_STANDARDS.md` §2 and `GLOSSARY.md`, and enforced exact 4-group count, order, and `shortLabel` invariants in `src/validation/dataset-validator.ts` (`EXPECTED_TRAVELER_GROUPS`).
- **In-Place Google Drive & Preview Republish (`Holiday_Trip_Companion.html`):** Verified `100%` pass via `npm run check` (`0` secret/ID leaks across tracked files, `dist/`, and `dist-single/holiday-trip-preview.html`), republished `Holiday_Trip_Companion.html` **in-place** on Google Drive via `npm run publish:drive` (`DRIVE_PREVIEW_FILE_ID` in gitignored `.env`, SHA-256 digest `sha256:29b94761e71f4408ee72e424f008072e34ea53c5dddbdbf0b399c6ceca8ef236`, zero `gdrive mutate share` calls and zero `mutate` calls against `MASTER_DOC_ID` or `COMPANION_DOC_ID`), and refreshed the standalone chat preview artifact identically.

## 2026-11-29 — Bilingual English Proper-Names Refactor, Validator Guardrails & In-Place Google Drive Republish (`holiday-trip-app@dda4d2a`)

- **Executed On:** `2026-11-29` (evening Pacific Time, building on `holiday-trip-app@c001018` following the user's `2026-11-29T16:36-08:00` correction: *"Don't translate names when switching to Chinese in the app. Just use English names for all."*).
- **Dataset, Vault & Mechanical Guardrail Updates:** Set `name['zh-TW'] === name.en` across all `115` `Place` records and all `7` `TravelerMember` records, replaced all translated Chinese proper names across `src/data/*.ts`, `src/utils/i18n.ts`, `public/manifest.webmanifest`, and `data/vault.secrets.local.json` (`35` records re-encrypted into `src/data/encrypted-vault.json` via `npm run build:vault` using `VAULT_PIN` in gitignored `.env`), codified the rule in `CODING_STANDARDS.md` §6, and added mechanical enforcement (`BANNED_ZH_TW_PROPER_NAMES`, English-script checks, and vault dictionary locale validation) in `src/validation/dataset-validator.ts` and `scripts/validate.ts`.
- **In-Place Google Drive & Preview Republish (`Holiday_Trip_Companion.html`):** Verified `100%` pass via `npm run check` (`0` secret/ID leaks across tracked files, `dist/`, and `dist-single/holiday-trip-preview.html`), republished `Holiday_Trip_Companion.html` **in-place** on Google Drive via `npm run publish:drive` (`DRIVE_PREVIEW_FILE_ID` in gitignored `.env`, SHA-256 digest `sha256:29b94761e71f4408ee72e424f008072e34ea53c5dddbdbf0b399c6ceca8ef236`, zero `gdrive mutate share` calls and zero `mutate` calls against `MASTER_DOC_ID` or `COMPANION_DOC_ID`), and refreshed the standalone chat preview artifact identically.

## 2026-11-29 — Afternoon Sync Check & Option B Google Drive Single-File HTML Publication

- **Executed On:** `2026-11-29` (`16:48–16:50-08:00` Pacific Time / `2026-11-30T00:48:21Z`–`00:49:23.135Z` UTC), building on `holiday-trip-app@85966c6` following the user's `2026-11-29T16:33-08:00` decision to adopt **Option B — Save to Google Drive (No GitHub Needed)**.
- **Upstream Read-Only Sync Result (`npm run sync`):** `UNCHANGED` (`headRevisionId: 221`, `modifiedTime: 2026-11-28T20:07:46.577Z`, 1 open comment `doco.kJ4K7BKtuXFsDvENuWTLNA`, companion Doc `rev 1` with `shared: false`, SHA-256 content digest unchanged at `67195442da2c4ed5015c30065890141bf236c73127b58eeab338fa1aa18cc01f`). Advanced `lastCheckedAt` in `data/sync-state.json` to `2026-11-30T00:49:23.135Z`. Zero `mutate` calls executed against `MASTER_DOC_ID` or `COMPANION_DOC_ID`.
- **Google Drive Delivery (`Holiday_Trip_Companion.html`):** Built leak-verified pre-rendered single-file HTML (`dist-single/holiday-trip-preview.html` → `/tmp/Holiday_Trip_Companion.html`, `0` secret leaks, pre-rendered `#app` + bilingual `<noscript>` Quick-Look tip + 16-day `<noscript>` Google Maps fallback), uploaded `Holiday_Trip_Companion.html` (`mimeType: text/html`) to the user's Google Drive root (`DRIVE_PREVIEW_FILE_ID` stored strictly in gitignored `.env`, SHA-256 digest `sha256:29b94761e71f4408ee72e424f008072e34ea53c5dddbdbf0b399c6ceca8ef236`, zero `gdrive mutate share` calls so sharing remains 100% user-controlled), and verified in-place updates via `npm run publish:drive` (`scripts/publish-drive.ts`).

## 2026-11-29 — Zero-Leak Hardening & Clean-History Release Baseline (`holiday-trip-app@85966c6`)

- **Executed On:** `2026-11-29` (`holiday-trip-app@85966c6` on `main`).
- **Security Hardening:** Moved raw `MASTER_DOC_ID` and `COMPANION_DOC_ID` into gitignored `.env`, replaced tracked `docId` / `companionDocId` fields with SHA-256 digests (`sha256:34557332...` and `sha256:15e15c8b...`), moved upstream Google Doc & `doco.kJ4K7BKtuXFsDvENuWTLNA` comment URLs into encrypted `BookingVault` record `vault-note-master-gdoc` (`35` records), scrubbed all superseded Drive IDs and personal family email addresses across `src/`, `tests/`, `wiki/`, `docs/`, and `.scratch/`, added `google-doc-id` + `family-email-address` detectors to `scanForSecretLeaks`, and rebuilt a clean zero-leak `main` commit history (`holiday-trip-app@85966c6`) verified by `npm run check` (`0` leaks across all tracked files, `dist/`, `dist-single/`, and `git log -p main`).
- **Delivery Direction Update (`2026-11-29T16:33-08:00`):** Superseded GitHub Pages publication in favor of Option B (direct Google Drive single-file `Holiday_Trip_Companion.html` upload + daily in-place `npm run publish:drive` updates through `2027-01-03`, while retaining `.github/workflows/deploy.yml` in-repo if static hosting is ever desired later).

## 2026-11-29 — Daily Pacific Rollover Sync Check

- **Executed On:** `2026-11-29` (`10:12:02-08:00` Pacific Time / `2026-11-29T18:12:02.462Z` UTC) via `npm run sync -- --check-cadence` (`STALE_NEEDS_SYNC` due to Pacific calendar-day rollover since `2026-11-28`) followed by `npm run sync` (`scripts/sync-check.ts`).
- **Commands Invoked:** Strictly allowlisted `gdrive readonly` (`info`, `revisions`, `list-comments`) and `gdocs readonly` (`list-tabs`) against the Master Itinerary Google Doc (`MASTER_DOC_ID` in `.env`) and Companion Smoke-Free Route Doc (`COMPANION_DOC_ID` in `.env`). Zero `mutate` calls executed.
- **Result Status:** `UNCHANGED` (`headRevisionId: 221`, `modifiedTime: 2026-11-28T20:07:46.577Z`, 1 open comment `doco.kJ4K7BKtuXFsDvENuWTLNA`, companion Doc `rev 1` with `shared: false`, SHA-256 digests unchanged at `67195442da2c4ed5015c30065890141bf236c73127b58eeab338fa1aa18cc01f`).
- **Sync State Update:** Advanced `lastCheckedAt` in `data/sync-state.json` to `2026-11-29T18:12:02.462Z` (`[sync:cadence] FRESH` verified immediately afterward).

## 2026-11-28 — Live `rev 221` SHA-256 Baseline Hydration & Cache Seeding (`holiday-trip-app@d2efb2a`)

- **Executed On:** `2026-11-28` (`22:00:04-08:00` Pacific Time / `2026-11-29T06:00:04.623Z` UTC) via `npm run sync` (`scripts/sync-check.ts`).
- **Repository Commit:** `holiday-trip-app@d2efb2a` on `main`.
- **Commands Invoked:** Strictly allowlisted `gdrive readonly` (`info`, `revisions`, `list-comments`) and `gdocs readonly` (`list-tabs`, `read --json`, `read --tab t.0 --comments=false`, `read --tab t.il0qhttz33gs --comments=false`). Zero `mutate` calls executed.
- **Result Status:** `UNCHANGED` (`headRevisionId: 221`, `modifiedTime: 2026-11-28T20:07:46.577Z`, 1 open comment `doco.kJ4K7BKtuXFsDvENuWTLNA`, companion Doc `rev 1` with `shared: false`).
- **Pinned SHA-256 Digests Recorded in `data/sync-state.json`:**
  - `t.0` (`Itinerary: Las Vegas, Zion & Sonoma`): `ec8b4529a549f7919bd98e91ad96fbaa2d1fa9d4427ea5d91dbc5d5138017415`
  - `t.il0qhttz33gs` (`Dining & Activity Guides`): `f03a0455428aacdf71a1b29cdc717cb4b278997099abef6afc3ab01842dfd38b`
  - Combined `contentSha256`: `67195442da2c4ed5015c30065890141bf236c73127b58eeab338fa1aa18cc01f`
- **Local `.sync-cache/` Verification:** Seeded redacted `.sync-cache/snapshots/rev-221/t.0.md`, `t.0.digests.json`, `t.il0qhttz33gs.md`, and `t.il0qhttz33gs.digests.json`; `scanForSecretLeaks(['.sync-cache'], manifest)` reported `0` findings across all `4` cached files.

## 2026-11-28 — Initial Read-Only Reconnaissance & Baseline Extraction (`holiday-trip-app@c2c0ec9` / `holiday-trip-app@dd40efa`)

- **Executed On:** `2026-11-28` by reconnaissance subagent `55d1447ebadb229ef20da4d4edab1f22` (`recon_report.md` and `itinerary_structured.json`), ratified in `holiday-trip-app@c2c0ec9` and `holiday-trip-app@dd40efa`.
- **Observed Upstream State:** Master Itinerary Google Doc (`MASTER_DOC_ID` in `.env`) stood at `headRevisionId: 221` (`modifiedTime: 2026-11-28T20:07:46.577Z`, `headContentRevisionModifiedTime: 2026-11-28T19:53:49.390Z`) with two tabs (`t.0` and `t.il0qhttz33gs`), `1` unresolved comment (`doco.kJ4K7BKtuXFsDvENuWTLNA` on `"Zion Canyon Hot Springs"`), and Companion Smoke-Free Route Doc (`COMPANION_DOC_ID` in `.env`) at `headRevisionId: 1` (`shared: false`).
- **Outcome:** Ingested `6` flights, `4` hotel stays (`13` room assignments), `1` rental car, `14` chronological dining reservations, `2` ticketed attractions, `56` curated guide entries, `7` `ActionAlert` items, and `115` verified `Place` records (`100%` HTTPS Google Maps coverage) while isolating reservation secrets inside `BookingVault`.
