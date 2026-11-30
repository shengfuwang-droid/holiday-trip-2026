import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { resolve } from 'node:path';
import { isPlainObject } from '../src/validation/index.ts';
import { REPO_ROOT } from './env-loader.ts';

export const DEFAULT_GITHUB_REPO_SLUG = 'shengfuwang-droid/holiday-trip-2026';
export const DEFAULT_GITHUB_PAGES_URL = 'https://shengfuwang-droid.github.io/holiday-trip-2026/';
export const EXPECTED_PAGES_HTML_TITLE = '<title>Holiday Trip: Vegas · Zion · Sonoma</title>';
export const PAGES_OUT_OF_SYNC_BANNER = 'GITHUB PAGES OUT OF SYNC — run npm run ship';

const SW_CACHE_NAME_REGEX = /\bconst\s+CACHE_NAME\s*=\s*["'](holiday-trip-pwa-v1-[0-9a-f]+)["']/;
const HEX_SHA_REGEX = /^[0-9a-f]{7,40}$/i;
const DEFAULT_MAX_WAIT_MS = 30_000;
const WORKFLOW_POLL_STEP_MS = 3_000;
const DEFAULT_CDN_MAX_ATTEMPTS = 12;
const CDN_RETRY_DELAY_MS = 5_000;

export type PagesOutOfSyncReason =
  | 'missing-local-sw'
  | 'missing-local-cache-name'
  | 'invalid-expected-sha'
  | 'workflow-run-not-found'
  | 'workflow-run-failed'
  | 'pages-http-error'
  | 'pages-title-mismatch'
  | 'missing-remote-cache-name'
  | 'cache-name-mismatch';

export interface PagesOutOfSyncMetadata {
  readonly expectedSha?: string;
  readonly workflowRunId?: number;
  readonly workflowRunUrl?: string;
  readonly workflowConclusion?: string;
  readonly localCacheName?: string;
  readonly remoteCacheName?: string;
}

export class PagesOutOfSyncError extends Error {
  override readonly name = 'PagesOutOfSyncError';
  readonly reason: PagesOutOfSyncReason;
  readonly expectedSha?: string;
  readonly workflowRunId?: number;
  readonly workflowRunUrl?: string;
  readonly workflowConclusion?: string;
  readonly localCacheName?: string;
  readonly remoteCacheName?: string;

  constructor(
    reason: PagesOutOfSyncReason,
    detail: string,
    metadata?: PagesOutOfSyncMetadata,
  ) {
    super(`${PAGES_OUT_OF_SYNC_BANNER} (${detail})`);
    this.reason = reason;
    this.expectedSha = metadata?.expectedSha;
    this.workflowRunId = metadata?.workflowRunId;
    this.workflowRunUrl = metadata?.workflowRunUrl;
    this.workflowConclusion = metadata?.workflowConclusion;
    this.localCacheName = metadata?.localCacheName;
    this.remoteCacheName = metadata?.remoteCacheName;
  }
}

export interface ParsedVerifyPagesCliArgs {
  readonly expectedSha?: string;
  readonly json: boolean;
  readonly help: boolean;
}

export function parseVerifyPagesCliArgs(argv: readonly string[]): ParsedVerifyPagesCliArgs {
  let expectedSha: string | undefined;
  let json = false;
  let help = false;

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === undefined || arg === '--') {
      continue;
    }
    if (arg === '--json') {
      json = true;
      continue;
    }
    if (arg === '--help' || arg === '-h') {
      help = true;
      continue;
    }
    if (arg === '--sha') {
      const nextArg = argv[i + 1];
      if (nextArg === undefined || nextArg.startsWith('-')) {
        throw new Error('Flag "--sha" requires a git commit SHA argument.');
      }
      if (!HEX_SHA_REGEX.test(nextArg.trim())) {
        throw new Error(`Invalid commit SHA "${nextArg}" passed to --sha.`);
      }
      expectedSha = nextArg.trim();
      i += 1;
      continue;
    }
    if (arg.startsWith('--sha=')) {
      const value = arg.slice('--sha='.length).trim();
      if (!HEX_SHA_REGEX.test(value)) {
        throw new Error(`Invalid commit SHA "${value}" passed to --sha.`);
      }
      expectedSha = value;
      continue;
    }
    throw new Error(`Unknown flag "${arg}". Pass --help for supported options.`);
  }

  return {
    ...(expectedSha !== undefined ? { expectedSha } : {}),
    json,
    help,
  };
}

