import { existsSync, mkdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname, extname, join, resolve } from 'node:path';
import { Window } from 'happy-dom';
import { encryptedVaultEnvelope, places, tripDataset } from '../src/data/index.ts';
import { createPwaStatusStore } from '../src/pwa/index.ts';
import type { Place } from '../src/types/index.ts';
import { el } from '../src/ui/dom.ts';
import { mountEditorialApp } from '../src/ui/index.ts';
import {
  type SecretsManifest,
  extractSecretsManifestFromVault,
  parseBookingVaultPayload,
  scanForSecretLeaks,
  validateStaticTextContent,
} from '../src/validation/index.ts';
import { REPO_ROOT } from './env-loader.ts';

export const NOSCRIPT_INTERACTIVE_BANNER_TEXT =
  'Interactive Mode: Download this file and open in Chrome or Safari to switch days, toggle EN / 繁體中文, browse guides, and unlock bookings · 互動模式提示：請下載檔案並以 Chrome 或 Safari 開啟，即可切換日期、繁體中文、瀏覽美食與景點指南及解鎖訂位代號';

export interface BuildPreviewOptions {
  readonly distDir?: string;
  readonly outputHtmlPath?: string;
  readonly secretsManifest?: SecretsManifest;
  readonly repoRoot?: string;
}

export interface BuildPreviewSummary {
  readonly outputHtmlPath: string;
  readonly byteSize: number;
  readonly inlinedCssCount: number;
  readonly inlinedJsCount: number;
  readonly inlinedImageCount: number;
  readonly scannedFileCount: number;
}

interface PrerenderedDomFragments {
  readonly noscriptBannerHtml: string;
  readonly prerenderedAppHtml: string;
  readonly noscriptAllDaysHtml: string;
}

const SWAPPED_DOM_GLOBALS = ['window', 'document', 'HTMLElement', 'localStorage'] as const;

