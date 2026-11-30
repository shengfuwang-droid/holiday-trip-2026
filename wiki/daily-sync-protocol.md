# Daily Google Doc Sync Protocol (Through 2027-01-03)

Related pages: [Wiki Index](./index.md) • [User Preferences](./user-preferences.md) • [Source Documents](./source-documents.md) • [Venue Findings (2026-11-28)](./venue-findings-2026-11-28.md) • [Architecture & BookingVault](./architecture-and-vault.md) • [Sync Log](./sync-log.md)

## Upstream Baseline Snapshot & Pinned SHA-256 Digests (2026-11-28)

On `2026-11-28`, reconnaissance subagent `55d1447ebadb229ef20da4d4edab1f22` recorded the initial `rev 221` metadata baseline (`holiday-trip-app@c2c0ec9`), and live read-only execution of `npm run sync` on `2026-11-28` (Pacific Time; `2026-11-29T06:00:04.623Z` UTC, committed on `main` at `holiday-trip-app@d2efb2a`) pinned the real SHA-256 tab and document digests in `data/sync-state.json`:

- **Master `docId`:** `MASTER_DOC_ID` in `.env` (`SyncState` digest `sha256:3455733282c960b5d298a894947bbd5e3b4d63e804abf49ed7181a2181681dd2`)
- **Baseline `headRevisionId`:** `221` (`docsApiRevisionId: AHj4eMRYKwsg7n7uskv1ASq61lHWyq2o93C0jaStoeh6wZG5xiXtoAcDUhH9w8cvXWLuPNK51uc-Pa-6Pf7Gy9xBJNArAH4TuM-TjHKKqg`)
- **Baseline `modifiedTime`:** `2026-11-28T20:07:46.577Z` (`headContentRevisionModifiedTime: 2026-11-28T19:53:49.390Z`)
- **Pinned Tab Digests (`holiday-trip-app@d2efb2a`, `2026-11-28`):**
  - `t.0` (`Itinerary: Las Vegas, Zion & Sonoma`): `ec8b4529a549f7919bd98e91ad96fbaa2d1fa9d4427ea5d91dbc5d5138017415`
  - `t.il0qhttz33gs` (`Dining & Activity Guides`): `f03a0455428aacdf71a1b29cdc717cb4b278997099abef6afc3ab01842dfd38b`
  - Combined `contentSha256`: `67195442da2c4ed5015c30065890141bf236c73127b58eeab338fa1aa18cc01f`
