# Holiday Trip 2026 — Antigravity Built-In Cron Sync Sentinel Runbook

Canonical operational runbook for the standing Antigravity built-in cron sentinel keeping **Wang Family Trip 2026** (`holiday-trip-app`) synchronized with the read-only Master Itinerary Google Doc (`MASTER_DOC_ID` in `.env`) and Companion Smoke-Free Route Doc (`COMPANION_DOC_ID` in `.env`) through `2027-01-03T23:59:59-08:00`.

Related docs: [`AGENTS.md`](../AGENTS.md) · [`CODING_STANDARDS.md`](../CODING_STANDARDS.md) · [`GLOSSARY.md`](../GLOSSARY.md) · [`wiki/daily-sync-protocol.md`](../wiki/daily-sync-protocol.md) · [`wiki/user-preferences.md`](../wiki/user-preferences.md) · [`wiki/sync-log.md`](../wiki/sync-log.md)

---

## 1. Architecture & Ownership

1. **Why Antigravity's built-in `schedule` cron daemon (not OS `crontab` or GitHub Actions):**
   - Antigravity Linux devbox containers pause OS timers whenever a conversation sits idle, and OS `crontab` is not installed.
   - GitHub Actions (`deploy.yml`) has no Google Docs/Drive OAuth credentials, no local `.env` / `data/vault.secrets.local.json`, and cannot perform semantic bilingual `en` / `zh-TW` ingestion, Google Maps verification, or local chat preview artifact updates.
   - Antigravity's platform-level `schedule(CronExpression=..., IsDaemon=true, MaxIterations=...)` wakes the owning agent directly on schedule with connected plugins (`gdocs`, `gdrive`, `github`), local `.env`, and full semantic editing + `npm run ship` capabilities.
2. **Why the permanent Root Caller conversation owns the standing cron (not an ephemeral Teamwork subagent):**
   - `schedule(..., IsDaemon=true)` binds the recurring task exclusively to the calling agent's conversation ID.
   - Teamwork subagents (`orchestrator_r1`, workers, and `sentinel`) are terminated by `manage_subagents kill_all` when a Teamwork run finishes.
   - Therefore, the permanent user-facing conversation (`4d5f08f0-f4c2-4c56-8395-055d7b46cb8f`) owns the standing cron directly, ensuring durable wakeups, direct user reporting, and direct access to the chat preview artifact (`Holiday_Trip_Companion.html`).
3. **Why `npm run -s sync:sentinel` (never bare `npm run sync`) is used for periodic polling:**
   - Bare `npm run sync` rewrites `data/sync-state.json` (`lastCheckedAt`) on every `UNCHANGED` poll, dirtying `git status --porcelain` and either blocking `npm run ship` (`ShipDirtyWorkingTreeError`) or causing pointless no-op commits and deployments.
   - `npm run -s sync:sentinel` (`tsx scripts/sync-check.ts --sentinel --json`) is strictly read-only, forces `updateTimestamp: false`, `skipGates: true`, and `redact: true`, rejects incompatible flags (`--publish-drive`, `--no-redact`, `--unredacted`, `--update-timestamp`, `--check-cadence`), short-circuits `TRIP_COMPLETED` with **zero** upstream CLI calls, and guarantees `workingTreeMutated: false`.
   - Even-hour interval `0 */2 * * *` is timezone-invariant across both `Etc/UTC` and `America/Los_Angeles` (PST `UTC-8` continuously through `2027-01-03`), polling every 2 hours (~12 lightweight checks/day) with `MaxIterations=360` as a hard secondary failsafe ceiling (~30 days).

---

## 2. Copy-Ready Standing Cron Activation Payload

Execute once from the permanent user-facing conversation (`4d5f08f0-f4c2-4c56-8395-055d7b46cb8f`), then confirm via `manage_task(Action="list")` that exactly one standing sentinel cron is active:

- **`CronExpression`:** `0 */2 * * *`
- **`IsDaemon`:** `true`
- **`MaxIterations`:** `360`
- **`Prompt` (verbatim):**