export function extractSwCacheName(swSource: string): string | null {
  const match = SW_CACHE_NAME_REGEX.exec(swSource);
  return match?.[1] ?? null;
}

export interface PagesHttpResponse {
  readonly status: number;
  readonly body: string;
}

export interface VerifyPagesOptions {
  readonly repoRoot?: string;
  readonly expectedSha?: string;
  readonly pagesUrl?: string;
  readonly repoSlug?: string;
  readonly quietStdout?: boolean;
  readonly runGit?: (args: readonly string[], repoRoot: string) => string;
  readonly runGh?: (
    args: readonly string[],
    repoRoot: string,
    mode: 'capture' | 'inherit',
  ) => string;
  readonly fetchText?: (url: string) => Promise<PagesHttpResponse>;
  readonly sleepMs?: (ms: number) => Promise<void>;
  readonly maxWaitMs?: number;
  readonly cdnMaxAttempts?: number;
  readonly log?: (message: string) => void;
}

export interface PagesParitySummary {
  readonly expectedSha: string;
  readonly matchedHeadSha: string;
  readonly repoSlug: string;
  readonly pagesUrl: string;
  readonly workflowRunId: number;
  readonly workflowRunUrl: string;
  readonly workflowConclusion: 'success';
  readonly localCacheName: string;
  readonly remoteCacheName: string;
  readonly cdnAttempts: number;
}

interface GhWorkflowRun {
  readonly databaseId: number;
  readonly headSha: string;
  readonly status: string;
  readonly conclusion: string;
  readonly url: string;
}

function defaultRunGit(args: readonly string[], repoRoot: string): string {
  return execFileSync('git', [...args], {
    cwd: repoRoot,
    shell: false,
    stdio: ['ignore', 'pipe', 'pipe'],
    encoding: 'utf8',
    maxBuffer: 16 * 1024 * 1024,
  });
}

function defaultRunGh(
  args: readonly string[],
  repoRoot: string,
  mode: 'capture' | 'inherit',
): string {
  if (mode === 'inherit') {
    execFileSync('gh', [...args], {
      cwd: repoRoot,
      shell: false,
      stdio: 'inherit',
      encoding: 'utf8',
    });
    return '';
  }

  return execFileSync('gh', [...args], {
    cwd: repoRoot,
    shell: false,
    stdio: ['ignore', 'pipe', 'pipe'],
    encoding: 'utf8',
    maxBuffer: 16 * 1024 * 1024,
  });
}

async function defaultFetchText(url: string): Promise<PagesHttpResponse> {
  const response = await fetch(url, {
    cache: 'no-store',
    headers: {
      'Cache-Control': 'no-cache, no-store, max-age=0',
      Pragma: 'no-cache',
    },
  });
  const body = await response.text();
  return {
    status: response.status,
    body,
  };
}

function defaultSleepMs(ms: number): Promise<void> {
  return new Promise((resolvePromise) => {
    setTimeout(resolvePromise, ms);
  });
}

function defaultLog(message: string): void {
  console.log(message);
}

