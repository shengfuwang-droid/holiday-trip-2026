# Issue 09: Fast PWA Update Freshness (Network-First Navigation, `updateViaCache: 'none'`, Safe Auto-Reload)

Status: done
Blocked-by: 03-pwa-offline-and-gh-pages

## User Request (`2026-12-03`)

> *"sometimes I checked the web app it takes a while to see the update. how to make the update reflected sooner for anyone access the web app?"* → *"implement"*

## Root Causes Verified (`2026-12-03`)

1. `scripts/generate-sw.ts` serves `index.html` (`mode === 'navigate'`) cache-first even when online, so the first visit after a publish always renders the previous version while the new Service Worker installs in the background.
2. `src/pwa/offline-status.ts` registers `./sw.js` without `updateViaCache: 'none'`, does not trigger `registration.update()` when a phone tab resumes (`visibilitychange`), and never listens for `controllerchange` to reload once a new Service Worker activates.

## Acceptance Criteria

1. **Network-First Navigation with Fast Canyon Fallback (`scripts/generate-sw.ts`)**:
   - In the emitted `dist/sw.js` `fetch` handler:
     - Same-origin navigation requests (`event.request.mode === 'navigate'`) attempt a network fetch (`cache: 'no-cache'`) bounded by a fast timeout (`NAV_NETWORK_TIMEOUT_MS = 2000`, cleaning up timer/abort cleanly).
     - On an `ok` (`2xx`) network response, update the precache entry (`./index.html` and `./` as appropriate) with a clone and return the fresh network response.
     - On network error, non-OK status, or timeout (zero-signal Zion Canyon / Antelope Canyon X), immediately return the precached `./index.html` / `./` response.
     - Keep hashed/static precached assets (`assets/*`, `icons/*`, `manifest.webmanifest`) strictly cache-first (falling back to network) so offline loads stay instant.
     - Retain `install` (`cache: 'reload'` + `self.skipWaiting()`) and `activate` (stale `holiday-trip-pwa-*` cache cleanup + `self.clients.claim()`).

2. **Bypass HTTP Cache on `sw.js` & Check on Tab Resume (`src/pwa/offline-status.ts`)**:
   - Call `swContainer.register('./sw.js', { scope: './', updateViaCache: 'none' })`.
   - Call `registration.update?.()` safely (swallowing offline rejections) on registration and whenever `document.visibilityState === 'visible'` (guarded by a light throttle such as `>= 30s` and online state), with cleanup wired cleanly on `store.dispose()`.

3. **Safe Auto-Reload on `controllerchange` (`src/pwa/offline-status.ts`, `src/main.ts`)**:
   - Capture `hadController = Boolean(swContainer.controller)` prior to registration so a first-time visitor never gets an unnecessary reload on initial Service Worker install.
   - When `controllerchange` fires and `hadController === true`:
     - If `canAutoReload()` is `true` (default in `src/main.ts`: no `<dialog open>` currently displayed in the document), reload the page once (`onReload`, default `() => window.location.reload()`), guarded against reload loops.
     - If `canAutoReload()` is `false` (e.g., `BookingVault` PIN modal or `Alerts` drawer is open), defer the reload until the open dialog closes (`close` event when no `<dialog open>` remains) so the user is never interrupted mid-action.

4. **Tests & Verification (`tests/pwa-and-preview.test.ts`)**:
   - Verify generated `sw.js` contains `NAV_NETWORK_TIMEOUT_MS`, network-first `mode === 'navigate'` with `cache: 'no-cache'` and precache fallback, while keeping non-navigation assets cache-first.
   - Unit test `registerCanyonServiceWorker` for:
     - `{ scope: './', updateViaCache: 'none' }` registration option
     - `visibilitychange` update polling (throttled & offline-safe)
     - zero reload on first-time install (`hadController === false`)
     - single reload on `controllerchange` when `hadController === true` and `canAutoReload() === true`
     - deferred reload when `canAutoReload() === false` until dialog closes / safe trigger fires.
   - Pass `npm run check` (`0` secret leaks, zero standalone preview regressions).