function renderPrerenderedPreviewMarkup(): PrerenderedDomFragments {
  const savedDescriptors = new Map<string, PropertyDescriptor | undefined>();
  for (const key of SWAPPED_DOM_GLOBALS) {
    savedDescriptors.set(key, Object.getOwnPropertyDescriptor(globalThis, key));
  }

  const happyWindow = new Window({ url: 'https://localhost/' });
  let pwaStore: ReturnType<typeof createPwaStatusStore> | null = null;

  try {
    Object.defineProperty(globalThis, 'window', {
      configurable: true,
      writable: true,
      value: happyWindow,
    });
    Object.defineProperty(globalThis, 'document', {
      configurable: true,
      writable: true,
      value: happyWindow.document,
    });
    Object.defineProperty(globalThis, 'HTMLElement', {
      configurable: true,
      writable: true,
      value: happyWindow.HTMLElement,
    });
    Object.defineProperty(globalThis, 'localStorage', {
      configurable: true,
      writable: true,
      value: happyWindow.localStorage,
    });

    document.body.innerHTML = '<div id="app"></div>';
    const appRoot = document.getElementById('app');
    if (!appRoot) {
      throw new Error('Failed to create #app root in happy-dom pre-render window.');
    }

    pwaStore = createPwaStatusStore({ initialOnline: true, initialCachedReady: true });
    const controller = mountEditorialApp(appRoot, {
      dataset: tripDataset,
      places,
      vaultEnvelope: encryptedVaultEnvelope,
      initialLocale: 'en',
      // Static preview always ships the default Full view on deterministic Dec 19–21 without baking a fake Today highlight; live hydration highlights real Pacific today
      initialUiMode: 'full',
      pwaStatusStore: pwaStore,
    });

    if (controller.isVaultUnlocked()) {
      throw new Error(
        'Security invariant violated: BookingVault must remain locked during static HTML pre-rendering.',
      );
    }

    const prerenderedAppHtml = appRoot.outerHTML;
    controller.destroy();

    const noscriptBannerNode = el('noscript', {}, [
      el(
        'aside',
        {
          className: 'noscript-banner',
          attrs: {
            role: 'note',
            'aria-label': 'Interactive Mode Tip · 互動模式提示',
          },
        },
        [
          el('p', {
            className: 'noscript-banner-inner',
            text: NOSCRIPT_INTERACTIVE_BANNER_TEXT,
          }),
        ],
      ),
    ]);

    const placesById = new Map<string, Place>(places.map((p) => [p.id, p]));
    const dayNodes = tripDataset.dayPlans.map((day) => {
      const dayPlaceIds = new Set<string>();
      if (day.lodgingPlaceId) {
        dayPlaceIds.add(day.lodgingPlaceId);
      }
      for (const item of day.items) {
        if (item.placeId) {
          dayPlaceIds.add(item.placeId);
        }
        for (const relId of item.relatedPlaceIds ?? []) {
          dayPlaceIds.add(relId);
        }
      }

      const mapLinks = Array.from(dayPlaceIds)
        .map((pid) => placesById.get(pid))
        .filter((p): p is Place => p !== undefined)
        .map((place) => {
          const placeLabel =
            place.name.en === place.name['zh-TW']
              ? place.name.en
              : `${place.name.en} · ${place.name['zh-TW']}`;
          return el('a', {
            className: 'btn',
            text: `📍 ${placeLabel} · 導航`,
            attrs: {
              href: place.googleMapsUrl,
              target: '_blank',
              rel: 'noopener noreferrer',
            },
          });
        });

      const itemSummaryText = day.items
        .map((item) => `${item.timeLabel.en}: ${item.title.en} (${item.title['zh-TW']})`)
        .join(' · ');

      const regionHeading =
        day.regionLabel.en === day.regionLabel['zh-TW']
          ? day.regionLabel.en
          : `${day.regionLabel.en} / ${day.regionLabel['zh-TW']}`;

      return el('div', { className: 'noscript-day-item' }, [
        el('h3', {
          className: 'noscript-day-heading tabular-nums',
          text: `${day.dateLabel.en} · ${day.dateLabel['zh-TW']} — ${regionHeading}`,
        }),
        el('p', {
          className: 'noscript-day-summary tabular-nums',
          text: itemSummaryText,
        }),
        mapLinks.length > 0 ? el('div', { className: 'noscript-day-links' }, mapLinks) : null,
      ]);
    });

    const noscriptAllDaysNode = el('noscript', {}, [
      el(
        'section',
        {
          className: 'noscript-fallback-days',
          attrs: {
            'aria-label': 'All 16 Days Quick-Look & Google Maps · 全部 16 天行程總覽與導航',
          },
        },
        [
          el('div', { className: 'noscript-fallback-card' }, [
            el('details', { className: 'editorial-details' }, [
              el('summary', {
                text: 'All 16 Days Schedule & Google Maps Links (Quick-Look Fallback) · 全部 16 天行程總覽與 Google 地圖導航',
              }),
              el('div', { className: 'details-content' }, dayNodes),
            ]),
          ]),
        ],
      ),
    ]);

    const noscriptBannerHtml = noscriptBannerNode.outerHTML;
    const noscriptAllDaysHtml = noscriptAllDaysNode.outerHTML;

    const staticTextErrors = validateStaticTextContent(
      `${noscriptBannerHtml}\n${prerenderedAppHtml}\n${noscriptAllDaysHtml}`,
      'prerendered-preview-dom',
    );
    if (staticTextErrors.length > 0) {
      throw new Error(
        `Pre-rendered preview DOM failed static text validation: ${staticTextErrors.join('; ')}`,
      );
    }

    return {
      noscriptBannerHtml,
      prerenderedAppHtml,
      noscriptAllDaysHtml,
    };
  } finally {
    pwaStore?.dispose();
    for (const key of SWAPPED_DOM_GLOBALS) {
      const prior = savedDescriptors.get(key);
      if (prior !== undefined) {
        Object.defineProperty(globalThis, key, prior);
      } else {
        Reflect.deleteProperty(globalThis, key);
      }
    }
    void happyWindow.happyDOM.close();
  }
}

