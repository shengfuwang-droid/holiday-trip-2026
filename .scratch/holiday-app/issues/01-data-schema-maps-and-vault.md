# 01: Verified Bilingual Dataset, 100% Google Maps Gate & Encrypted BookingVault

**What to build:** Scaffold the TypeScript + Vite + Vitest project foundation, compile the unified verified bilingual (`en` / `zh-TW`) public trip dataset (`115` `Place` records across Las Vegas, Wynn, Airports, Page AZ, Zion, and Sonoma plus `Leg`, `DayPlan`, `TimelineItem`, `TravelerGroup`, `GuideEntry`, `ActionAlert`, and `SyncState` baseline), implement real `PBKDF2-HMAC-SHA256` + `AES-256-GCM` `BookingVault` encryption/decryption from gitignored local secret inputs, and enforce `npm run validate` + `vitest` suites proving 100% Google Maps coverage and zero plaintext secrets outside gitignored local inputs.

**Blocked by:** None (can start immediately)

**Status:** done

## Context Pointers

- Standards & vocabulary: `CODING_STANDARDS.md`, `GLOSSARY.md`, `docs/adr/0001-client-side-aes-gcm-booking-vault.md`, `docs/adr/0002-read-only-gdoc-sync-and-app-owned-maps-links.md`
- Spec & findings: `.scratch/holiday-app/spec.md`, `wiki/venue-findings-2026-11-28.md`, `wiki/architecture-and-vault.md`
- Verified scratch inputs (read-only inputs; extract sensitive codes/rates/private URLs into gitignored `data/vault.secrets.local.json`, keep public dataset clean):
  - `/home/antigravity/.gemini/jetski/brain/v1/default/jetski_remote_agents_3p_devbox/64e199a2-7d7d-43dd-8159-979bf4daea80/scratch/itinerary_structured.json`
  - `/home/antigravity/.gemini/jetski/brain/v1/default/jetski_remote_agents_3p_devbox/64e199a2-7d7d-43dd-8159-979bf4daea80/scratch/places_vegas.json` (`60` places)
  - `/home/antigravity/.gemini/jetski/brain/v1/default/jetski_remote_agents_3p_devbox/64e199a2-7d7d-43dd-8159-979bf4daea80/scratch/places_zion_sonoma.json` (`55` places)

## Acceptance Criteria

- [x] Project toolchain initialized (`package.json`, strict `tsconfig.json` with `noUncheckedIndexedAccess: true`, `vitest`, `tsx` CLI runner, `.env.example` documenting `VAULT_PIN` without real secrets).
- [x] Unified `Place` dataset contains all `115` verified venues (`0` ID collisions), each with natural `en` and Taiwan Mandarin (`zh-TW`) names/notes, indoor `無菸路線` / stroller / senior / pet access guidance, operational status badges, and verified HTTPS Google Maps URLs (`0` missing links, `0` Apple Maps links).
- [x] All `2026-11-28` venue findings are accurately modeled in `en` and `zh-TW`: `Jardin` & `Awakening` permanent closures, `Castle Dome Café` winter closure (`Red Rock Grill` sole winter Zion NP restaurant), `Antelope Canyon X` Apple Maps hazard warning + Plus Code `RM9R+XH Page, Arizona` (`36.819938, -111.308563`), `Lower Emerald Pool` Stop 5 bridge reopening, `Zion Visitor Center` Christmas Day closure, `Larson Family Winery` Wednesday closure, `Wit & Wisdom` New Year's Day closure, and `Charles M. Schulz Museum` NYE balloon drops (`12:00 PM` & `3:00 PM`).
- [x] Complete itinerary dataset models all `7` `Leg` phases, all `DayPlan` dates (`2026-12-19` – `2027-01-02` plus `2027-02-22` `JX 011` return), `TimelineItem` entries, `TravelerGroup` slices (`All`, `Couples Dec 19–21`, `Dec 26 Zion Group`, `Dec 26 Antelope Canyon Group`, plus per-household slices), `GuideEntry` collections across Tab 2 sections, `ActionAlert` items (all chronological cutoffs, Sun Dec 27 `Blossom` vs. `Din Tai Fung` conflict, 2nd vehicle shortfall, Park MGM/Sonoma pet & guest mismatches, and unresolved comment `doco.kJ4K7BKtuXFsDvENuWTLNA`), and initial `SyncState` (`headRevisionId: "221"`, `modifiedTime: "2026-11-28T20:07:46.577Z"`).
- [x] Sensitive booking data (all confirmation numbers, 13-digit eTickets, hotel room rates/totals/pet fees, partner-rate badge notes, private webmail links, private cloud-note link, and FareHarbor digital waiver URL) is extracted exclusively to gitignored `data/vault.secrets.local.json` and encrypted via `npm run build:vault` using WebCrypto `PBKDF2-HMAC-SHA256` (`≥ 210,000` iterations, random 16-byte salt) + `AES-256-GCM` (random 12-byte IV, 128-bit auth tag) into a committed static `BookingVaultEnvelope` JSON file.
- [x] Client-compatible `unlockVault(envelope, pin)` module decrypts the `BookingVaultEnvelope` via standard Web Crypto API (`crypto.subtle`) and throws a typed authentication error on wrong PIN or tampered ciphertext/IV/salt.
- [x] `npm run validate` and `npm test` pass (`0` TypeScript errors), enforcing 100% Google Maps URL validity, referential integrity across all `placeId` and `vaultItemId` links, `zh-TW` terminology compliance, and **zero plaintext confirmation codes, eTickets, rates, or private email/Keep/waiver URLs** in any git-tracked file or build output.
