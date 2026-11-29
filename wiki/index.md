# Chief-of-Staff Wiki Index

Historical memory for the 2026–2027 Wang–Tseng–Chen Family Holiday Trip Companion (`holiday-trip-app`), initialized on `2026-11-28`, updated following full delivery onto `main`, and updated on `2026-11-29` following `BookingVault` passcode rotation, the `2026-11-29` daily Google Doc sync check, and zero-leak Google Doc ID / personal email hardening for GitHub Pages deployment. Every page records dated historical observations and decisions rather than timeless claims about code.

## User Preferences & Decisions

- [User Preferences & Product Decisions](./user-preferences.md) — Five foundational decisions confirmed by the trip owner on `2026-11-28` plus the `2026-11-29` custom family `BookingVault` passcode rotation and zero-leak public bundle hardening.

## Source Documents & Findings

- [Source Documents & Upstream Disambiguation](./source-documents.md) — `2026-11-28` catalog of the Master Itinerary Google Doc (`MASTER_DOC_ID` in `.env`, `headRevisionId: 221`), unshared Companion Smoke-Free Route Doc (`COMPANION_DOC_ID` in `.env`), superseded Drive drafts (tracked by SHA-256 digest), and read-only extraction artifacts.
- [Venue Verification & Itinerary Findings (2026-11-28)](./venue-findings-2026-11-28.md) — `2026-11-28` primary-source audit of all `115` venues across Las Vegas, Zion National Park, Page (AZ), and Sonoma, including permanent/seasonal closures, the Antelope Canyon X Apple Maps hazard, booking conflicts, and open comment `doco.kJ4K7BKtuXFsDvENuWTLNA`.

## Architecture, Security & Retrospectives

- [Architecture, Offline PWA & Encrypted BookingVault](./architecture-and-vault.md) — `2026-11-28`–`2026-11-29` architectural and cryptographic record: Vite + strict TypeScript + Vanilla CSS zero-network offline PWA, `PBKDF2` + `AES-256-GCM` `BookingVault` (`35` encrypted records including `vault-note-master-gdoc`), `VAULT_PIN=` and `MASTER_DOC_ID=`/`COMPANION_DOC_ID=` leak guards, SHA-256 Drive ID & Gmail address build scanners, 100% Google Maps link invariant, max 2-level card nesting, and clean zero-leak git history staging for GitHub Pages.
- [Engineering Retrospective & Two-Axis Review Resolution (2026-11-28)](./retro-2026-11-28.md) — `2026-11-28` retrospective covering parallel vertical-slice execution, Retro #1 pre-commit/runtime-guardrail hardening, and every Standards + Spec fix landed prior to merging onto `main`.

## Daily Sync & Operations

- [Daily Google Doc Sync Protocol (Through 2027-01-03)](./daily-sync-protocol.md) — `2026-11-28`–`2026-11-29` protocol for read-only revision/comment polling, pinned `rev 221` SHA-256 digests, `.sync-cache/` digest-backed diffing, Pacific calendar-day rollover + `18h` wakeup cadence, and Antigravity VM pause/resume constraints.
- [Upstream Sync Execution Log](./sync-log.md) — Chronological log of dated read-only sync runs against the Master Itinerary Google Doc (`MASTER_DOC_ID` in `.env`) from `2026-11-28` through `2026-11-29`, plus `2026-11-29` GitHub Pages zero-leak deployment staging.