```text
[Holiday Trip 2026 — Standing Sync Sentinel Tick]
Working directory: /home/antigravity/shengfuwang-droid/holiday-trip-2026
Canonical runbook: /home/antigravity/shengfuwang-droid/holiday-trip-2026/docs/sentinel-runbook.md

1. Strictly read-only poll: Run `npm run -s sync:sentinel` in `/home/antigravity/shengfuwang-droid/holiday-trip-2026` (NEVER run `gdocs mutate` or `gdrive mutate` on `MASTER_DOC_ID` or `COMPANION_DOC_ID`).
   - If the command fails due to expired/revoked plugin auth (HTTP 401, token expired/revoked, or not logged into GitHub/Google), do NOT run interactive login and do NOT mutate any repo files; emit the relevant `<plugin-card catalog-id="..."></plugin-card>` on its own line and alert the user to reconnect and reply.
2. Branch strictly on `action` from the JSON output:
   - `STOP_CRON_TRIP_COMPLETED` (`shouldCancelCron === true`, past `2027-01-03T23:59:59-08:00`):
     Call `manage_task(Action="list")`, locate this recurring Holiday Trip 2026 sync sentinel task ID, call `manage_task(Action="kill", TaskId="<id>")`, and post a concise trip-completed closure note to the user. Modify zero files.
   - `NOOP_UNCHANGED`:
     Verify `git status --porcelain` is clean (alert the user only if unexpected dirty edits exist). Do NOT touch `data/sync-state.json`, do NOT commit, and do NOT run `npm run ship`. When `cadence.crossedPacificCalendarDay === true`, optionally run read-only `npm run verify:drive -- --json` and `npm run verify:pages -- --json` at most once daily on the designated morning Pacific tick (`16:00Z` / `08:00 PT`) — rather than on every 2-hour tick — and alert the user only if parity fails. Otherwise finish cleanly without noise.
   - `INGEST_AND_SHIP`:
     First verify `git status --porcelain` is empty (if unexpected local edits exist, abort immediately and alert the user rather than mixing commits).
     Then execute the full 12-step ingestion protocol in `docs/sentinel-runbook.md` strictly adhering to `AGENTS.md`, `CODING_STANDARDS.md`, and `wiki/user-preferences.md`:
     (a) Read `.sync-cache/latest-sync-brief.md` + `.sync-cache/latest-sync-report.json` and read-only `gdocs readonly read` / `gdrive readonly list-comments` as needed (never echo raw Doc IDs or plaintext secrets).
     (b) Update `src/data/` (`Place`s with 100% verified HTTPS Google Maps URLs and 0 Apple Maps, `name['zh-TW'] === name.en`, authentic Taiwan Mandarin `zh-TW` prose, unified `All (7)` view with `SF & Amber only` / `僅 SF & Amber` on Dec 19–21, consequence-only To-Do alerts, zero plaintext secrets/rates/codes/emails/Doc IDs; abort and alert user if any new venue's Google Maps location is ambiguous).
     (c) If reservation secrets/rates/codes/links changed, update gitignored `data/vault.secrets.local.json` and run `npm run build:vault`.
     (d) Update `UI_LABELS.syncFooterNote` (`src/utils/i18n.ts`), any place/entity count invariants across `scripts/validate.ts`, `src/validation/dataset-validator.ts`, `src/sync/brief-formatter.ts`, and `tests/`, advance `data/sync-state.json` (with recomputed combined `contentSha256`), and log dated updates in `wiki/sync-log.md`, `wiki/daily-sync-protocol.md`, and `wiki/index.md`.
     (e) Run `npm run check` (`100%` pass, `0` secret leaks), verify `git status --short` contains only intended tracked files (never `.env`, `data/vault.secrets.local.json`, `.sync-cache/`, or `.agents/`), and commit cleanly on `main`.
     (f) Run 4-step `npm run ship` (`check` -> `publish:drive` MD5 parity -> `git push origin main` -> `verify:pages` `deploy.yml` + `CACHE_NAME` parity).
     (g) Copy `dist-single/holiday-trip-preview.html` to `/home/antigravity/.gemini/jetski/brain/v1/default/jetski_remote_agents_3p_devbox/4d5f08f0-f4c2-4c56-8395-055d7b46cb8f/Holiday_Trip_Companion.html` and verify identical `sha256sum` & `md5sum`.
     (h) Confirm `npm run -s sync:sentinel` now returns `NOOP_UNCHANGED` and `git status --porcelain` is empty, then send the user a concise summary of ingested changes, new rev, commit SHA, Drive MD5, and Pages `CACHE_NAME`.
```

