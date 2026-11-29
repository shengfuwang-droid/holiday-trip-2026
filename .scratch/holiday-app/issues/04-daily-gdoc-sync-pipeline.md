# 04: Read-Only Daily Master Google Doc Sync CLI & Operations Runbook

**What to build:** Implement the `npm run sync` CLI (`scripts/sync-check.ts`) and tested read-only upstream diff engine that polls the Master Itinerary Google Doc (`MASTER_DOC_ID` in `.env`) and Companion Smoke-Free Route Doc (`COMPANION_DOC_ID` in `.env`) strictly via `gdrive readonly` / `gdocs readonly`, compares live revision and comment metadata against `data/sync-state.json` (`SyncState`), emits structured human- and agent-readable diff reports, re-runs validation and build gates, and enforces the daily sync runbook through January 3, 2027.

**Blocked by:** `01: Verified Bilingual Dataset, 100% Google Maps Gate & Encrypted BookingVault`

**Status:** done

## Context Pointers

- Sync protocol & baseline: `wiki/daily-sync-protocol.md`, `wiki/source-documents.md`, `docs/adr/0002-read-only-gdoc-sync-and-app-owned-maps-links.md`
- Standards & vocabulary: `CODING_STANDARDS.md`, `GLOSSARY.md`, `.scratch/holiday-app/spec.md`

## Acceptance Criteria

- [x] Read-only CLI wrapper structurally enforces that only `gdrive readonly ...` and `gdocs readonly ...` subcommands can be spawned, throwing immediately if any non-`readonly` verb (`mutate`, `write`, `update`, `delete`, `create`, `sed`, `import-md`) is passed, and targeting only the Master Itinerary Google Doc (`MASTER_DOC_ID` in `.env`) and Companion Smoke-Free Route Doc (`COMPANION_DOC_ID` in `.env`).
- [x] `data/sync-state.json` tracks `SyncState` (`docId` SHA-256 digest, `headRevisionId: "221"`, `modifiedTime: "2026-11-28T20:07:46.577Z"`, tab metadata for `t.0` and `t.il0qhttz33gs`, unresolved comment list including `doco.kJ4K7BKtuXFsDvENuWTLNA`, companion doc metadata, `syncActiveUntil: "2027-01-03T23:59:59-08:00"`, and `lastCheckedAt` / `contentSha256`).
- [x] Running `npm run sync` against an unchanged upstream Doc (`headRevisionId: 221` and identical comments) reports `UNCHANGED`, updates `lastCheckedAt` (when `--update-timestamp` or default check mode is used), and exits `0` cleanly; supports `--json` and `--dry-run` flags for Chief-of-Staff automation.
- [x] When `headRevisionId`, `modifiedTime`, tab content hash, or comment state (`resolved`, replies, or new comment IDs) differs from `data/sync-state.json`, `npm run sync` exports fresh read-only tab snapshots to a gitignored/temp workspace, outputs a structured diff report (changed sections/lines per tab, added/resolved comments, affected `Place` / `TimelineItem` / `ActionAlert` / `BookingVault` candidates — never printing raw confirmation codes in public logs if `--redact` is active), and runs `npm run validate` + `npm run build` verification gates.
- [x] Includes staleness detection (`--check-cadence`) alerting the Chief of Staff on session wakeup between `2026-11-28` and `2027-01-03` whenever `lastCheckedAt` is older than the daily threshold (accounting for Antigravity VM pause behavior documented in `wiki/daily-sync-protocol.md`), and cleanly reports sync-window completion after `2027-01-03`.
- [x] Unit tests (`vitest`) cover the `readonly` command guardrail, unchanged baseline `221` detection, simulated revision bump + comment resolution (`doco.kJ4K7BKtuXFsDvENuWTLNA` resolved or replied) diff generation, staleness window calculation through `2027-01-03`, and end-to-end live `npm run sync --dry-run` execution against the Master Itinerary Google Doc (`MASTER_DOC_ID` in `.env`).
