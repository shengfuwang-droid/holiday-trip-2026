import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import {
  DEFAULT_GITHUB_PAGES_URL,
  DEFAULT_GITHUB_REPO_SLUG,
  EXPECTED_PAGES_HTML_TITLE,
  PAGES_OUT_OF_SYNC_BANNER,
  PagesOutOfSyncError,
  extractSwCacheName,
  parseVerifyPagesCliArgs,
  verifyPagesParity,
} from '../scripts/verify-pages.ts';

const tempDirs: string[] = [];

function createSyntheticRepoWithSw(swContent?: string): string {
  const dir = mkdtempSync(join(tmpdir(), 'holiday-verify-pages-'));
  tempDirs.push(dir);
  if (swContent !== undefined) {
    const distDir = join(dir, 'dist');
    mkdirSync(distDir, { recursive: true });
    writeFileSync(join(distDir, 'sw.js'), swContent, 'utf8');
  }
  return dir;
}

afterEach(() => {
  while (tempDirs.length > 0) {
    const dir = tempDirs.pop();
    if (dir !== undefined) {
      rmSync(dir, { recursive: true, force: true });
    }
  }
});

describe('GitHub Pages Live Parity Gate (scripts/verify-pages.ts)', () => {
  it('expects the updated Wang Family Trip 2026 HTML title on live GitHub Pages', () => {
    expect(EXPECTED_PAGES_HTML_TITLE).toBe('<title>Wang Family Trip 2026</title>');
  });

  it('parses --sha, --sha=<sha>, --json, and -h/--help CLI flags and rejects invalid inputs', () => {
    expect(parseVerifyPagesCliArgs([])).toEqual({
      json: false,
      help: false,
    });
    expect(parseVerifyPagesCliArgs(['--', '--sha', '2b40de96bacff13a2db5dce6e318942d0085b561', '--json'])).toEqual({
      expectedSha: '2b40de96bacff13a2db5dce6e318942d0085b561',
      json: true,
      help: false,
    });
    expect(parseVerifyPagesCliArgs(['--sha=6df56cb'])).toEqual({
      expectedSha: '6df56cb',
      json: false,
      help: false,
    });
    expect(parseVerifyPagesCliArgs(['-h'])).toEqual({
      json: false,
      help: true,
    });

    expect(() => parseVerifyPagesCliArgs(['--sha'])).toThrow(/requires a git commit SHA/);
    expect(() => parseVerifyPagesCliArgs(['--sha', 'not-a-hex-sha!'])).toThrow(/Invalid commit SHA/);
    expect(() => parseVerifyPagesCliArgs(['--unknown'])).toThrow(/Unknown flag/);
  });

  it('extracts CACHE_NAME ("holiday-trip-pwa-v1-<hex>") from Service Worker source and returns null when absent', () => {
    expect(
      extractSwCacheName(
        'const CACHE_VERSION = "6b4dcec5907b";\nconst CACHE_NAME = "holiday-trip-pwa-v1-6b4dcec5907b";\n',
      ),
    ).toBe('holiday-trip-pwa-v1-6b4dcec5907b');
    expect(
      extractSwCacheName("const CACHE_NAME = 'holiday-trip-pwa-v1-a1b2c3d4e5f6';"),
    ).toBe('holiday-trip-pwa-v1-a1b2c3d4e5f6');
    expect(extractSwCacheName('const CACHE_NAME = "unrelated-cache-v1";')).toBeNull();
    expect(extractSwCacheName('/* empty sw */')).toBeNull();
  });

  it('throws PagesOutOfSyncError when dist/sw.js is missing or lacks a valid CACHE_NAME', async () => {
    const emptyRepo = createSyntheticRepoWithSw();
    await expect(
      verifyPagesParity({
        repoRoot: emptyRepo,
        expectedSha: '2b40de96bacff13a2db5dce6e318942d0085b561',
        log: () => {},
      }),
    ).rejects.toMatchObject({
      name: 'PagesOutOfSyncError',
      reason: 'missing-local-sw',
    });

    const malformedRepo = createSyntheticRepoWithSw('self.addEventListener("fetch", () => {});');
    await expect(
      verifyPagesParity({
        repoRoot: malformedRepo,
        expectedSha: '2b40de96bacff13a2db5dce6e318942d0085b561',
        log: () => {},
      }),
    ).rejects.toMatchObject({
      name: 'PagesOutOfSyncError',
      reason: 'missing-local-cache-name',
    });
  });

  it('verifies end-to-end workflow registration poll -> in_progress watch -> Fastly CDN retry -> CACHE_NAME parity', async () => {
    const headSha = '9f8e7d6c5b4a3f2e1d0c9b8a7f6e5d4c3b2a1098';
    const localSw = 'const CACHE_NAME = "holiday-trip-pwa-v1-feedbeef1234";\n';
    const staleSw = 'const CACHE_NAME = "holiday-trip-pwa-v1-000000000000";\n';
    const repoDir = createSyntheticRepoWithSw(localSw);

    const ghCalls: string[] = [];
    const sleepCalls: number[] = [];
    let runListPollCount = 0;
    let watchedRun = false;
    let swFetchCount = 0;

    const summary = await verifyPagesParity({
      repoRoot: repoDir,
      runGit: (args) => {
        expect(args).toEqual(['rev-parse', 'HEAD']);
        return `${headSha}\n`;
      },
      runGh: (args, _cwd, mode) => {
        ghCalls.push(`${mode}:${args.join(' ')}`);
        if (args[0] === 'run' && args[1] === 'list') {
          runListPollCount += 1;
          if (runListPollCount === 1) {
            // Push trigger not registered yet on first poll
            return JSON.stringify([
              {
                databaseId: 46488483564,
                headSha: '2b40de96bacff13a2db5dce6e318942d0085b561',
                status: 'completed',
                conclusion: 'success',
                url: 'https://github.com/shengfuwang-droid/holiday-trip-2026/actions/runs/46488483564',
              },
            ]);
          }
          if (!watchedRun) {
            return JSON.stringify([
              {
                databaseId: 46499999001,
                headSha,
                status: 'in_progress',
                conclusion: null,
                url: 'https://github.com/shengfuwang-droid/holiday-trip-2026/actions/runs/46499999001',
              },
            ]);
          }
          return JSON.stringify([
            {
              databaseId: 46499999001,
              headSha,
              status: 'completed',
              conclusion: 'success',
              url: 'https://github.com/shengfuwang-droid/holiday-trip-2026/actions/runs/46499999001',
            },
          ]);
        }
        if (args[0] === 'run' && args[1] === 'watch') {
          watchedRun = true;
          return '';
        }
        throw new Error(`Unexpected gh invocation: ${args.join(' ')}`);
      },
      fetchText: async (url) => {
        if (url === DEFAULT_GITHUB_PAGES_URL) {
          return {
            status: 200,
            body: `<!doctype html><html><head>${EXPECTED_PAGES_HTML_TITLE}</head><body></body></html>`,
          };
        }
        if (url === `${DEFAULT_GITHUB_PAGES_URL}sw.js`) {
          swFetchCount += 1;
          // Simulate Fastly edge serving previous CACHE_NAME on attempt 1 before purging on attempt 2
          return {
            status: 200,
            body: swFetchCount === 1 ? staleSw : localSw,
          };
        }
        throw new Error(`Unexpected URL: ${url}`);
      },
      sleepMs: async (ms) => {
        sleepCalls.push(ms);
      },
      maxWaitMs: 15_000,
      cdnMaxAttempts: 4,
      log: () => {},
    });

    expect(summary).toEqual({
      expectedSha: headSha,
      matchedHeadSha: headSha,
      repoSlug: DEFAULT_GITHUB_REPO_SLUG,
      pagesUrl: DEFAULT_GITHUB_PAGES_URL,
      workflowRunId: 46499999001,
      workflowRunUrl:
        'https://github.com/shengfuwang-droid/holiday-trip-2026/actions/runs/46499999001',
      workflowConclusion: 'success',
      localCacheName: 'holiday-trip-pwa-v1-feedbeef1234',
      remoteCacheName: 'holiday-trip-pwa-v1-feedbeef1234',
      cdnAttempts: 2,
    });
    expect(ghCalls).toEqual([
      'capture:run list -R shengfuwang-droid/holiday-trip-2026 --workflow=deploy.yml --branch=main --limit 10 --json databaseId,headSha,status,conclusion,url',
      'capture:run list -R shengfuwang-droid/holiday-trip-2026 --workflow=deploy.yml --branch=main --limit 10 --json databaseId,headSha,status,conclusion,url',
      'inherit:run watch 46499999001 -R shengfuwang-droid/holiday-trip-2026 --exit-status',
      'capture:run list -R shengfuwang-droid/holiday-trip-2026 --workflow=deploy.yml --branch=main --limit 10 --json databaseId,headSha,status,conclusion,url',
    ]);
    expect(sleepCalls).toEqual([3000, 5000]);
  });

  it('throws PagesOutOfSyncError with run URL when deploy.yml workflow fails or never appears', async () => {
    const headSha = '1111222233334444555566667777888899990000';
    const repoDir = createSyntheticRepoWithSw(
      'const CACHE_NAME = "holiday-trip-pwa-v1-6b4dcec5907b";',
    );
    const failedRunUrl =
      'https://github.com/shengfuwang-droid/holiday-trip-2026/actions/runs/46499999002';

    await expect(
      verifyPagesParity({
        repoRoot: repoDir,
        expectedSha: headSha,
        runGh: (args) => {
          if (args[1] === 'watch') {
            throw new Error('gh run watch exited with code 1');
          }
          return JSON.stringify([
            {
              databaseId: 46499999002,
              headSha,
              status: 'completed',
              conclusion: 'failure',
              url: failedRunUrl,
            },
          ]);
        },
        fetchText: async () => ({ status: 200, body: '' }),
        sleepMs: async () => {},
        log: () => {},
      }),
    ).rejects.toSatisfy((err: unknown) => {
      return (
        err instanceof PagesOutOfSyncError &&
        err.reason === 'workflow-run-failed' &&
        err.workflowRunUrl === failedRunUrl &&
        err.message.includes(PAGES_OUT_OF_SYNC_BANNER) &&
        err.message.includes(failedRunUrl)
      );
    });

    await expect(
      verifyPagesParity({
        repoRoot: repoDir,
        expectedSha: headSha,
        runGh: () => JSON.stringify([]),
        fetchText: async () => ({ status: 200, body: '' }),
        sleepMs: async () => {},
        maxWaitMs: 6_000,
        log: () => {},
      }),
    ).rejects.toMatchObject({
      name: 'PagesOutOfSyncError',
      reason: 'workflow-run-not-found',
    });
  });

  it('throws PagesOutOfSyncError when live sw.js CACHE_NAME or HTML title remains mismatched across CDN retries', async () => {
    const headSha = 'aaaabbbbccccddddeeeeffff0000111122223333';
    const repoDir = createSyntheticRepoWithSw(
      'const CACHE_NAME = "holiday-trip-pwa-v1-aaaaaaaaaaaa";',
    );

    await expect(
      verifyPagesParity({
        repoRoot: repoDir,
        expectedSha: headSha,
        runGh: () =>
          JSON.stringify([
            {
              databaseId: 46499999003,
              headSha,
              status: 'completed',
              conclusion: 'success',
              url: 'https://github.com/shengfuwang-droid/holiday-trip-2026/actions/runs/46499999003',
            },
          ]),
        fetchText: async (url) => {
          if (url.endsWith('sw.js')) {
            return {
              status: 200,
              body: 'const CACHE_NAME = "holiday-trip-pwa-v1-bbbbbbbbbbbb";',
            };
          }
          return {
            status: 200,
            body: `<html><head>${EXPECTED_PAGES_HTML_TITLE}</head></html>`,
          };
        },
        sleepMs: async () => {},
        cdnMaxAttempts: 3,
        log: () => {},
      }),
    ).rejects.toMatchObject({
      name: 'PagesOutOfSyncError',
      reason: 'cache-name-mismatch',
      localCacheName: 'holiday-trip-pwa-v1-aaaaaaaaaaaa',
      remoteCacheName: 'holiday-trip-pwa-v1-bbbbbbbbbbbb',
    });
  });
});
