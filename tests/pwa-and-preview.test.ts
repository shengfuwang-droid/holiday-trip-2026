// @vitest-environment happy-dom
import { describe, expect, it } from 'vitest';
import { encryptedVaultEnvelope, syncStateBaseline } from '../src/data/index.ts';
import {
  parseBookingVaultEnvelope,
  parseBookingVaultPayload,
  parseSyncState,
  validateStaticTextContent,
} from '../src/validation/index.ts';

describe('Slice 1: Runtime JSON Type Guards & Static PWA Text Validation Seam', () => {
  it('validates SyncState, BookingVaultEnvelope, and BookingVaultPayload at runtime and rejects malformed inputs', () => {
    expect(parseSyncState(syncStateBaseline, 'test-sync').docId).toBe(
      'sha256:3455733282c960b5d298a894947bbd5e3b4d63e804abf49ed7181a2181681dd2',
    );
    expect(() => parseSyncState({ schemaVersion: 2 }, 'bad-sync')).toThrow(/SyncState/);

    expect(parseBookingVaultEnvelope(encryptedVaultEnvelope, 'test-envelope').version).toBe(1);
    expect(() =>
      parseBookingVaultEnvelope({ version: 1, kdf: {}, cipher: {} }, 'bad-envelope'),
    ).toThrow(/BookingVaultEnvelope/);

    const validPayload = parseBookingVaultPayload(
      {
        schemaVersion: 1,
        generatedAt: '2026-11-28T20:07:46.577Z',
        records: {
          'vault-sample': {
            id: 'vault-sample',
            category: 'hotel',
            title: { en: 'Sample Hotel', 'zh-TW': '範例飯店' },
            dateLabel: '2026-12-19',
            confirmationCodes: ['SAMPLE-1'],
          },
        },
      },
      'test-payload',
    );
    expect(Object.keys(validPayload.records)).toEqual(['vault-sample']);
    expect(() => parseBookingVaultPayload({ schemaVersion: 1, records: null }, 'bad')).toThrow(
      /BookingVaultPayload/,
    );
  });

  it('checks static PWA files (HTML & manifest) for Simplified Hanzi, banned zh-TW terms, translated proper names, and Apple Maps links', () => {
    const cleanManifest = JSON.stringify({
      name: 'Holiday Trip: Vegas · Zion · Sonoma · 年末家庭旅遊隨身指南',
      description: '支援 Zion Canyon 與 Page 可離線使用的一鍵導航與飯店行程指南',
    });
    expect(validateStaticTextContent(cleanManifest, 'manifest.webmanifest')).toEqual([]);

    const dirtyProperNames = '<p>陳麗冠入住永利飯店並前往鼎泰豐與錫安峽谷</p>';
    const properNameErrors = validateStaticTextContent(dirtyProperNames, 'proper-names.html');
    expect(properNameErrors.some((e) => e.includes('陳麗冠'))).toBe(true);
    expect(properNameErrors.some((e) => e.includes('永利'))).toBe(true);
    expect(properNameErrors.some((e) => e.includes('鼎泰豐'))).toBe(true);
    expect(properNameErrors.some((e) => e.includes('錫安'))).toBe(true);

    const dirtySimplifiedAndMainland = '<title>拉斯维加斯賓館路線規劃</title>';
    const simplifiedErrors = validateStaticTextContent(dirtySimplifiedAndMainland, 'dirty.html');
    expect(simplifiedErrors.length).toBeGreaterThanOrEqual(3);
    expect(simplifiedErrors.some((e) => e.includes('Simplified Chinese'))).toBe(true);
    expect(simplifiedErrors.some((e) => e.includes('賓館'))).toBe(true);
    expect(simplifiedErrors.some((e) => e.includes('路線規劃'))).toBe(true);

    const dirtyAppleMaps = '<a href="https://maps.apple.com/?q=Zion">Map</a>';
    const appleErrors = validateStaticTextContent(dirtyAppleMaps, 'apple.html');
    expect(appleErrors.some((e) => e.includes('Apple Maps'))).toBe(true);

    const dirtyGoogleFonts = '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter" />';
    const fontErrors = validateStaticTextContent(dirtyGoogleFonts, 'fonts.html');
    expect(fontErrors.some((e) => e.includes('Google Fonts'))).toBe(true);
  });
});

import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const REPO_ROOT = resolve(import.meta.dirname, '..');

function readPngDimensions(filePath: string): { readonly width: number; readonly height: number } {
  const buf = readFileSync(filePath);
  // PNG 8-byte signature: 89 50 4E 47 0D 0A 1A 0A
  expect(buf.subarray(0, 8).toString('hex')).toBe('89504e470d0a1a0a');
  // IHDR chunk width (offset 16..20) and height (offset 20..24) big-endian
  return {
    width: buf.readUInt32BE(16),
    height: buf.readUInt32BE(20),
  };
}