function parseGhWorkflowRuns(rawJson: string): readonly GhWorkflowRun[] {
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawJson);
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    throw new Error(`Failed to parse gh run list JSON output: ${msg}`);
  }

  if (!Array.isArray(parsed)) {
    throw new Error('Unexpected non-array JSON payload from gh run list.');
  }

  const runs: GhWorkflowRun[] = [];
  for (const item of parsed) {
    if (
      !isPlainObject(item) ||
      typeof item['databaseId'] !== 'number' ||
      !Number.isInteger(item['databaseId']) ||
      typeof item['headSha'] !== 'string' ||
      typeof item['status'] !== 'string' ||
      typeof item['url'] !== 'string'
    ) {
      throw new Error('Malformed workflow run entry in gh run list JSON output.');
    }

    const rawConclusion = item['conclusion'];
    const conclusion = typeof rawConclusion === 'string' ? rawConclusion : '';
    runs.push({
      databaseId: item['databaseId'],
      headSha: item['headSha'],
      status: item['status'],
      conclusion,
      url: item['url'],
    });
  }

  return runs;
}

function matchesExpectedSha(headSha: string, expectedSha: string): boolean {
  const normalizedHead = headSha.trim().toLowerCase();
  const normalizedExpected = expectedSha.trim().toLowerCase();
  return (
    normalizedHead === normalizedExpected ||
    (normalizedExpected.length >= 7 && normalizedHead.startsWith(normalizedExpected))
  );
}

function queryDeployWorkflowRuns(
  repoSlug: string,
  repoRoot: string,
  runGh: (args: readonly string[], repoRoot: string, mode: 'capture' | 'inherit') => string,
): readonly GhWorkflowRun[] {
  const raw = runGh(
    [
      'run',
      'list',
      '-R',
      repoSlug,
      '--workflow=deploy.yml',
      '--branch=main',
      '--limit',
      '10',
      '--json',
      'databaseId,headSha,status,conclusion,url',
    ],
    repoRoot,
    'capture',
  );
  return parseGhWorkflowRuns(raw);
}