- **Baseline Unresolved Comments (`1`):** `doco.kJ4K7BKtuXFsDvENuWTLNA` (`2026-11-28T20:07:46.488Z`, anchored to `"Zion Canyon Hot Springs"` in `t.il0qhttz33gs`)
- **Companion Doc Baseline:** `COMPANION_DOC_ID` in `.env` (`SyncState` digest `sha256:15e15c8b6fdc7598161b419abfe3dcabcdfa077636a3bc2ef2cc5adfa0b8ad87`, `headRevisionId: 1`, `modifiedTime: 2026-06-11T01:23:35.992Z`, `shared: false`)
- **Active Sync Window:** Configured on `2026-11-28` (`holiday-trip-app@d2efb2a`) from `2026-11-28` through **`2027-01-03T23:59:59-08:00`**, concluding the day after the core family trip ended on `2027-01-02` (while retaining `Likuan Chen`'s `2027-02-22` `JX 011` return segment in the dataset).

## Read-Only Poll & Digest-Backed Diff Workflow (`2026-11-28` – `2026-11-29`)

As implemented on `2026-11-28` (`holiday-trip-app@58980c9` and `holiday-trip-app@d2efb2a`) and hardened on `2026-11-29` across `src/sync/read-only-guard.ts`, `src/sync/diff-engine.ts`, `src/sync/redactor.ts`, and `scripts/sync-check.ts`:

1. **Read-Only CLI Guardrail:** `assertReadOnlyWorkspaceCommand` permitted only allowlisted `gdrive readonly` and `gdocs readonly` commands whose target document SHA-256 digest matched the Master Itinerary Google Doc (`MASTER_DOC_ID` in `.env`) or Companion Smoke-Free Route Doc (`COMPANION_DOC_ID` in `.env`), throwing `ReadOnlyViolationError` prior to process spawn on any mutating verb or non-allowlisted document ID.
2. **Baseline Seeding & Drift Detection (`src/sync/diff-engine.ts` at `holiday-trip-app@d2efb2a`):**
   - **Unchanged (`UNCHANGED`):** When `headRevisionId`, `docsApiRevisionId`, `modifiedTime`, tab metadata, comments, and companion metadata matched `data/sync-state.json`, `runUpstreamSyncCheck` updated `lastCheckedAt` (unless `--dry-run` was passed). If gitignored `.sync-cache/snapshots/rev-<id>/` lacked baseline files or `data/sync-state.json` lacked 64-hex SHA-256 digests, the `UNCHANGED` check also fetched tab markdown read-only, hydrated `contentSha256` + `tabs[*].contentSha256`, and wrote redacted `.md` snapshots alongside SHA-256 line-digest sidecars (`*.digests.json`).
   - **Changed (`CHANGED`):** When upstream revisions or comments drifted, `runUpstreamSyncCheck` compared live raw line SHA-256 multisets against the cached `*.digests.json` baseline (preventing false-positive diffs on unchanged secret-bearing lines while never persisting plaintext secrets in `.sync-cache/`), detected candidate new venues, `BookingVault` secret categories, and `ActionAlert` impacts on raw lines prior to redaction, emitted a redacted Chief-of-Staff brief, and gated exit status behind `npm run build` + `npm run validate -- --require-dist`.
3. **Dataset & Wiki Ingestion Gate:** Under the protocol established on `2026-11-28`, any upstream itinerary edit required verifying HTTPS Google Maps URLs + `en`/`zh-TW` copy for added places, re-encrypting `BookingVault` if reservation secrets changed, passing `npm run check`, advancing `data/sync-state.json`, and recording a dated entry in [Sync Log](./sync-log.md).
4. **In-Place Google Drive HTML Publishing (`npm run publish:drive`, added `2026-11-29` onto `holiday-trip-app@85966c6`):** Following the user's `2026-11-29` choice of **Option B — Save to Google Drive (No GitHub Needed)**, `scripts/publish-drive.ts` (`npm run publish:drive`) became the delivery step paired with `npm run sync` whenever upstream itinerary/booking changes or UI updates landed through `2027-01-03`:
   - **Target-ID Safety Guardrail (`assertSafeDrivePublishTarget`):** Before running builds or spawning `gdrive`, `scripts/publish-drive.ts` verified that `DRIVE_PREVIEW_FILE_ID` in gitignored `.env` (`sha256:29b94761e71f4408ee72e424f008072e34ea53c5dddbdbf0b399c6ceca8ef236`) was non-empty, non-placeholder, and strictly NOT equal to `MASTER_DOC_ID` (`sha256:34557332...`), `COMPANION_DOC_ID` (`sha256:15e15c8b...`), or any superseded upstream Google Doc digest — throwing `DrivePublishTargetError` immediately if equal, while `src/sync/read-only-guard.ts` remained 100% read-only for `MASTER_DOC_ID` and `COMPANION_DOC_ID`.
   - **Leak-Verified Build & In-Place `gdrive mutate update`:** `npm run publish:drive` executed `npm run build:preview` + `npm run validate -- --require-dist --require-preview` (`0` secret/ID leaks), copied `dist-single/holiday-trip-preview.html` to `/tmp/Holiday_Trip_Companion.html`, and invoked exclusively `gdrive mutate update <DRIVE_PREVIEW_FILE_ID> /tmp/Holiday_Trip_Companion.html --mime-type "text/html"` (never `gdrive mutate share` or `upload`), replacing `Holiday_Trip_Companion.html` **in-place** while preserving the exact same Google Drive file ID, URL, and family sharing permissions.

## Antigravity VM Pause Behavior & Cadence Enforcement (2026-11-28 – 2026-11-29)

On `2026-11-28`, environment constraints documented for the Antigravity Linux devbox established that the VM — including OS `crontab` jobs and background timers — paused whenever the conversation sat idle between turns and resumed upon conversation wakeup:

- **Pacific Rollover + 18-Hour Threshold (`holiday-trip-app@d2efb2a`, `2026-11-28`):** `evaluateSyncCadence` in `src/sync/cadence.ts` (`DEFAULT_MAX_AGE_HOURS = 18`) reported `STALE_NEEDS_SYNC` whenever `now <= 2027-01-03T23:59:59-08:00` AND either `crossedPacificCalendarDay` (`America/Los_Angeles`) rolled over to a new calendar day OR `ageHours >= 18` elapsed since `lastCheckedAt`, transitioning to `TRIP_COMPLETED` once past `2027-01-03T23:59:59-08:00`.
- **Chief-of-Staff Wakeup Rule (`2026-11-28`, updated `2026-11-29`):** Under the operational rule adopted on `2026-11-28` and extended on `2026-11-29`, session wakeups between `2026-11-28` and `2027-01-03` check cadence first, run `npm run sync` whenever `STALE_NEEDS_SYNC` is reported, and whenever upstream Master Google Doc edits are ingested into the dataset/vault, run `npm run publish:drive` + refresh `Holiday_Trip_Companion.html` chat artifact so the family's Google Drive file stays synced in-place at the identical link.

