# Source Documents & Upstream Disambiguation

Related pages: [Wiki Index](./index.md) • [User Preferences](./user-preferences.md) • [Venue Findings (2026-11-28)](./venue-findings-2026-11-28.md) • [Daily Sync Protocol](./daily-sync-protocol.md)

## Active Master Google Doc (Audited 2026-11-28)

On `2026-11-28`, read-only reconnaissance by subagent `55d1447ebadb229ef20da4d4edab1f22` (report at `/home/antigravity/.gemini/jetski/brain/v1/default/jetski_remote_agents_3p_devbox/64e199a2-7d7d-43dd-8159-979bf4daea80/scratch/recon_report.md`) and lossless structured extraction in `/home/antigravity/.gemini/jetski/brain/v1/default/jetski_remote_agents_3p_devbox/64e199a2-7d7d-43dd-8159-979bf4daea80/scratch/itinerary_structured.json` established the single authoritative upstream itinerary document:

- **Document Identifier:** `MASTER_DOC_ID` in gitignored `.env` (`SyncState` digest `sha256:3455733282c960b5d298a894947bbd5e3b4d63e804abf49ed7181a2181681dd2`; direct URL stored inside encrypted `BookingVault` record `vault-note-master-gdoc`)
- **Drive Title (`2026-11-28`):** `Holiday Itinerary: Las Vegas & Zion National Park`
- **Baseline Revision (`2026-11-28`):** `headRevisionId: 221`, `modifiedTime: 2026-11-28T20:07:46.577Z` (`headContentRevisionModifiedTime: 2026-11-28T19:53:49.390Z`, `createdTime: 2026-09-12T18:39:43.216Z`).
- **Two-Tab Structure (`2026-11-28`):**
  1. **Tab 1 (`t.0`):** `Itinerary: Las Vegas, Zion & Sonoma` — flights (6 segments), hotels (4 stays across 13 room rows), Avis rental car, chronological meal plan (12 rows), confirmed shows/tours + Dec 26 car-free Zion shuttle plan, 15-row daily summary table (`2026-12-19` through `2027-01-02` + `2027-02-22`), and 5 open action checklist bullets.
  2. **Tab 2 (`t.il0qhttz33gs`):** `Dining & Activity Guides` — Las Vegas kids/group activities, Zion area sights, Las Vegas Strip/Valley & Korean dining deep-dive, Wynn couples dining/Bilt credit/show guide, and Sonoma family wineries & NYE/New Year's Day dining backups.
- **Google Maps Coverage Gap in Upstream Doc (`2026-11-28`):** On `2026-11-28`, subagent `55d1447ebadb229ef20da4d4edab1f22` counted only `27` Google Maps links across both tabs (`7` in `t.0`, `20` in `t.il0qhttz33gs`), with `0/4` hotels, `0` transit hubs, `0/2` ticketed show/tour venues, and `44/64` Tab 2 venues lacking Maps links. Per [User Preferences](./user-preferences.md), `holiday-trip-app@d2efb2a` (`2026-11-28`) supplied all `115` verified Maps links in-app while keeping the Master Itinerary Google Doc (`MASTER_DOC_ID` in `.env`) read-only.
- **Revision `225` Update (`2026-11-30`, `2026-12-01T03:54:01.012Z` UTC / `2026-11-30 19:54:01 PT`):** Read-only sync polling ([Sync Log](./sync-log.md)) observed `headRevisionId: 225` (`headContentRevisionModifiedTime: 2026-12-01T03:54:00.915Z`), modifying Tab 1 (`t.0`) Stay 2 (`The Reserve at Park MGM`), Stay 3 (`Red Cliffs Lodge Zion`), Stay 4 (`The Lodge at Sonoma Resort`), and the Open Pre-Trip Action Checklist (removing pet fees on Park MGM Dec 21–23 Rooms 2 & 3, clearing prior `2A+2K` flags on Park MGM Room 5 & Sonoma Room 3, and flagging remaining `2026-07-16` Marriott pet fees on Park MGM Room 1 and Red Cliffs Room 1), while Tab 2 (`t.il0qhttz33gs`), open comment `doco.kJ4K7BKtuXFsDvENuWTLNA`, and Companion Doc `rev 1` (`shared: false`) remained unchanged.
- **Revision `226` Update (`2026-12-01`, `2026-12-01T17:09:54.944Z` UTC / `2026-12-01 09:09:54 PT`):** Read-only sync polling ([Sync Log](./sync-log.md)) observed `headRevisionId: 226` (`headContentRevisionModifiedTime: 2026-12-01T17:09:54.824Z`), modifying `2` lines in Tab 1 (`t.0`): Park MGM Dec 21–23 Room 1 now reads `Pet fee removed (Nov 30)` (superseding the `rev 225` remaining-fee flag), and Open Pre-Trip Action Checklist item 1 now lists only the Red Cliffs Lodge Zion Room 1 pet fee (`By Sun, Dec 20 (11:59 PM) — Remaining Pet Fee`), while Tab 2 (`t.il0qhttz33gs`), open comment `doco.kJ4K7BKtuXFsDvENuWTLNA`, and Companion Doc `rev 1` (`shared: false`) remained unchanged.
- **Revision `239` Update (`2026-12-01`, `2026-12-01T22:24:33.577Z` UTC / `2026-12-01 14:24:33 PT`):** Read-only sync polling ([Sync Log](./sync-log.md)) observed `headRevisionId: 239` (`headContentRevisionModifiedTime: 2026-12-01T22:24:33.517Z`), updating Tab 1 (`t.0`), Tab 2 (`t.il0qhttz33gs`), and comments: Red Cliffs Lodge Zion Room 1 now reads `Pet fee removed (Dec 1)` (removing the final pet-fee checklist bullet), open comment `doco.kJ4K7BKtuXFsDvENuWTLNA` on `Zion Canyon Hot Springs` was resolved (`0` open comments remaining), and Tab 2 (`t.il0qhttz33gs`) was renamed `Appendix: Dining & Activity Guides` with `12` cross-listed booked dining/activity items plus a new Section `2.1` (`Zion & Springdale Confirmed Dining & Meal Plan (Dec 23–26)`), while Companion Doc `rev 1` (`shared: false`) remained unchanged.

