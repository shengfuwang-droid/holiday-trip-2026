# 02: Editorial Mobile-First Bilingual Travel Companion Web App

**What to build:** Deliver the interactive Vite + TypeScript + Vanilla CSS mobile-first editorial travel companion UI enabling family travelers and seniors to browse `Leg` overviews and Day-by-Day `DayPlan` / `TimelineItem` schedules, filter by `TravelerGroup`, switch seamlessly between `EN` and `繁體中文` (`zh-TW`), launch 1-tap Google Maps navigation and read indoor `無菸路線` / stroller / canyon access notes on `Place` cards, explore curated `GuideEntry` recommendations with closure/hazard badges, review chronological `ActionAlert` items and open Google Doc comments, and unlock/lock the `BookingVault` with the family PIN.

**Blocked by:** `01: Verified Bilingual Dataset, 100% Google Maps Gate & Encrypted BookingVault`

**Status:** done

## Context Pointers

- Design, accessibility & `zh-TW` rules: `CODING_STANDARDS.md`, `GLOSSARY.md`
- Spec & venue context: `.scratch/holiday-app/spec.md`, `wiki/user-preferences.md`, `wiki/venue-findings-2026-11-28.md`

## Acceptance Criteria

- [x] Styled exclusively in modular Vanilla CSS (`tokens.css` + component stylesheets; zero Tailwind, zero purple-on-dark, zero glowing/colored border accents, zero gradient text fills, zero grid backgrounds, zero headline biscuit pills, max 2 nested card levels) with a warm sunlit editorial palette meeting WCAG AA contrast.
- [x] Mobile-first ergonomic layout (`360px–430px` portrait primary, clean centered tablet/desktop layout) with `≥ 16px` body text, `tabular-nums` timestamps, `≥ 48px × 48px` touch targets on all interactive controls, semantic HTML/ARIA states, focus-trapped `<dialog>` modals/drawers, and `prefers-reduced-motion` support.
- [x] Instant `EN` / `繁體中文` (`zh-TW`) toggle translates 100% of UI chrome, `Leg` headers, `DayPlan` summaries, `TimelineItem` details, `Place` access/smoke-free notes, `GuideEntry` cards, and `ActionAlert` items using authentic Taiwanese terminology (`飯店`、`訂位代號`、`訂房代號`、`電子機票`、`租車`、`接駁車`、`導航`、`無菸路線`).
- [x] `TravelerGroup` selector filters `DayPlan` and `TimelineItem` schedules across `All`, `Couples Dec 19–21`, `Dec 26 Zion Group` (surfacing the full car-free shuttle plan & `5:45 PM` Stop 9 last-bus warning), `Dec 26 Antelope Canyon Group` (surfacing the Apple Maps hazard banner + Plus Code `RM9R+XH Page, Arizona`), and per-household views (`Bay Area Couple`, `Tampa Nuclear Family`, `Likuan / Mom`), plus flights & hotels overview access.
- [x] Every `TimelineItem`, hotel, transit stop, and `GuideEntry` card renders 1-tap HTTPS Google Maps `導航` links, click-to-call `tel:` links where available, indoor `無菸路線` directions (Park MGM ↔ ARIA Express Tram ↔ Crystals / ARIA / Cosmopolitan / Bellagio), stroller/senior/pet suitability tags, and prominent badges on closed or holiday-restricted venues (`Jardin`, `Awakening`, `Castle Dome Café`, `Zion Visitor Center` Dec 25, `Larson` Wed, `Wit & Wisdom` Jan 1, `Sonoma TrainTown`).
- [x] Curated `GuideEntry` explorer supports filtering/searching across Las Vegas Kids & Group Activities, Strip & Valley Dining, Korean Cuisine (`Smoke-Free Soup House` vs. `Smokeless Tableside KBBQ`), Wynn Couples Dining & Bilt Credits, Zion & Area Sights, and Sonoma Wineries & NYE/New Year's Day Brunch Backups.
- [x] `ActionAlert` drawer surfaces all chronological cancellation/waiver cutoffs, the `Sun, Dec 27` `Blossom` vs. `Din Tai Fung` overlap, the 2nd vehicle & Park MGM/Sonoma pet/guest-count discrepancies, and unresolved comment `doco.kJ4K7BKtuXFsDvENuWTLNA` on `Zion Canyon Hot Springs`.
- [x] PIN `BookingVault` modal decrypts `BookingVaultEnvelope` in-memory via Web Crypto API on correct family PIN entry, reveals confirmation numbers, eTickets, hotel room rates/fees, partner-rate badge reminders, waiver link, and email links inline with 1-tap copy buttons, supports manual "Lock Vault" clearing decrypted state from memory, shows clear localized error feedback on invalid PIN, and ships **zero plaintext secrets in `dist/`** (`npm test && npm run validate && npm run build` green).