---

## 3. Three-State Sentinel Execution Protocol

| Sentinel Action | Trigger Condition | Upstream Polled? | Repo Mutated? | Required Agent Behavior |
| :--- | :--- | :---: | :---: | :--- |
| **`STOP_CRON_TRIP_COMPLETED`** | `now > 2027-01-03T23:59:59-08:00` (`evaluateSyncCadence` returns `TRIP_COMPLETED`) | **No (`0` CLI calls)** | **No** | Call `manage_task(Action="list")` → `manage_task(Action="kill", TaskId=...)` to stop the cron cleanly; post a brief trip-completed closure note to the user. |
| **`NOOP_UNCHANGED`** | Upstream `headRevisionId`, `modifiedTime`, tabs, comments, and Companion Doc match `data/sync-state.json` | **Yes (read-only)** | **No** | Confirm `git status --porcelain` is empty. Do **not** touch `data/sync-state.json`, do **not** commit, and do **not** run `npm run ship`. When `cadence.crossedPacificCalendarDay === true`, optionally run read-only `npm run verify:drive -- --json` and `npm run verify:pages -- --json` at most once daily on the designated morning Pacific tick (`16:00Z` / `08:00 PT`) — rather than on every 2-hour tick — and alert only on parity failure. |
| **`INGEST_AND_SHIP`** | Any upstream revision, timestamp, tab digest, comment, or companion change detected | **Yes (read-only)** | **No (redacted `.sync-cache/` only until ingestion)** | Verify clean working tree, run the full 12-step ingestion checklist below, pass `npm run check`, commit cleanly on `main`, run 4-step `npm run ship`, sync the chat preview artifact, and report to the user. |

---

## 4. Full 12-Step Guardrail-Compliant Semantic Ingestion Checklist (`INGEST_AND_SHIP`)

1. **Pre-Flight Clean-Tree Check:** Run `git status --porcelain`. If non-empty, **abort** and notify the user (never mix unrelated local edits into an automated sync commit, and never pass `--allow-dirty` to `npm run ship`).
2. **Read-Only Upstream Inspection:** Read gitignored `.sync-cache/latest-sync-brief.md` and `.sync-cache/latest-sync-report.json`. Where redacted secrets/rates/codes must be verified for `BookingVault`, run strictly `gdocs readonly read "$MASTER_DOC_ID" --tab <tabId> --comments=false` (and `gdrive readonly list-comments "$MASTER_DOC_ID" --json` if comments drifted) in memory without writing plaintext secrets or raw Doc IDs to repo files.
3. **Verify & Author New/Modified `Place` Records (`src/data/places-vegas.ts`, `src/data/places-zion-sonoma.ts`):** Every `Place` requires a verified HTTPS Google Maps URL (`https://www.google.com/maps/...` or `https://maps.google.com/...`, **never** Apple Maps), exact English proper names in both locales (`name['zh-TW'] === name.en`, zero non-English parenthetical scripts), and natural Taiwan Mandarin (`zh-TW`) smoke-free/stroller/senior operational notes.
4. **Update Hardcoded Place/Entity Counts (only if counts changed):** Synchronize expected counts across `src/validation/dataset-validator.ts`, `scripts/validate.ts`, `src/sync/brief-formatter.ts`, `src/utils/i18n.ts`, and `tests/` (`tests/full-dataset-and-vault.test.ts`, `tests/pwa-and-preview.test.ts`, `tests/editorial-ui.test.ts`, `tests/phone-view.test.ts`).
5. **Update Public Itinerary, Bookings, Legs, Guides & Alerts (`src/data/`):** Update `bookings-public.ts`, `day-plans.ts`, `travelers-and-legs.ts`, `guides-and-alerts.ts`, and `itinerary.ts`. Enforce:
   - Zero plaintext dollar room rates/fees, confirmation codes, airline eTickets, raw Google Doc IDs, personal email addresses, or private booking/webmail URLs.
   - Unified `All (7)` display with `SF & Amber only` (`僅 SF & Amber`) badges on Dec 19–21 couples-only items; preserve the exact 4 `travelerGroups` metadata slices.
   - Consequence-only To-Do `ActionAlert`s and real cancellation/waiver cutoffs (`wiki/user-preferences.md`).
   - Authentic Taiwan Mandarin (`zh-TW`) prose (`飯店`、`訂位代號`、`訂房代號`、`電子機票`、`租車`、`接駁車`、`導航`、`無菸路線`、`免費取消期限`) with English-only proper names (`CODING_STANDARDS.md` §6).