export async function verifyPagesParity(
  options?: VerifyPagesOptions,
): Promise<PagesParitySummary> {
  const repoRoot = options?.repoRoot ?? REPO_ROOT;
  const repoSlug = options?.repoSlug ?? DEFAULT_GITHUB_REPO_SLUG;
  const rawPagesUrl = options?.pagesUrl ?? DEFAULT_GITHUB_PAGES_URL;
  const normalizedPagesUrl = rawPagesUrl.endsWith('/') ? rawPagesUrl : `${rawPagesUrl}/`;
  const quietStdout = options?.quietStdout ?? false;
  const runGit = options?.runGit ?? defaultRunGit;
  const runGh = options?.runGh ?? defaultRunGh;
  const fetchText = options?.fetchText ?? defaultFetchText;
  const sleepMs = options?.sleepMs ?? defaultSleepMs;
  const maxWaitMs = Math.max(0, options?.maxWaitMs ?? DEFAULT_MAX_WAIT_MS);
  const cdnMaxAttempts = Math.max(1, options?.cdnMaxAttempts ?? DEFAULT_CDN_MAX_ATTEMPTS);
  const log = options?.log ?? (quietStdout ? () => {} : defaultLog);

  // a) Read local dist/sw.js and extract CACHE_NAME
  const localSwPath = resolve(repoRoot, 'dist/sw.js');
  if (!existsSync(localSwPath) || statSync(localSwPath).size === 0) {
    throw new PagesOutOfSyncError(
      'missing-local-sw',
      `local Service Worker "${localSwPath}" is missing or empty — run npm run build first`,
    );
  }

  const localSwSource = readFileSync(localSwPath, 'utf8');
  const localCacheName = extractSwCacheName(localSwSource);
  if (localCacheName === null) {
    throw new PagesOutOfSyncError(
      'missing-local-cache-name',
      `local Service Worker "${localSwPath}" lacks a valid CACHE_NAME ("holiday-trip-pwa-v1-<hex>")`,
    );
  }

  // b) Resolve expectedSha (git rev-parse HEAD if not passed via --sha)
  const resolvedSha = (
    options?.expectedSha !== undefined
      ? options.expectedSha.trim()
      : runGit(['rev-parse', 'HEAD'], repoRoot).trim()
  );
  if (!HEX_SHA_REGEX.test(resolvedSha)) {
    throw new PagesOutOfSyncError(
      'invalid-expected-sha',
      `invalid expected git commit SHA "${resolvedSha}"`,
      { localCacheName },
    );
  }

  // c) Poll gh run list until a deploy.yml run matching expectedSha appears
  let matchedRun: GhWorkflowRun | undefined;
  let waitedMs = 0;

  while (true) {
    const runs = queryDeployWorkflowRuns(repoSlug, repoRoot, runGh);
    matchedRun = runs.find((run) => matchesExpectedSha(run.headSha, resolvedSha));
    if (matchedRun !== undefined) {
      break;
    }

    if (waitedMs >= maxWaitMs) {
      throw new PagesOutOfSyncError(
        'workflow-run-not-found',
        `no deploy.yml workflow run found on main for commit ${resolvedSha} in ${repoSlug} after ${String(waitedMs)}ms`,
        {
          expectedSha: resolvedSha,
          localCacheName,
        },
      );
    }

    const delayMs = Math.min(WORKFLOW_POLL_STEP_MS, maxWaitMs - waitedMs);
    log(
      `[verify:pages] Waiting for deploy.yml run for ${resolvedSha} (${String(waitedMs)}ms/${String(maxWaitMs)}ms)...`,
    );
    await sleepMs(delayMs);
    waitedMs += delayMs;
  }

  // Watch workflow run to completion when still queued or in_progress
  if (matchedRun.status !== 'completed') {
    log(
      `[verify:pages] Watching deploy.yml run #${String(matchedRun.databaseId)} (${matchedRun.status}) for ${matchedRun.headSha}...`,
    );
    try {
      runGh(
        ['run', 'watch', String(matchedRun.databaseId), '-R', repoSlug, '--exit-status'],
        repoRoot,
        quietStdout ? 'capture' : 'inherit',
      );
    } catch {
      // Re-fetch workflow metadata below so failure surfaces exact status, conclusion, and run URL.
    }

    const refreshedRuns = queryDeployWorkflowRuns(repoSlug, repoRoot, runGh);
    const refreshedMatch =
      refreshedRuns.find((run) => run.databaseId === matchedRun?.databaseId) ??
      refreshedRuns.find((run) => matchesExpectedSha(run.headSha, resolvedSha));
    if (refreshedMatch !== undefined) {
      matchedRun = refreshedMatch;
    }
  }

  if (matchedRun.status !== 'completed' || matchedRun.conclusion !== 'success') {
    throw new PagesOutOfSyncError(
      'workflow-run-failed',
      `deploy.yml run #${String(matchedRun.databaseId)} finished with status="${matchedRun.status}" conclusion="${matchedRun.conclusion || 'none'}" (${matchedRun.url})`,
      {
        expectedSha: resolvedSha,
        workflowRunId: matchedRun.databaseId,
        workflowRunUrl: matchedRun.url,
        workflowConclusion: matchedRun.conclusion,
        localCacheName,
      },
    );
  }

  // d) Probe <pagesUrl> and <pagesUrl>sw.js with bounded retry for Fastly CDN propagation
  const swUrl = `${normalizedPagesUrl}sw.js`;
  let lastReason: PagesOutOfSyncReason = 'pages-http-error';
  let lastDetail = 'live GitHub Pages probe did not succeed';
  let lastRemoteCacheName: string | undefined;

  for (let attempt = 1; attempt <= cdnMaxAttempts; attempt += 1) {
    let indexResponse: PagesHttpResponse | undefined;
    let swResponse: PagesHttpResponse | undefined;

    try {
      indexResponse = await fetchText(normalizedPagesUrl);
      swResponse = await fetchText(swUrl);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      lastReason = 'pages-http-error';
      lastDetail = `network error fetching ${normalizedPagesUrl} or ${swUrl}: ${msg}`;
    }

    if (indexResponse !== undefined && swResponse !== undefined) {
      if (indexResponse.status !== 200 || swResponse.status !== 200) {
        lastReason = 'pages-http-error';
        lastDetail = `HTTP status mismatch: index=${String(indexResponse.status)}, sw.js=${String(swResponse.status)} (expected 200 on both)`;
      } else if (!indexResponse.body.includes(EXPECTED_PAGES_HTML_TITLE)) {
        lastReason = 'pages-title-mismatch';
        lastDetail = `live ${normalizedPagesUrl} missing expected ${EXPECTED_PAGES_HTML_TITLE}`;
      } else {
        const remoteCacheName = extractSwCacheName(swResponse.body);
        if (remoteCacheName === null) {
          lastReason = 'missing-remote-cache-name';
          lastDetail = `live ${swUrl} lacks a valid CACHE_NAME constant`;
        } else if (remoteCacheName !== localCacheName) {
          lastReason = 'cache-name-mismatch';
          lastRemoteCacheName = remoteCacheName;
          lastDetail = `Service Worker CACHE_NAME mismatch: local=${localCacheName} vs live=${remoteCacheName} (${swUrl})`;
        } else {
          return {
            expectedSha: resolvedSha,
            matchedHeadSha: matchedRun.headSha,
            repoSlug,
            pagesUrl: normalizedPagesUrl,
            workflowRunId: matchedRun.databaseId,
            workflowRunUrl: matchedRun.url,
            workflowConclusion: 'success',
            localCacheName,
            remoteCacheName,
            cdnAttempts: attempt,
          };
        }
      }
    }

    if (attempt < cdnMaxAttempts) {
      log(
        `[verify:pages] CDN propagation attempt ${String(attempt)}/${String(cdnMaxAttempts)} pending (${lastDetail}); retrying in ${String(CDN_RETRY_DELAY_MS)}ms...`,
      );
      await sleepMs(CDN_RETRY_DELAY_MS);
    }
  }

  throw new PagesOutOfSyncError(lastReason, lastDetail, {
    expectedSha: resolvedSha,
    workflowRunId: matchedRun.databaseId,
    workflowRunUrl: matchedRun.url,
    workflowConclusion: 'success',
    localCacheName,
    ...(lastRemoteCacheName !== undefined ? { remoteCacheName: lastRemoteCacheName } : {}),
  });
}