describe('Slice 2: Installable Web App Manifest, Crisp Icons & Subpath-Safe index.html Seam', () => {
  it('configures public/manifest.webmanifest with warm editorial colors, bilingual title, crisp SVG/PNG icons, and strictly relative ./ paths', () => {
    const manifestPath = resolve(REPO_ROOT, 'public/manifest.webmanifest');
    expect(existsSync(manifestPath)).toBe(true);

    const rawManifest = readFileSync(manifestPath, 'utf8');
    expect(validateStaticTextContent(rawManifest, 'public/manifest.webmanifest')).toEqual([]);

    const manifest = JSON.parse(rawManifest) as Record<string, unknown>;
    expect(manifest['name']).toBe('Wang Family Trip 2026');
    expect(manifest['short_name']).toBe('Wang Trip 2026');
    expect(manifest['display']).toBe('standalone');
    expect(String(manifest['theme_color']).toUpperCase()).toBe('#FAF7F2');
    expect(String(manifest['background_color']).toUpperCase()).toBe('#FAF7F2');

    // Strictly relative paths for root / AND GitHub Pages /<repo>/ compatibility
    expect(manifest['id']).toBe('./');
    expect(manifest['start_url']).toBe('./');
    expect(manifest['scope']).toBe('./');

    const icons = manifest['icons'];
    expect(Array.isArray(icons)).toBe(true);
    const iconList = Array.isArray(icons) ? (icons as Record<string, unknown>[]) : [];
    expect(iconList.length).toBeGreaterThanOrEqual(4);

    for (const icon of iconList) {
      const src = String(icon['src']);
      expect(src.startsWith('./')).toBe(true);
      expect(src.startsWith('/')).toBe(false);
      const diskPath = resolve(REPO_ROOT, 'public', src.slice(2));
      expect(existsSync(diskPath)).toBe(true);

      if (src.endsWith('.png')) {
        const dims = readPngDimensions(diskPath);
        const expectedSize = Number(String(icon['sizes']).split('x')[0]);
        expect(dims).toEqual({ width: expectedSize, height: expectedSize });
      }
    }

    const svgIcon = readFileSync(resolve(REPO_ROOT, 'public/icons/icon.svg'), 'utf8');
    expect(svgIcon).toContain('aria-label="Wang Family Trip 2026"');

    const appleTouchPath = resolve(REPO_ROOT, 'public/icons/apple-touch-icon.png');
    expect(existsSync(appleTouchPath)).toBe(true);
    expect(readPngDimensions(appleTouchPath)).toEqual({ width: 180, height: 180 });
  });

  it('wires index.html with strictly relative ./ manifest, icons, and script paths for subpath safety', () => {
    const indexPath = resolve(REPO_ROOT, 'index.html');
    const html = readFileSync(indexPath, 'utf8');
    expect(validateStaticTextContent(html, 'index.html')).toEqual([]);

    expect(html).toContain('<title>Wang Family Trip 2026</title>');
    expect(html).toContain('name="apple-mobile-web-app-title" content="Wang Family Trip 2026"');
    expect(html).toContain('href="./manifest.webmanifest"');
    expect(html).toContain('href="./icons/icon.svg"');
    expect(html).toContain('href="./icons/apple-touch-icon.png"');
    expect(html).toContain('src="./src/main.ts"');

    // Zero root-anchored local href="/..." or src="/..." and zero external https://fonts. network links
    const localRootRef = /(?:href|src)=["']\/(?!\/)/;
    expect(localRootRef.test(html)).toBe(false);
    expect(html).not.toContain('https://fonts.');
    expect(/<(?:link|script|img)\b[^>]*(?:href|src)=["']https?:\/\//i.test(html)).toBe(false);
  });
});

import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { generateServiceWorkerForDist } from '../scripts/generate-sw.ts';
import { places, tripDataset } from '../src/data/index.ts';
import {
  createPwaStatusStore,
  registerCanyonServiceWorker,
  shouldRegisterServiceWorker,
} from '../src/pwa/index.ts';
import { mountHolidayTripApp } from '../src/ui/index.ts';
import { encryptVault } from '../src/vault/index.ts';

describe('Slice 3: Zero-Signal Canyon Service Worker & Localized Offline UI Seam', () => {
  it('generates deterministic dist/sw.js precaching ./, index.html, manifest.webmanifest, icons, and all hashed assets/* chunks', () => {
    const tempDist = mkdtempSync(join(tmpdir(), 'holiday-sw-dist-'));
    try {
      mkdirSync(join(tempDist, 'assets'), { recursive: true });
      mkdirSync(join(tempDist, 'icons'), { recursive: true });
      writeFileSync(join(tempDist, 'index.html'), '<!doctype html><div id="app"></div>', 'utf8');
      writeFileSync(join(tempDist, 'manifest.webmanifest'), '{"name":"Holiday Trip"}', 'utf8');
      writeFileSync(join(tempDist, 'icons/icon.svg'), '<svg></svg>', 'utf8');
      writeFileSync(join(tempDist, 'icons/icon-192.png'), 'png192', 'utf8');
      writeFileSync(join(tempDist, 'assets/index-AbC123.js'), 'console.log("app");', 'utf8');
      writeFileSync(join(tempDist, 'assets/index-XyZ789.css'), 'body{margin:0}', 'utf8');

      const first = generateServiceWorkerForDist(tempDist);
      const second = generateServiceWorkerForDist(tempDist);

      // Deterministic cache version hash when assets are unchanged
      expect(first.cacheVersion).toBe(second.cacheVersion);
      expect(first.cacheVersion).toMatch(/^[a-f0-9]{12}$/);
      expect(first.precacheUrls).toContain('./');
      expect(first.precacheUrls).toContain('./index.html');
      expect(first.precacheUrls).toContain('./manifest.webmanifest');
      expect(first.precacheUrls).toContain('./icons/icon.svg');
      expect(first.precacheUrls).toContain('./icons/icon-192.png');
      expect(first.precacheUrls).toContain('./assets/index-AbC123.js');
      expect(first.precacheUrls).toContain('./assets/index-XyZ789.css');
      expect(first.precacheUrls).not.toContain('./sw.js');

      for (const url of first.precacheUrls) {
        expect(url.startsWith('./')).toBe(true);
      }

      const swSource = readFileSync(first.swPath, 'utf8');
      expect(swSource).toContain(first.cacheName);
      expect(swSource).toContain('./assets/index-AbC123.js');
      expect(swSource).toContain('./assets/index-XyZ789.css');
      expect(swSource).toContain("event.request.method !== 'GET'");

      // Changing asset content changes deterministic cacheVersion
      writeFileSync(join(tempDist, 'assets/index-AbC123.js'), 'console.log("updated");', 'utf8');
      const third = generateServiceWorkerForDist(tempDist);
      expect(third.cacheVersion).not.toBe(first.cacheVersion);
    } finally {
      rmSync(tempDist, { recursive: true, force: true });
    }
  });

  it('skips SW registration safely on file://, blob:, null-origin iframes, and standalone preview, while registering ./sw.js on https://', async () => {
    expect(
      shouldRegisterServiceWorker({
        protocol: 'file:',
        origin: 'file://',
        hasServiceWorker: true,
        standalonePreview: false,
      }),
    ).toBe(false);
    expect(
      shouldRegisterServiceWorker({
        protocol: 'blob:',
        origin: 'https://example.com',
        hasServiceWorker: true,
        standalonePreview: false,
      }),
    ).toBe(false);
    expect(
      shouldRegisterServiceWorker({
        protocol: 'https:',
        origin: 'null',
        hasServiceWorker: true,
        standalonePreview: false,
      }),
    ).toBe(false);
    expect(
      shouldRegisterServiceWorker({
        protocol: 'https:',
        origin: 'https://user.github.io',
        hasServiceWorker: true,
        standalonePreview: true,
      }),
    ).toBe(false);
    expect(
      shouldRegisterServiceWorker({
        protocol: 'https:',
        origin: 'https://user.github.io',
        hasServiceWorker: true,
        standalonePreview: false,
      }),
    ).toBe(true);

    const store = createPwaStatusStore({ initialOnline: true, initialCachedReady: false });
    let registeredArgs: { scriptUrl: string; scope?: string } | null = null;

    const didSkipFile = await registerCanyonServiceWorker(store, {
      protocol: 'file:',
      origin: 'file://',
      standalonePreview: false,
      serviceWorkerContainer: {
        register: async (scriptUrl: string, opts?: { scope?: string }) => {
          registeredArgs = { scriptUrl, scope: opts?.scope };
          return { active: {} };
        },
      },
    });
    expect(didSkipFile).toBe(false);
    expect(registeredArgs).toBeNull();

    const didRegisterHttps = await registerCanyonServiceWorker(store, {
      protocol: 'https:',
      origin: 'https://user.github.io',
      standalonePreview: false,
      serviceWorkerContainer: {
        register: async (scriptUrl: string, opts?: { scope?: string }) => {
          registeredArgs = { scriptUrl, scope: opts?.scope };
          return { active: { state: 'activated' } };
        },
      },
    });
    expect(didRegisterHttps).toBe(true);
    expect(registeredArgs).toEqual({ scriptUrl: './sw.js', scope: './' });
    expect(store.getState()).toBe('offline-ready');
    store.dispose();
  });

  it('surfaces localized Offline Ready / 可離線使用 and Offline Mode / 離線模式 indicators while keeping unlocked BookingVault secrets strictly out of storage', async () => {
    localStorage.clear();
    sessionStorage.clear();
    document.documentElement.lang = 'en';
    document.body.innerHTML = '<div id="app"></div>';
    const root = document.getElementById('app');
    if (!root) {
      throw new Error('Missing #app');
    }

    const store = createPwaStatusStore({ initialOnline: true, initialCachedReady: true });
    try {
      const testEnvelope = await encryptVault(
        {
          schemaVersion: 1,
          generatedAt: '2026-11-28T20:07:46.577Z',
          records: {
            'vault-flight-as718': {
              id: 'vault-flight-as718',
              category: 'flight',
              title: { en: 'AS 718', 'zh-TW': 'AS 718 航班' },
              dateLabel: '2026-12-19',
              confirmationCodes: ['CANYON-SECRET-42'],
            },
          },
        },
        '2468',
      );

      const app = mountHolidayTripApp(root, {
        dataset: tripDataset,
        places,
        vaultEnvelope: testEnvelope,
        pwaStatusStore: store,
      });

      // EN: Offline Ready
      expect(app.getPwaState()).toBe('offline-ready');
      expect(root.querySelector('#header-pwa-badge')?.textContent).toContain('Offline Ready');
      expect(root.querySelector('#pwa-offline-status')?.textContent).toContain('Offline Ready');

      // Switch to zh-TW -> 可離線使用
      root.querySelector<HTMLButtonElement>('#btn-lang-toggle')?.click();
      expect(root.querySelector('#header-pwa-badge')?.textContent).toContain('可離線使用');
      expect(root.querySelector('#pwa-offline-status')?.textContent).toContain('可離線使用');

      // Simulate entering zero-signal Zion Canyon (offline mode)
      store.syncNavigatorOnlineState(false);
      expect(app.getPwaState()).toBe('offline-mode');
      expect(root.querySelector('#header-pwa-badge')?.textContent).toContain('離線模式');
      expect(root.querySelector('#pwa-offline-status')?.textContent).toContain('離線模式');

      // Switch back to EN while offline -> Offline Mode
      root.querySelector<HTMLButtonElement>('#btn-lang-toggle')?.click();
      expect(root.querySelector('#header-pwa-badge')?.textContent).toContain('Offline Mode');
      expect(root.querySelector('#pwa-offline-status')?.textContent).toContain('Offline Mode');

      // Unlock vault while completely offline in Zion Canyon -> zero secrets in localStorage/sessionStorage
      root.querySelector<HTMLButtonElement>('#btn-vault-status')?.click();
      const pinInput = root.querySelector<HTMLInputElement>('#vault-pin-input');
      const pinForm = root.querySelector<HTMLFormElement>('#vault-pin-form');
      if (pinInput) {
        pinInput.value = '2468';
      }
      pinForm?.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));

      const deadline = Date.now() + 4000;
      while (!app.isVaultUnlocked() && Date.now() < deadline) {
        await new Promise((r) => setTimeout(r, 20));
      }
      expect(app.isVaultUnlocked()).toBe(true);
      expect(root.textContent).toContain('CANYON-SECRET-42');
      expect(JSON.stringify(localStorage)).not.toContain('CANYON-SECRET-42');
      expect(JSON.stringify(sessionStorage)).not.toContain('CANYON-SECRET-42');
    } finally {
      store.dispose();
    }
  });
});

import { execFileSync } from 'node:child_process';
import { readdirSync } from 'node:fs';
import {
  NOSCRIPT_INTERACTIVE_BANNER_TEXT,
  buildStandalonePreview,
} from '../scripts/build-preview.ts';
import { mountEditorialApp } from '../src/ui/index.ts';
import {
  type SecretsManifest,
  extractSecretsManifestFromVault,
  scanForSecretLeaks,
} from '../src/validation/index.ts';

describe('Slice 4: Standalone Single-File HTML Preview Export & End-to-End Build Audit Seam', () => {
  it('inlines CSS, JS, and icons without corrupting $ replacement tokens or </script> literals, and aborts on secret leaks', () => {
    const tempDir = mkdtempSync(join(tmpdir(), 'holiday-preview-unit-'));
    try {
      const distDir = join(tempDir, 'dist');
      const outHtml = join(tempDir, 'dist-single/preview.html');
      mkdirSync(join(distDir, 'assets'), { recursive: true });
      mkdirSync(join(distDir, 'icons'), { recursive: true });

      writeFileSync(join(distDir, 'icons/icon.svg'), '<svg viewBox="0 0 10 10"></svg>', 'utf8');
      writeFileSync(join(distDir, 'assets/app-123.css'), 'body { background: #FAF7F2; }', 'utf8');
      writeFileSync(
        join(distDir, 'assets/app-123.js'),
        'const tricky = "$& $$ </script>"; console.log(tricky);',
        'utf8',
      );
      writeFileSync(
        join(distDir, 'index.html'),
        [
          '<!doctype html><html><head>',
          '<link rel="manifest" href="./manifest.webmanifest" />',
          '<link rel="icon" type="image/svg+xml" href="./icons/icon.svg" />',
          '<link rel="stylesheet" crossorigin href="./assets/app-123.css" />',
          '<script type="module" crossorigin src="./assets/app-123.js"></script>',
          '</head><body><div id="app"></div></body></html>',
        ].join('\n'),
        'utf8',
      );

      const cleanSummary = buildStandalonePreview({
        distDir,
        outputHtmlPath: outHtml,
      });
      expect(cleanSummary.inlinedCssCount).toBe(1);
      expect(cleanSummary.inlinedJsCount).toBe(1);
      expect(existsSync(outHtml)).toBe(true);

      const html = readFileSync(outHtml, 'utf8');
      expect(html).toContain('window.__HOLIDAY_STANDALONE_PREVIEW__ = true;');
      expect(html).toContain('background: #FAF7F2');
      // Verify $& and $$ were NOT mangled by String.prototype.replace and </script> was safely escaped
      expect(html).toContain('"$& $$ <\\/script>"');
      expect(html).not.toContain('./assets/');
      expect(html).not.toContain('./manifest.webmanifest');
      expect(html).toContain('data:image/svg+xml;base64,');
      expect(html).toContain(NOSCRIPT_INTERACTIVE_BANNER_TEXT);
      expect(html).toContain('class="app-shell"');

      // Now inject a synthetic secret leak and prove buildStandalonePreview aborts and deletes output
      const canaryRate = ['$', '499', '.99'].join('');
      writeFileSync(
        join(distDir, 'assets/app-123.js'),
        `console.log("leaked rate ${canaryRate}");`,
        'utf8',
      );
      expect(() =>
        buildStandalonePreview({
          distDir,
          outputHtmlPath: outHtml,
        }),
      ).toThrow(/SECRET LEAK/i);
      expect(existsSync(outHtml)).toBe(false);
    } finally {
      rmSync(tempDir, { recursive: true, force: true });
    }
  });

  it('builds real dist/ + dist/sw.js + dist-single/holiday-trip-preview.html with pre-rendered #app markup, bilingual <noscript> tip, zero duplicate hydration elements, 100% precache coverage, and 0 secret leaks', () => {
    execFileSync('npm', ['run', 'build'], { cwd: REPO_ROOT, encoding: 'utf8' });

    const distDir = resolve(REPO_ROOT, 'dist');
    const swPath = resolve(distDir, 'sw.js');
    expect(existsSync(swPath)).toBe(true);

    const swContent = readFileSync(swPath, 'utf8');
    const builtAssets = readdirSync(resolve(distDir, 'assets')).filter((f) => !f.endsWith('.map'));
    expect(builtAssets.length).toBeGreaterThanOrEqual(2);
    for (const assetFile of builtAssets) {
      expect(swContent).toContain(`./assets/${assetFile}`);
    }
    expect(swContent).toContain('./index.html');
    expect(swContent).toContain('./manifest.webmanifest');
    expect(swContent).toContain('./icons/icon.svg');
    expect(swContent).toContain('./icons/apple-touch-icon.png');

    // Verify built dist/index.html and dist/sw.js use strictly relative ./ asset paths and zero external font URLs
    const distIndexHtml = readFileSync(resolve(distDir, 'index.html'), 'utf8');
    expect(/(?:href|src)=["']\/(?!\/)/.test(distIndexHtml)).toBe(false);
    expect(distIndexHtml).not.toContain('https://fonts.');
    expect(swContent).not.toContain('fonts.googleapis.com');
    expect(swContent).not.toContain('fonts.gstatic.com');

    // Build standalone single-file preview
    const previewPath = resolve(REPO_ROOT, 'dist-single/holiday-trip-preview.html');
    const summary = buildStandalonePreview({
      distDir,
      outputHtmlPath: previewPath,
      repoRoot: REPO_ROOT,
    });
    expect(existsSync(previewPath)).toBe(true);
    expect(summary.byteSize).toBeGreaterThan(50_000);

    const previewHtml = readFileSync(previewPath, 'utf8');
    expect(previewHtml).toContain('window.__HOLIDAY_STANDALONE_PREVIEW__ = true;');
    expect(previewHtml).not.toContain('./assets/');
    expect(previewHtml).not.toContain('./icons/');
    expect(previewHtml).not.toContain('./manifest.webmanifest');
    expect(previewHtml).not.toContain('https://fonts.');
    expect(/<(?:link|script|img)\b[^>]*(?:href|src)=["']https?:\/\//i.test(previewHtml)).toBe(
      false,
    );
    expect(previewHtml).toContain('RM9R+XH Page, Arizona');

    // Verify pre-rendered initial #app DOM + bilingual <noscript> banner at top of <body>
    expect(previewHtml).toContain(NOSCRIPT_INTERACTIVE_BANNER_TEXT);
    expect(previewHtml).toContain('class="noscript-banner"');
    expect(previewHtml).toContain('class="noscript-fallback-days"');
    expect(previewHtml).toContain('data-places-ready="115"');
    expect(previewHtml).toContain('data-days-ready="16"');
    expect(previewHtml).toContain('class="app-shell"');
    expect(previewHtml).toContain('class="site-header"');

    const bodyMatch = previewHtml.match(/<body[^>]*>([\s\S]*)<\/body>/i);
    expect(bodyMatch).not.toBeNull();
    const bodyInner = bodyMatch ? (bodyMatch[1] ?? '') : '';
    expect(bodyInner.trimStart().startsWith('<noscript>')).toBe(true);

    // Mount mountEditorialApp directly onto the pre-rendered #app markup and confirm zero duplicate elements + working Google Maps links across all 16 days
    const withoutScripts = bodyInner.replace(/<script\b[\s\S]*?<\/script>/gi, '');
    document.body.innerHTML = withoutScripts;
    const appRoot = document.getElementById('app');
    expect(appRoot).not.toBeNull();
    if (!appRoot) {
      throw new Error('Expected pre-rendered #app root');
    }
    expect(appRoot.querySelectorAll('.app-shell').length).toBe(1);
    expect(appRoot.getAttribute('data-itinerary-view')).toBe('week');
    expect(appRoot.querySelectorAll('[data-day-plan]').length).toBe(16);
    expect(appRoot.textContent).toContain('Week 1: Dec 19');
    expect(appRoot.textContent).toContain('Week 2: Dec 20 – Dec 26');
    expect(appRoot.textContent).toContain('Week 3: Dec 27 – Jan 2');
    expect(appRoot.textContent).toContain('Extended Return');

    const store = createPwaStatusStore({ initialOnline: true, initialCachedReady: true });
    try {
      const controller = mountEditorialApp(appRoot, {
        dataset: tripDataset,
        places,
        vaultEnvelope: encryptedVaultEnvelope,
        initialLocale: 'en',
        pwaStatusStore: store,
      });
      expect(controller.isVaultUnlocked()).toBe(false);
      expect(controller.getItineraryViewMode()).toBe('week');
      expect(appRoot.querySelectorAll('.app-shell').length).toBe(1);
      expect(appRoot.querySelectorAll('.site-header').length).toBe(1);
      expect(appRoot.querySelectorAll('.site-footer').length).toBe(1);
      expect(appRoot.querySelectorAll('dialog').length).toBe(2);
      expect(appRoot.querySelectorAll('[data-day-plan]').length).toBe(16);

      // Verify every DayPlan summary tile in Week / Calendar Summary has a verified Google Maps link + drill-down button
      for (const day of tripDataset.dayPlans) {
        const summaryTile = appRoot.querySelector<HTMLElement>(`[data-day-plan="${day.date}"]`);
        expect(summaryTile).not.toBeNull();
        const openBtn = appRoot.querySelector<HTMLButtonElement>(`#calendar-day-${day.date}`);
        expect(openBtn).not.toBeNull();
        const tileMapLink = summaryTile?.querySelector<HTMLAnchorElement>('a.btn-maps');
        expect(tileMapLink).not.toBeNull();
        expect(
          tileMapLink?.href.startsWith('https://www.google.com/maps/') ||
            tileMapLink?.href.startsWith('https://maps.google.com/'),
        ).toBe(true);
        expect(tileMapLink?.getAttribute('target')).toBe('_blank');
        expect(tileMapLink?.getAttribute('rel')).toBe('noopener noreferrer');
      }

      // Drill down via #calendar-day-2026-12-19 into Day Details and verify all 16 #day-pill-${date} controls + #back-to-calendar
      appRoot.querySelector<HTMLButtonElement>('#calendar-day-2026-12-19')?.click();
      expect(controller.getItineraryViewMode()).toBe('day');

      for (const day of tripDataset.dayPlans) {
        const dayBtn = appRoot.querySelector<HTMLButtonElement>(`#day-pill-${day.date}`);
        expect(dayBtn).not.toBeNull();
        dayBtn?.click();

        const mapLinks = Array.from(
          appRoot.querySelectorAll<HTMLAnchorElement>('a[href^="https://"]'),
        ).filter(
          (a) =>
            a.href.startsWith('https://www.google.com/maps/') ||
            a.href.startsWith('https://maps.google.com/'),
        );
        expect(mapLinks.length).toBeGreaterThan(0);
        for (const link of mapLinks) {
          expect(link.getAttribute('target')).toBe('_blank');
          expect(link.getAttribute('rel')).toBe('noopener noreferrer');
        }
      }

      appRoot.querySelector<HTMLButtonElement>('#back-to-calendar')?.click();
      expect(controller.getItineraryViewMode()).toBe('week');
    } finally {
      store.dispose();
    }

    // Scan both dist/ and dist-single/holiday-trip-preview.html against local vault manifest if available
    let manifest: SecretsManifest | undefined;
    const localSecretsPath = resolve(REPO_ROOT, 'data/vault.secrets.local.json');
    if (existsSync(localSecretsPath)) {
      const payload = parseBookingVaultPayload(
        JSON.parse(readFileSync(localSecretsPath, 'utf8')),
        'data/vault.secrets.local.json',
      );
      manifest = extractSecretsManifestFromVault(payload);
    }

    const previewOnlyScan = scanForSecretLeaks([previewPath], manifest, {
      repoRoot: REPO_ROOT,
    });
    expect(previewOnlyScan.clean).toBe(true);
    expect(previewOnlyScan.findings).toEqual([]);

    const leakScan = scanForSecretLeaks([distDir, resolve(REPO_ROOT, 'dist-single')], manifest, {
      repoRoot: REPO_ROOT,
    });
    expect(leakScan.clean).toBe(true);
    expect(leakScan.findings).toEqual([]);
  }, 30_000);
});

import { statSync } from 'node:fs';
import { parseValidateCliArgs } from '../scripts/validate.ts';

describe('Slice 5: CI/CD Workflow, Git Pre-Commit Guardrail & Validate --require-dist Seam', () => {
  it('parses --require-dist and --require-preview flags in scripts/validate.ts and enforces dist/ & dist-single/ presence', () => {
    expect(parseValidateCliArgs([])).toEqual({ requireDist: false, requirePreview: false });
    expect(parseValidateCliArgs(['--require-dist'])).toEqual({
      requireDist: true,
      requirePreview: false,
    });
    expect(parseValidateCliArgs(['--require-dist', '--require-preview'])).toEqual({
      requireDist: true,
      requirePreview: true,
    });

    const previewPath = resolve(REPO_ROOT, 'dist-single/holiday-trip-preview.html');
    rmSync(previewPath, { force: true });

    // With dist-single absent, --require-preview MUST fail with non-zero exit code
    expect(() =>
      execFileSync('npx', ['tsx', 'scripts/validate.ts', '--require-preview'], {
        cwd: REPO_ROOT,
        stdio: 'pipe',
        encoding: 'utf8',
      }),
    ).toThrow();

    // Rebuild preview and confirm --require-dist --require-preview passes cleanly
    buildStandalonePreview({ repoRoot: REPO_ROOT });
    const out = execFileSync(
      'npx',
      ['tsx', 'scripts/validate.ts', '--require-dist', '--require-preview'],
      {
        cwd: REPO_ROOT,
        encoding: 'utf8',
      },
    );
    expect(out).toContain('[validate] PASSED 100%');
  }, 20_000);

  it('configures .github/workflows/deploy.yml with Node 22, build-before-validate (--require-dist) gate order, and official GitHub Pages actions', () => {
    const workflowPath = resolve(REPO_ROOT, '.github/workflows/deploy.yml');
    expect(existsSync(workflowPath)).toBe(true);

    const yaml = readFileSync(workflowPath, 'utf8');
    expect(yaml).toContain('branches:');
    expect(yaml).toContain('main');
    expect(yaml).toContain('workflow_dispatch');
    expect(yaml).toContain("node-version: '22'");
    expect(yaml).toContain('npm ci');
    expect(yaml).toContain('npm test');
    expect(yaml).toContain('actions/configure-pages@v5');
    expect(yaml).toContain('actions/upload-pages-artifact@v3');
    expect(yaml).toContain('actions/deploy-pages@v4');

    const buildIndex = yaml.indexOf('npm run build');
    const validateIndex = yaml.indexOf('npm run validate');
    expect(buildIndex).toBeGreaterThan(-1);
    expect(validateIndex).toBeGreaterThan(buildIndex);
    expect(yaml).toContain('--require-dist');
  });

  it('tracks an executable scripts/hooks/pre-commit hook and wires prepare + check scripts in package.json', () => {
    const hookPath = resolve(REPO_ROOT, 'scripts/hooks/pre-commit');
    expect(existsSync(hookPath)).toBe(true);

    const mode = statSync(hookPath).mode;
    expect(mode & 0o111).toBeGreaterThan(0);

    const hookSource = readFileSync(hookPath, 'utf8');
    expect(hookSource).toContain('npm run validate');

    const pkgRaw = JSON.parse(readFileSync(resolve(REPO_ROOT, 'package.json'), 'utf8')) as {
      readonly scripts?: Record<string, string>;
    };
    const scripts = pkgRaw.scripts ?? {};
    expect(scripts['prepare']).toContain('git config core.hooksPath scripts/hooks');
    expect(scripts['check']).toBeDefined();
    const checkCmd = String(scripts['check']);
    expect(checkCmd.indexOf('npm run build')).toBeLessThan(checkCmd.indexOf('npm run validate'));
    expect(checkCmd).toContain('--require-dist');
  });
});

import { copyToClipboard } from '../src/ui/dom.ts';
import { clearMemoryStorageFallback } from '../src/utils/index.ts';

describe('Slice 6: Sandboxed <iframe sandbox="allow-scripts"> Hardening Seam', () => {
  it('survives synchronous SecurityError on localStorage + navigator.serviceWorker + blocked clipboard, persists locale in memory Map fallback, and enforces target="_blank" rel="noopener noreferrer" on all links', async () => {
    clearMemoryStorageFallback();
    const lsDesc = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
    const swDesc = Object.getOwnPropertyDescriptor(navigator, 'serviceWorker');
    const clipDesc = Object.getOwnPropertyDescriptor(navigator, 'clipboard');

    Object.defineProperty(globalThis, 'localStorage', {
      configurable: true,
      get() {
        throw new DOMException('Sandbox disallows localStorage', 'SecurityError');
      },
    });
    Object.defineProperty(navigator, 'serviceWorker', {
      configurable: true,
      get() {
        throw new DOMException('Sandbox disallows serviceWorker', 'SecurityError');
      },
    });
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      get() {
        return {
          writeText: async () => {
            throw new DOMException('Clipboard blocked in sandbox', 'NotAllowedError');
          },
        };
      },
    });

    const store = createPwaStatusStore({ initialOnline: true, initialCachedReady: true });
    try {
      // Service worker registration must safely swallow SecurityError on navigator.serviceWorker getter
      await expect(registerCanyonServiceWorker(store)).resolves.toBe(false);

      document.body.innerHTML = '<div id="app"></div>';
      const root = document.getElementById('app')!;

      const app1 = mountHolidayTripApp(root, {
        dataset: tripDataset,
        places,
        vaultEnvelope: encryptedVaultEnvelope,
        pwaStatusStore: store,
      });
      expect(app1.getLocale()).toBe('en');

      // Toggle locale to zh-TW -> writes to memory Map fallback without SecurityError
      root.querySelector<HTMLButtonElement>('#btn-lang-toggle')?.click();
      expect(app1.getLocale()).toBe('zh-TW');

      // Remount without initialLocale -> reads zh-TW from in-memory Map fallback
      const app2 = mountHolidayTripApp(root, {
        dataset: tripDataset,
        places,
        vaultEnvelope: encryptedVaultEnvelope,
        pwaStatusStore: store,
      });
      expect(app2.getLocale()).toBe('zh-TW');

      // Clipboard fallback never throws when navigator.clipboard.writeText rejects
      await expect(copyToClipboard('RM9R+XH Page, Arizona')).resolves.toBeTypeOf('boolean');

      // Switch across all 4 tabs (including both Week Calendar Summary & Day Details) and verify every <a href="..."> has target="_blank" and rel="noopener noreferrer"
      const assertSafeExternalAnchors = (): void => {
        const anchors = Array.from(root.querySelectorAll<HTMLAnchorElement>('a[href]'));
        expect(anchors.length).toBeGreaterThan(0);
        for (const anchor of anchors) {
          expect(anchor.getAttribute('target')).toBe('_blank');
          expect(anchor.getAttribute('rel')).toBe('noopener noreferrer');
        }
      };

      assertSafeExternalAnchors();
      root.querySelector<HTMLButtonElement>('#calendar-day-2026-12-19')?.click();
      expect(app2.getItineraryViewMode()).toBe('day');
      assertSafeExternalAnchors();
      root.querySelector<HTMLButtonElement>('#back-to-calendar')?.click();
      expect(app2.getItineraryViewMode()).toBe('week');

      for (const tabId of ['itinerary', 'bookings', 'guides', 'places'] as const) {
        root.querySelector<HTMLButtonElement>(`#tab-btn-${tabId}`)?.click();
        assertSafeExternalAnchors();
      }
    } finally {
      store.dispose();
      clearMemoryStorageFallback();
      if (lsDesc) {
        Object.defineProperty(globalThis, 'localStorage', lsDesc);
      }
      if (swDesc) {
        Object.defineProperty(navigator, 'serviceWorker', swDesc);
      } else {
        Reflect.deleteProperty(navigator, 'serviceWorker');
      }
      if (clipDesc) {
        Object.defineProperty(navigator, 'clipboard', clipDesc);
      }
    }
  });
});