6. **Advance Sync Footer (`src/utils/i18n.ts`):** Update `UI_LABELS.syncFooterNote` (`en` and `zh-TW`) to the new `rev <N> · Synced YYYY-MM-DD` and current verified place count.
7. **Re-Encrypt `BookingVault` (when secrets/rates/codes/links changed):** Edit gitignored `data/vault.secrets.local.json` (bilingual `en` + `zh-TW`, English proper names, `generatedAt` set to upstream `modifiedTime`) and run `npm run build:vault` to regenerate `src/data/encrypted-vault.json` (`PBKDF2-SHA256 >= 210,000` + `AES-256-GCM`).
8. **Harden Redactor / Leak Scanner (if new secret formats appeared):** Confirm `0` secret leaks across `.sync-cache/`; harden `src/validation/secret-patterns.ts` and `src/sync/redactor.ts` with tests if new booking link/code formats appeared.
9. **Advance `data/sync-state.json` & Hydrate `.sync-cache/`:** Update `headRevisionId`, `docsApiRevisionId`, `modifiedTime`, `headContentRevisionModifiedTime`, `tabs[*].{title,contentSha256}`, `unresolvedComments`, `companionDocs`, `lastCheckedAt`, and recomputed combined `contentSha256` (hydrate `.sync-cache/snapshots/rev-<new>/` via read-only `npm run sync` if needed), then verify `npm run -s sync:sentinel` returns `NOOP_UNCHANGED`.
10. **Update Chief-of-Staff Wiki:** Add dated (`YYYY-MM-DD` + commit SHA) entries to `wiki/sync-log.md`, `wiki/daily-sync-protocol.md`, and `wiki/index.md` (strictly zero secrets, raw Doc IDs, personal emails, 13-digit numbers, or currency-rate patterns).
11. **Full Pre-Commit Gate & Clean Commit on `main`:** Run `npm run check` (`tsc --noEmit`, `vitest`, `build`, `build:preview`, `validate -- --require-dist --require-preview` with `0` secret leaks). Verify `git status --short` contains only intended tracked files (never `.env`, `data/vault.secrets.local.json`, `.sync-cache/`, or `.agents/`), commit cleanly on `main` (passing `scripts/hooks/pre-commit`), and confirm `git status --porcelain` is empty.
12. **Mandatory 4-Step `npm run ship` & Chat Preview Artifact Parity:**
    - Execute `npm run ship`: (1) `npm run check` → (2) `npm run publish:drive` (`remoteMd5 === localMd5` & `remoteSize === localSize`) → (3) `git push origin main` → (4) `npm run verify:pages` (`deploy.yml` `success` + live `CACHE_NAME` parity).
    - Copy `dist-single/holiday-trip-preview.html` to `/home/antigravity/.gemini/jetski/brain/v1/default/jetski_remote_agents_3p_devbox/4d5f08f0-f4c2-4c56-8395-055d7b46cb8f/Holiday_Trip_Companion.html` and verify identical `sha256sum` & `md5sum`.

---

## 5. Abort & Safety Rules

- **Expired / Revoked Plugin Auth (`gdrive`, `gdocs`, or `github` HTTP 401 / token expired):** Never run interactive login (`auth login`), never download another CLI binary, and never mutate files. Emit the matching `<plugin-card catalog-id="<plugin>"></plugin-card>` on its own line and ask the user to reconnect on the Customizations page.
- **Unexpected Dirty Working Tree:** If `git status --porcelain` is non-empty before ingestion, abort immediately without committing or shipping and alert the user so in-progress manual edits are never clobbered or mixed.
- **Ambiguous New Venue or Unverifiable Google Maps URL:** Never invent or guess a Google Maps URL and never emit Apple Maps links. If an upstream venue cannot be unambiguously verified to an HTTPS Google Maps URL, pause ingestion and ask the user to clarify before shipping.
- **Transient GitHub Pages Queueing Delay:** If `npm run verify:pages` fails solely on `workflow-run-not-found` due to GitHub Actions queueing delay after `git push origin main` succeeded, retry read-only `npm run verify:pages` once without re-pushing before alerting the user.