## Companion Documents & Access Gaps (Audited 2026-11-28)

- **Park MGM → ARIA Smoke-Free Route Guide (`COMPANION_DOC_ID` in `.env`, digest `sha256:15e15c8b6fdc7598161b419abfe3dcabcdfa077636a3bc2ef2cc5adfa0b8ad87`):** Created `2026-06-11T01:23:34.751Z` (`headRevisionId: 1`, Traditional Chinese title `拉斯維加斯 Park MGM 至 Aria 鼎泰豐無煙路線指南`), linked twice in Tab 1 Section 4 (`Din Tai Fung` and `Blossom`). On `2026-11-28`, subagent `55d1447ebadb229ef20da4d4edab1f22` found `shared: false` (owner-only), meaning family commenters hit a permission wall on that link; `holiday-trip-app@d2efb2a` (`2026-11-28`) embedded the indoor `無菸路線` directions directly on the `Park MGM`, `ARIA Express Tram`, `Din Tai Fung`, `Blossom`, and `Momofuku` `Place` cards so family members never depended on Drive file permissions.
- **Google Keep Flight Note:** Referenced in Tab 1 Section 1 (`Po-Lin and Mom flights to Vegas`); treated as a private link scoped inside the encrypted `BookingVault` per [Architecture & BookingVault](./architecture-and-vault.md).

## Superseded Drive Files (Do Not Sync)

On `2026-11-28`, subagent `55d1447ebadb229ef20da4d4edab1f22` identified five older Google Docs in Drive that were superseded prior to `headRevisionId: 221` and excluded from `holiday-trip-app` sync (tracked here by SHA-256 digest in `RESTRICTED_DOC_ID_SHA256_SET` rather than raw Drive IDs):

- `sha256:b32716202b34...` (`2026-07-21` single-tab pre-Wynn / pre-Sonoma version)
- `sha256:c5e397556b9e...` (`2026-07-17` V3 draft)
- `sha256:559bcbd42f81...` (`2026-07-17` V2 draft)
- `sha256:8525aae46d62...` (`2026-10-07` Antelope Canyon research note, superseded by confirmed `Antelope Canyon X` tour)
- `sha256:c4485161cd41...` (`2025-12-10` prior-year itinerary)

## Verified Research Artifacts Cited by Ticket 01

- `/home/antigravity/.gemini/jetski/brain/v1/default/jetski_remote_agents_3p_devbox/64e199a2-7d7d-43dd-8159-979bf4daea80/scratch/recon_report.md` (`2026-11-28`, subagent `55d1447ebadb229ef20da4d4edab1f22`)
- `/home/antigravity/.gemini/jetski/brain/v1/default/jetski_remote_agents_3p_devbox/64e199a2-7d7d-43dd-8159-979bf4daea80/scratch/itinerary_structured.json` (`2026-11-28` lossless AST extraction of the Master Itinerary Google Doc at revision `221`)
- `/home/antigravity/.gemini/jetski/brain/v1/default/jetski_remote_agents_3p_devbox/64e199a2-7d7d-43dd-8159-979bf4daea80/scratch/places_vegas.json` (`2026-11-28`, `60` verified Las Vegas & Wynn places)
- `/home/antigravity/.gemini/jetski/brain/v1/default/jetski_remote_agents_3p_devbox/64e199a2-7d7d-43dd-8159-979bf4daea80/scratch/places_zion_sonoma.json` (`2026-11-28`, subagent `a0bf4fe56d3bd9867c9cb2ed77d6375d`, `55` verified airports, Page AZ, Zion, and Sonoma places; `115` total places across both JSON files with `0` ID collisions)
