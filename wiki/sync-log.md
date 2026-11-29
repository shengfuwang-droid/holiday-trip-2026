# Upstream Sync Execution Log

Related pages: [Wiki Index](./index.md) • [Daily Sync Protocol](./daily-sync-protocol.md) • [Source Documents](./source-documents.md) • [Venue Findings (2026-11-28)](./venue-findings-2026-11-28.md)

Chronological record of strictly read-only upstream polls against the Master Itinerary Google Doc (`MASTER_DOC_ID` in `.env`) and Companion Smoke-Free Route Doc (`COMPANION_DOC_ID` in `.env`), plus GitHub Pages deployment milestones.

## 2026-11-29 — Zero-Leak Hardening & Clean-History GitHub Pages Staging

- **Executed On:** `2026-11-29` prior to public GitHub repository creation.
- **Security Hardening:** Moved raw `MASTER_DOC_ID` and `COMPANION_DOC_ID` into gitignored `.env`, replaced tracked `docId` / `companionDocId` fields with SHA-256 digests (`sha256:34557332...` and `sha256:15e15c8b...`), moved upstream Google Doc & `doco.kJ4K7BKtuXFsDvENuWTLNA` comment URLs into encrypted `BookingVault` record `vault-note-master-gdoc` (`35` records), scrubbed all superseded Drive IDs and personal family email addresses across `src/`, `tests/`, `wiki/`, `docs/`, and `.scratch/`, added `google-doc-id` + `family-email-address` detectors to `scanForSecretLeaks`, and rebuilt a clean zero-leak `main` commit history verified by `npm run check` (`0` leaks across all tracked files, `dist/`, `dist-single/`, and `git log -p main`).
- **GitHub Pages Status (`2026-11-29`):** Clean `main` branch staged locally with `.github/workflows/deploy.yml` (`actions/deploy-pages@v4`, subpath-safe `./` PWA bundle); awaiting GitHub plugin connection in Antigravity to push `origin/main` and enable GitHub Pages.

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