---

## 6. 24/7 Google Apps Script Doc Change Watcher (Backup Safety Net)

As an independent, always-on Google-hosted backup safety net alongside Antigravity's built-in cron sentinel, [`scripts/google-apps-script/doc-sync-watcher.gs`](../scripts/google-apps-script/doc-sync-watcher.gs) polls the Master Itinerary Google Doc metadata read-only every **15 minutes** and emails the script owner whenever `getLastUpdated()` advances — prompting a quick `"sync"` reply in Antigravity to ingest changes and ship to GitHub Pages & Google Drive.

- **Zero hardcoded secrets:** Contains zero raw Google Doc IDs, personal email addresses, confirmation codes, or dollar amounts.
- **Strictly read-only:** Reads only Drive file metadata (`getName()`, `getUrl()`, `getLastUpdated()`); never edits, rewrites, or shares the Master Doc or Drive file.
- **Deduplicated & auto-stopping:** Seeds `LAST_SEEN_UPDATED_ISO` on install (no false-positive alert), deduplicates via `LAST_NOTIFIED_UPDATED_ISO`, and automatically uninstalls all triggers with a single closure email after `2027-01-03 23:59:59 PT` (`2027-01-03T23:59:59-08:00`).

### 4-Step Zero-Config Setup (Container-Bound)

1. Open the Master Itinerary Google Doc and click **Extensions → Apps Script**.
2. Replace the contents of `Code.gs` with the full source of [`scripts/google-apps-script/doc-sync-watcher.gs`](../scripts/google-apps-script/doc-sync-watcher.gs) and press **Save** (`Ctrl+S` / `Cmd+S`).
3. Select **`installWatcher`** in the top function dropdown and click **Run**.
4. Approve the prompted Google Apps Script permissions (read-only Drive/Document metadata access and Mail sending to your own account).

### Optional Helpers & Standalone Fallback

- **Test delivery anytime:** Select **`testSendNotification`** and click **Run** to send a `[TEST]` alert email without altering `LAST_SEEN_UPDATED_ISO` or `LAST_NOTIFIED_UPDATED_ISO`.
- **Manual teardown:** Select **`uninstallWatcher`** and click **Run** to remove all `checkMasterDocForSync` triggers and clear timestamp properties.
- **Standalone Apps Script project (optional):** If not bound to the Master Doc via **Extensions → Apps Script**, open **Project Settings → Script Properties**, add property `MASTER_DOC_ID` with the Master Doc ID, and run `installWatcher`.

---

## 7. Hourly Antigravity Remote Automation (`0 * * * *` Through `2027-01-03`)

Because Antigravity Remote Automations spin up a **fresh Linux VM** on every scheduled tick (cloning `shengfuwang-droid/holiday-trip-2026` without gitignored local secret inputs `.env` or `data/vault.secrets.local.json`), [`scripts/bootstrap-secrets.ts`](../scripts/bootstrap-secrets.ts) provides a strictly owner-only Google Drive secrets archive (`holiday-trip-2026-local-secrets.tar.gz`, `shared: false`, single owner-only permission) so every hourly tick can hydrate local secrets safely and run the exact same sentinel pipeline.

### Fresh-VM Secrets Bootstrap & Backup Commands

- **`npm run bootstrap:secrets`** (`tsx scripts/bootstrap-secrets.ts --bootstrap`):
  - If `.env` and `data/vault.secrets.local.json` already exist locally (and `--force` is not passed), exits cleanly (`status: "already-present"`, `downloaded: false`) with **zero** Google Drive calls.
  - On a fresh VM, searches Google Drive read-only (`gdrive readonly search --name-exact holiday-trip-2026-local-secrets.tar.gz --json`), requires **exactly 1** non-trashed, strictly owner-only (`shared !== true`, `ownedByMe !== false`, single `{ role: "owner", type: "user" }` permission) file whose ID SHA-256 is **not** in `RESTRICTED_DOC_ID_SHA256_SET` (`MASTER_DOC_ID`, `COMPANION_DOC_ID`, `DRIVE_PREVIEW_FILE_ID`, or superseded upstream docs), downloads into an ephemeral `0700` temp directory, validates every tarball entry (`tar -tzf` allowlist strictly `.env` and `data/vault.secrets.local.json` + gzip tar header typeflag inspection rejecting symlinks/hardlinks/traversal), extracts into `repoRoot`, sets `chmod 0600` on both files, verifies `isBookingVaultPayload`, and deletes the temp directory in `finally`.
