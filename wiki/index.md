# Chief-of-Staff Wiki Index

Historical memory for the 2026–2027 Wang–Tseng–Chen Family Holiday Trip Companion (`holiday-trip-app`), initialized on `2026-11-28`, consolidated onto zero-leak release baseline `holiday-trip-app@85966c6` on `2026-11-29`, updated on `2026-11-29` following the user's Option B decision to publish `Holiday_Trip_Companion.html` directly to Google Drive (`DRIVE_PREVIEW_FILE_ID` in `.env`, `sha256:29b94761...`) with pre-rendered Quick-Look markup, updated on `2026-11-30` (`shengfuwang-droid/holiday-trip-2026@6df56cb`, GitHub Actions `deploy.yml` run `46485871087`) when Drive-only hosting was superseded by active dual-target delivery across GitHub Pages (`https://shengfuwang-droid.github.io/holiday-trip-2026/`) and in-place Google Drive (`Holiday_Trip_Companion.html`), and hardened on `2026-11-30` (`shengfuwang-droid/holiday-trip-2026@98451ce`) with preflight clean-tree enforcement (`ShipDirtyWorkingTreeError`) and 4-step `npm run ship` live GitHub Pages `CACHE_NAME` parity verification (`npm run verify:pages`) through `2027-01-03`. Every page records dated historical observations and decisions rather than timeless claims about code.

## User Preferences & Decisions

- [User Preferences & Product Decisions](./user-preferences.md) — Five foundational decisions confirmed by the trip owner on `2026-11-28`, the `2026-11-29` custom family `BookingVault` passcode rotation, Option B Google Drive single-file HTML delivery, English-only proper names in `zh-TW`, compact 4-group `TravelerGroup` filter, and standing Google Drive parity rule (`npm run ship` / `npm run verify:drive`), plus the `2026-11-30` activation and 4-step hardening (`shengfuwang-droid/holiday-trip-2026@6df56cb` → `98451ce`) of dual-target GitHub Pages (`https://shengfuwang-droid.github.io/holiday-trip-2026/`) + Google Drive delivery superseding `2026-11-29` Drive-only hosting.

## Source Documents & Findings

- [Source Documents & Upstream Disambiguation](./source-documents.md) — `2026-11-28` catalog of the Master Itinerary Google Doc (`MASTER_DOC_ID` in `.env`, `headRevisionId: 221`), unshared Companion Smoke-Free Route Doc (`COMPANION_DOC_ID` in `.env`), superseded Drive drafts (tracked by SHA-256 digest), and read-only extraction artifacts.
- [Venue Verification & Itinerary Findings (2026-11-28)](./venue-findings-2026-11-28.md) — `2026-11-28` primary-source audit of all `115` venues across Las Vegas, Zion National Park, Page (AZ), and Sonoma, including permanent/seasonal closures, the Antelope Canyon X Apple Maps hazard, booking conflicts, and open comment `doco.kJ4K7BKtuXFsDvENuWTLNA`.

## Architecture, Security & Retrospectives

- [Architecture, Offline PWA & Encrypted BookingVault](./architecture-and-vault.md) — `2026-11-28`–`2026-11-29` architectural and cryptographic record: Vite + strict TypeScript + Vanilla CSS zero-network offline PWA, `PBKDF2` + `AES-256-GCM` `BookingVault` (`35` encrypted records including `vault-note-master-gdoc`), `VAULT_PIN=` and `MASTER_DOC_ID=`/`COMPANION_DOC_ID=`/`DRIVE_PREVIEW_FILE_ID=` leak guards, SHA-256 Drive ID & Gmail address build scanners, `happy-dom` pre-rendered `Holiday_Trip_Companion.html` + bilingual `<noscript>` Quick-Look fallback, and guarded in-place `scripts/publish-drive.ts` pipeline.
- [Engineering Retrospective & Two-Axis Review Resolution (2026-11-28)](./retro-2026-11-28.md) — `2026-11-28` retrospective covering parallel vertical-slice execution, Retro #1 pre-commit/runtime-guardrail hardening, and every Standards + Spec fix landed prior to merging onto `main`.
- [Dual-Target Ship & Sync Hardening Retrospective (2026-11-30)](./retro-2026-11-30.md) — `2026-11-30` Chief-of-Staff retrospective (`shengfuwang-droid/holiday-trip-2026@2b40de9` → `98451ce`) eliminating dirty-tree Drive/Pages divergence via `ShipDirtyWorkingTreeError` preflight checks and closing the post-push verification gap via `scripts/verify-pages.ts` (`deploy.yml` + Fastly CDN Service Worker `CACHE_NAME` parity).

## Daily Sync & Operations

- [Daily Google Doc Sync Protocol (Through 2027-01-03)](./daily-sync-protocol.md) — `2026-11-28`–`2026-11-30` protocol for read-only revision/comment polling, pinned `rev 221` SHA-256 digests, `.sync-cache/` digest-backed diffing, Pacific calendar-day rollover + `18h` wakeup cadence, and 4-step dual-target `npm run sync` → commit → `npm run ship` (`check` → `publish:drive` MD5 parity → `git push origin main` → `verify:pages` `CACHE_NAME` parity at `shengfuwang-droid/holiday-trip-2026@98451ce`) delivery through `2027-01-03`.
- [Upstream Sync Execution Log](./sync-log.md) — Chronological log of dated read-only sync runs against the Master Itinerary Google Doc (`MASTER_DOC_ID` in `.env`) from `2026-11-28` through `2026-11-30`, plus `2026-11-29` Option B `Holiday_Trip_Companion.html` Google Drive publications, `verify:drive` parity checks, and `2026-11-30` dual-target GitHub Pages + Google Drive shipping and 4-step `verify:pages` parity runs.