function printCliHelp(): void {
  console.log(
    [
      'Usage: tsx scripts/verify-pages.ts [options]',
      '',
      'Verify live GitHub Pages deployment (deploy.yml + Fastly CDN Service Worker CACHE_NAME parity).',
      '',
      'Options:',
      '  --sha <sha>   Expected git commit SHA on main (defaults to local git rev-parse HEAD)',
      '  --json        Emit structured JSON summary',
      '  -h, --help    Show this help message',
    ].join('\n'),
  );
}

const isDirectExecution =
  process.argv[1] !== undefined && resolve(process.argv[1]) === resolve(import.meta.filename);

if (isDirectExecution) {
  const cliArgs = parseVerifyPagesCliArgs(process.argv.slice(2));
  if (cliArgs.help) {
    printCliHelp();
    process.exit(0);
  }

  verifyPagesParity({
    expectedSha: cliArgs.expectedSha,
    quietStdout: cliArgs.json,
  })
    .then((summary) => {
      if (cliArgs.json) {
        console.log(JSON.stringify(summary, null, 2));
      } else {
        console.log(
          [
            `[verify:pages] PASS — Live GitHub Pages matches local dist/sw.js & commit ${summary.matchedHeadSha}`,
            `  • Workflow Run: #${String(summary.workflowRunId)} (conclusion: ${summary.workflowConclusion}) — ${summary.workflowRunUrl}`,
            `  • Service Worker Parity: ${summary.localCacheName} === ${summary.remoteCacheName} (CDN attempts: ${String(summary.cdnAttempts)})`,
            `  • Pages URL: ${summary.pagesUrl}`,
          ].join('\n'),
        );
      }
    })
    .catch((err: unknown) => {
      const message = err instanceof Error ? err.message : String(err);
      console.error(`[verify:pages] FAILED: ${message}`);
      process.exit(1);
    });
}