function loadOptionalLocalManifest(repoRoot: string): SecretsManifest | undefined {
  const localSecretsPath = resolve(repoRoot, 'data/vault.secrets.local.json');
  if (!existsSync(localSecretsPath)) {
    return undefined;
  }
  const payload = parseBookingVaultPayload(
    JSON.parse(readFileSync(localSecretsPath, 'utf8')),
    'data/vault.secrets.local.json',
  );
  return extractSecretsManifestFromVault(payload);
}

function isSvgIconPath(filePath: string): boolean {
  return extname(filePath).toLowerCase() === '.svg';
}

function getImageMimeType(filePath: string): string {
  switch (extname(filePath).toLowerCase()) {
    case '.webp':
      return 'image/webp';
    case '.png':
      return 'image/png';
    case '.jpg':
    case '.jpeg':
      return 'image/jpeg';
    case '.svg':
      return 'image/svg+xml';
    default:
      throw new Error(`Unsupported local image format for standalone preview inlining: ${filePath}`);
  }
}

function inlineLocalImageReferences(
  source: string,
  distDir: string,
  repoRoot: string,
  cache: Map<string, string>,
): { readonly output: string; readonly count: number } {
  let count = 0;
  const output = source.replace(
    /(['"`])\.\/images\/([^'"`\s<>]+)\1/g,
    (_match, quote: string, imageSubpath: string) => {
      if (imageSubpath.includes('..') || imageSubpath.startsWith('/')) {
        throw new Error(`Unsafe ./images/ path detected in standalone preview: ${imageSubpath}`);
      }
      let dataUri = cache.get(imageSubpath);
      if (dataUri === undefined) {
        const distCandidate = join(distDir, 'images', imageSubpath);
        const publicCandidate = resolve(repoRoot, 'public/images', imageSubpath);
        const diskPath = existsSync(distCandidate) ? distCandidate : publicCandidate;
        if (!existsSync(diskPath)) {
          throw new Error(
            `Missing local image asset "./images/${imageSubpath}" referenced during standalone preview bundling.`,
          );
        }
        const mime = getImageMimeType(diskPath);
        const b64 = readFileSync(diskPath).toString('base64');
        dataUri = `data:${mime};base64,${b64}`;
        cache.set(imageSubpath, dataUri);
      }
      count += 1;
      return `${quote}${dataUri}${quote}`;
    },
  );
  return { output, count };
}

function wrapInlinedJsLines(js: string, targetLineBytes = 40_000): string {
  const segments: string[] = [];
  let start = 0;
  const boundaryRe = /\},\{id:"|\}function |;const /g;
  let match: RegExpExecArray | null;
  while ((match = boundaryRe.exec(js)) !== null) {
    const token = match[0];
    const splitAt = match.index + (token.startsWith('},') ? 2 : 1);
    const byteLen = Buffer.byteLength(js.slice(start, splitAt), 'utf8');
    if (byteLen >= targetLineBytes) {
      segments.push(js.slice(start, splitAt));
      start = splitAt;
    }
  }
  segments.push(js.slice(start));
  return segments.join('\n');
}

export function buildStandalonePreview(options?: BuildPreviewOptions): BuildPreviewSummary {
  const repoRoot = options?.repoRoot ?? REPO_ROOT;
  const distDir = options?.distDir ?? resolve(repoRoot, 'dist');
  const outputHtmlPath =
    options?.outputHtmlPath ?? resolve(repoRoot, 'dist-single/holiday-trip-preview.html');

  const indexHtmlPath = join(distDir, 'index.html');
  if (!existsSync(indexHtmlPath)) {
    throw new Error(
      `Cannot build standalone preview: "${indexHtmlPath}" is missing. Run "npm run build" first.`,
    );
  }

  let html = readFileSync(indexHtmlPath, 'utf8');

  // 1. Strip <link rel="manifest" ...> since file:// / blob standalone HTML does not use webmanifest
  html = html.replace(/<link\b[^>]*\brel=["']manifest["'][^>]*>\s*/gi, () => '');

  // 2. Strip <link rel="modulepreload" ... href="./assets/..."> tags
  html = html.replace(
    /<link\b[^>]*\brel=["']modulepreload["'][^>]*\bhref=["']\.\/assets\/[^"']+["'][^>]*>\s*/gi,
    () => '',
  );

  // 3. Inline crisp ./icons/*.svg favicon as data: URI and strip bulky raster PNG icons in standalone preview
  html = html.replace(
    /<link\b[^>]*\bhref=["']\.\/icons\/([^"']+)["'][^>]*>\s*/gi,
    (fullTag, iconSubpath: string) => {
      if (!isSvgIconPath(iconSubpath)) {
        return '';
      }
      const iconDiskPath = join(distDir, 'icons', iconSubpath);
      if (!existsSync(iconDiskPath)) {
        return '';
      }
      const b64 = readFileSync(iconDiskPath).toString('base64');
      return fullTag.replace(`./icons/${iconSubpath}`, `data:image/svg+xml;base64,${b64}`);
    },
  );

  // 4. Inline all local ./assets/*.css stylesheets using function replacer (safe for dollar-sign tokens)
  let inlinedCssCount = 0;
  html = html.replace(
    /<link\b[^>]*\brel=["']stylesheet["'][^>]*\bhref=["']\.\/(assets\/[^"']+)["'][^>]*>/gi,
    (_full, assetRelPath: string) => {
      const cssPath = join(distDir, assetRelPath);
      if (!existsSync(cssPath)) {
        throw new Error(`Missing built CSS asset referenced by index.html: ${cssPath}`);
      }
      const rawCss = readFileSync(cssPath, 'utf8');
      const safeCss = rawCss.replace(/<\/style/gi, (m) => `<\\/${m.slice(2)}`);
      inlinedCssCount += 1;
      return `<style>\n${safeCss}\n</style>`;
    },
  );

  // Also match <link href="./assets/..." rel="stylesheet"> attribute ordering
  html = html.replace(
    /<link\b[^>]*\bhref=["']\.\/(assets\/[^"']+\.css)["'][^>]*\brel=["']stylesheet["'][^>]*>/gi,
    (_full, assetRelPath: string) => {
      const cssPath = join(distDir, assetRelPath);
      if (!existsSync(cssPath)) {
        throw new Error(`Missing built CSS asset referenced by index.html: ${cssPath}`);
      }
      const rawCss = readFileSync(cssPath, 'utf8');
      const safeCss = rawCss.replace(/<\/style/gi, (m) => `<\\/${m.slice(2)}`);
      inlinedCssCount += 1;
      return `<style>\n${safeCss}\n</style>`;
    },
  );

  // 5. Inline all local <script ... src="./assets/*.js"></script> using function replacer (safe for dollar-sign tokens)
  let inlinedJsCount = 0;
  html = html.replace(
    /<script\b[^>]*\bsrc=["']\.\/(assets\/[^"']+)["'][^>]*>\s*<\/script>/gi,
    (_full, assetRelPath: string) => {
      const jsPath = join(distDir, assetRelPath);
      if (!existsSync(jsPath)) {
        throw new Error(`Missing built JS bundle referenced by index.html: ${jsPath}`);
      }
      const rawJs = readFileSync(jsPath, 'utf8');
      const safeJs = wrapInlinedJsLines(rawJs.replace(/<\/script/gi, (m) => `<\\/${m.slice(2)}`));
      const flagPrefix =
        inlinedJsCount === 0
          ? '<script>window.__HOLIDAY_STANDALONE_PREVIEW__ = true;</script>\n'
          : '';
      inlinedJsCount += 1;
      return `${flagPrefix}<script type="module">\n${safeJs}\n</script>`;
    },
  );

  if (inlinedCssCount === 0 || inlinedJsCount === 0) {
    throw new Error(
      `Standalone preview bundling incomplete (inlinedCssCount=${inlinedCssCount}, inlinedJsCount=${inlinedJsCount}).`,
    );
  }

  // 5b. Pre-render initial locked #app DOM + bilingual <noscript> banner at top of <body> + all-days <noscript> fallback
  const { noscriptBannerHtml, prerenderedAppHtml, noscriptAllDaysHtml } =
    renderPrerenderedPreviewMarkup();

  let injectedBodyBanner = false;
  html = html.replace(/<body\b[^>]*>/i, (bodyOpenTag) => {
    injectedBodyBanner = true;
    return `${bodyOpenTag}\n    ${noscriptBannerHtml}`;
  });
  if (!injectedBodyBanner) {
    throw new Error('Cannot pre-render standalone preview: missing <body> tag in index.html.');
  }

  let injectedAppContainer = false;
  html = html.replace(/<div\b[^>]*\bid=["']app["'][^>]*>\s*<\/div>/i, () => {
    injectedAppContainer = true;
    return `${prerenderedAppHtml}\n    ${noscriptAllDaysHtml}`;
  });
  if (!injectedAppContainer) {
    throw new Error(
      'Cannot pre-render standalone preview: missing <div id="app"></div> container in index.html.',
    );
  }

  // 5c. Inline all local ./images/* references across both pre-rendered HTML and inlined JS string literals
  const imageDataUriCache = new Map<string, string>();
  const inlinedImagesResult = inlineLocalImageReferences(html, distDir, repoRoot, imageDataUriCache);
  html = inlinedImagesResult.output;
  const inlinedImageCount = inlinedImagesResult.count;

  // Ensure zero external local ./assets/ or ./images/ references remain
  if (/(?:src|href)=["']\.\/(?:assets|images)\//.test(html) || /['"`]\.\/images\//.test(html)) {
    throw new Error(
      'Un-inlined ./assets/ or ./images/ reference remained in standalone HTML preview.',
    );
  }

  // Enforce zero external network subresources (<link>, <script>, <img>, or Google Fonts) for CSP-sandboxed preview
  if (
    /<(?:link|script|img)\b[^>]*(?:href|src)=["']https?:\/\//i.test(html) ||
    /https?:\/\/fonts\.(?:googleapis|gstatic)\.com/i.test(html)
  ) {
    throw new Error(
      'External network resource (<link>/<script>/<img> or Google Fonts URL) detected in standalone HTML preview.',
    );
  }

  mkdirSync(dirname(outputHtmlPath), { recursive: true });
  writeFileSync(outputHtmlPath, html, 'utf8');

  // 6. Enforce zero plaintext secret leakage on the emitted single-file HTML bundle
  const manifest = options?.secretsManifest ?? loadOptionalLocalManifest(repoRoot);
  const leakScan = scanForSecretLeaks([outputHtmlPath], manifest, { repoRoot });
  if (!leakScan.clean) {
    rmSync(outputHtmlPath, { force: true });
    const summary = leakScan.findings
      .map((f) => `[SECRET LEAK · ${f.category}] ${f.description}`)
      .join('; ');
    throw new Error(`Aborted standalone preview export due to secret leak(s): ${summary}`);
  }

  const byteSize = statSync(outputHtmlPath).size;
  return {
    outputHtmlPath,
    byteSize,
    inlinedCssCount,
    inlinedJsCount,
    inlinedImageCount,
    scannedFileCount: leakScan.scannedFileCount,
  };
}

const isDirectExecution =
  process.argv[1] !== undefined && resolve(process.argv[1]) === resolve(import.meta.filename);

if (isDirectExecution) {
  try {
    const res = buildStandalonePreview();
    const kb = (res.byteSize / 1024).toFixed(1);
    console.log(
      `[build:preview] Emitted standalone single-file HTML (${kb} KB, ${res.inlinedCssCount} CSS + ${res.inlinedJsCount} JS + ${res.inlinedImageCount} image(s) inlined, 0 secret leaks) -> ${res.outputHtmlPath}`,
    );
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    console.error(`[build:preview] FAILED: ${message}`);
    process.exit(1);
  }
}