- **`npm run backup:secrets`** (`tsx scripts/bootstrap-secrets.ts --backup`):
  - Run after any local `.env` rotation or `data/vault.secrets.local.json` update during `INGEST_AND_SHIP` so future fresh VMs inherit the latest secrets.
  - Validates `isBookingVaultPayload` locally, tars strictly `.env` and `data/vault.secrets.local.json` inside an ephemeral `0700` temp directory, updates the existing owner-only Drive archive **in-place** via `gdrive mutate update <id> <tarPath> --mime-type application/gzip` (or uploads a new owner-only root archive when `--create-if-missing` is explicitly passed — **never** calling `share`), verifies `shared !== true` via `gdrive readonly info`, and removes the temp directory in `finally`.

### Copy-Paste Hourly Remote Automation Configuration

- **Schedule (`CronExpression`):** `0 * * * *` (hourly through `2027-01-03T23:59:59-08:00`; auto-stops via `STOP_CRON_TRIP_COMPLETED` after Jan 3, 2027 PT)
- **Repository:** `shengfuwang-droid/holiday-trip-2026` (branch `main`, connected plugins: `gdocs`, `gdrive`, `github`)
- **Prompt (copy-paste):**

```text
[Holiday Trip 2026 — Hourly Remote Automation Sync]
Repo: /home/antigravity/shengfuwang-droid/holiday-trip-2026
Runbook: /home/antigravity/shengfuwang-droid/holiday-trip-2026/docs/sentinel-runbook.md

1. Fresh-VM bootstrap:
   - If `node_modules` is missing, run `npm ci`.
   - Run `npm run bootstrap:secrets` to restore gitignored `.env` and `data/vault.secrets.local.json` (`chmod 600`) from owner-only `holiday-trip-2026-local-secrets.tar.gz` (skips Drive with zero calls if already present).
   - Never print raw Google Drive/Doc IDs, PINs, confirmation codes, eTickets, hotel rates, or personal emails.
2. Strictly read-only sentinel poll:
   - Run `npm run -s sync:sentinel` (NEVER run `gdocs mutate` or `gdrive mutate` on `MASTER_DOC_ID` or `COMPANION_DOC_ID`).
   - On expired/revoked plugin auth (HTTP 401 / token expired), stop without mutating files and report which plugin needs reconnection.
3. Branch strictly on `action` from JSON output:
   - `STOP_CRON_TRIP_COMPLETED` (past `2027-01-03T23:59:59-08:00`): Modify zero files and report that the trip window is complete so this hourly automation can be disabled.
   - `NOOP_UNCHANGED`: Confirm `git status --porcelain` is empty. Do NOT modify `data/sync-state.json`, do NOT commit, and do NOT run `npm run ship`. Finish silently/concisely.
   - `INGEST_AND_SHIP`: Confirm `git status --porcelain` is empty, execute the 12-step guardrail-compliant ingestion checklist in `docs/sentinel-runbook.md` §4 (`src/data/`, 100% HTTPS Google Maps, English proper names in `zh-TW`, `BookingVault` re-encryption via `npm run build:vault` + `npm run backup:secrets` if `data/vault.secrets.local.json` changed, `data/sync-state.json`, `wiki/`), pass `npm run check` (`0` secret leaks), commit cleanly on `main`, execute 4-step `npm run ship` (`check` -> `publish:drive` MD5 parity -> `git push origin main` -> `verify:pages` `CACHE_NAME` parity), confirm `npm run -s sync:sentinel` returns `NOOP_UNCHANGED` with clean `git status`, and report a brief summary (new rev, commit SHA, Drive MD5, Pages `CACHE_NAME`).
```


