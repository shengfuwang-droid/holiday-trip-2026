# AGENTS.md — `holiday-trip-app`

Mobile-first, offline-ready bilingual (`en` / `zh-TW`) PWA travel companion for the Dec 19, 2026 – Jan 2, 2027 family holiday trip (Las Vegas, Zion National Park, Page AZ, Bay Area, and Sonoma), delivered via dual-target publishing on GitHub Pages (`https://shengfuwang-droid.github.io/holiday-trip-2026/`) and in-place on Google Drive (`Holiday_Trip_Companion.html`).

## Hard Guardrails

1. **Read-Only Automated Sync & Explicit Owner-Authorized Surgical Edits on Master Doc (`2026-12-12` Policy Refinement)**: Automated sync pipelines (`npm run sync`, `npm run sync:sentinel`, `src/sync/read-only-guard.ts`) MUST remain strictly **READ-ONLY** (`gdocs readonly` / `gdrive readonly` only; never weaken `src/sync/read-only-guard.ts`). Surgical, granular `gdocs mutate` edits (`sed` or targeted `replace` with explicit `--tab` — never full-doc replacement such as `import-md`, `write`, `clear`, or `batch --replace-all`) are permitted on the Master Itinerary Google Doc (`MASTER_DOC_ID` in `.env`) **only when explicitly authorized by the trip owner**. The Companion Smoke-Free Route Doc (`COMPANION_DOC_ID` in `.env`) remains strictly **READ-ONLY** at all times.
2. **Zero Plaintext Secrets, Doc IDs, or Personal Emails in `dist/` & Git**: Confirmation codes, eTickets, hotel rates/fees, partner-badge notes, raw Google Drive Doc IDs / URLs, personal family email addresses, and private webmail or cloud-note URLs live only in gitignored local secret inputs (`.env` and `data/vault.secrets.local.json`) and ship exclusively inside the `PBKDF2` + `AES-256-GCM` encrypted `BookingVault`.
3. **100% Google Maps Coverage**: Every `Place` must carry a verified HTTPS Google Maps URL (`npm run validate` enforces this; never emit Apple Maps URLs).
4. **Vanilla CSS & Taiwan Mandarin (`zh-TW`)**: Follow all visual, senior/family ergonomic, TypeScript, and `zh-TW` terminology rules in `CODING_STANDARDS.md`.
5. **Mandatory Dual-Target Ship Gate (`npm run ship`)**: Commit changes cleanly first (`ShipDirtyWorkingTreeError` blocks dirty working trees before touching Google Drive unless `--no-push` or `--allow-dirty` is passed), then finish every user-facing code, dataset, `BookingVault`, or Google Doc sync change with `npm run ship` (`scripts/ship.ts`: `npm run check` → `npm run publish:drive` with `remoteMd5 === localMd5` parity → `git push origin main` → `npm run verify:pages` with `deploy.yml` + `CACHE_NAME` parity) plus syncing the `Holiday_Trip_Companion.html` chat preview artifact.
   Verify standing dual-target parity anytime via read-only `npm run verify:drive` and `npm run verify:pages` (`CODING_STANDARDS.md` §8).

## Context Pointers

- **`CODING_STANDARDS.md`**: Read before writing, reviewing, or shipping TypeScript, CSS, `BookingVault` crypto, dataset schemas, `zh-TW` copy, or Google Drive / GitHub Pages updates (§8).
- **`GLOSSARY.md`**: Read before naming types, components, CLI flags, or test cases.
- **`wiki/index.md`**: Read before making product, venue, security, or sync decisions; update relevant dated pages (`YYYY-MM-DD` + `holiday-trip-app@<sha>`) whenever durable facts or upstream Doc revisions land.
- **`.scratch/holiday-app/spec.md` & `.scratch/holiday-app/issues/`**: Read when implementing or reviewing tracer-bullet vertical slices (`01` through `04`).

## Agent skills

### Issue tracker

Issues and specs are tracked as local markdown files under `.scratch/<feature-slug>/`. See `docs/agents/issue-tracker.md`.

### Triage labels

Tickets use the five canonical triage roles (`needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, `wontfix`) plus `in-progress` and `done` in `Status:` lines. See `docs/agents/triage-labels.md`.

### Domain docs

Single-context domain layout (`GLOSSARY.md` and `docs/adr/` at the repo root). See `docs/agents/domain.md`.
