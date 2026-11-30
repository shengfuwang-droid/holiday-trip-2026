import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { REPO_ROOT } from '../scripts/env-loader.ts';
import {
  ShipDirtyWorkingTreeError,
  parseShipCliArgs,
  runShip,
  sanitizeRemoteUrl,
} from '../scripts/ship.ts';
import { evaluateSyncPublishPreflight } from '../scripts/sync-check.ts';
import { isPlainObject } from '../src/validation/index.ts';

describe('Dual-Target 4-Step Ship Pipeline (scripts/ship.ts)', () => {
  it('wires package.json "ship", "verify:drive", "verify:pages", and "check" scripts', () => {
    const pkgParsed: unknown = JSON.parse(readFileSync(resolve(REPO_ROOT, 'package.json'), 'utf8'));
    expect(isPlainObject(pkgParsed)).toBe(true);
    if (!isPlainObject(pkgParsed)) {
      return;
    }
    const rawScripts = pkgParsed['scripts'];
    expect(isPlainObject(rawScripts)).toBe(true);
    if (!isPlainObject(rawScripts)) {
      return;
    }

    expect(rawScripts['ship']).toBe('tsx scripts/ship.ts');
    expect(rawScripts['verify:drive']).toBe('tsx scripts/publish-drive.ts --verify-only');
    expect(rawScripts['verify:pages']).toBe('tsx scripts/verify-pages.ts');
    expect(rawScripts['check']).toContain('tsc --noEmit');
    expect(rawScripts['check']).toContain('npm test');
    expect(rawScripts['check']).toContain('npm run build');
    expect(rawScripts['check']).toContain('npm run build:preview');
    expect(rawScripts['check']).toContain('--require-dist');
    expect(rawScripts['check']).toContain('--require-preview');
  });

  it('parses --no-push, --allow-dirty, --skip-pages-verify, --json, and --help CLI flags and rejects unknown flags', () => {
    expect(parseShipCliArgs([])).toEqual({
      noPush: false,
      allowDirty: false,
      skipPagesVerify: false,
      json: false,
      help: false,
    });
    expect(
      parseShipCliArgs(['--', '--no-push', '--allow-dirty', '--skip-pages-verify', '--json']),
    ).toEqual({
      noPush: true,
      allowDirty: true,
      skipPagesVerify: true,
      json: true,
      help: false,
    });
    expect(parseShipCliArgs(['-h'])).toEqual({
      noPush: false,
      allowDirty: false,
      skipPagesVerify: false,
      json: false,
      help: true,
    });
    expect(() => parseShipCliArgs(['--force'])).toThrow(/Unknown flag/);
  });

  it('strips embedded credentials from HTTPS git remote URLs while preserving SSH/HTTPS paths', () => {
    expect(
      sanitizeRemoteUrl(
        'https://x-access-token:secret123@github.com/shengfuwang-droid/holiday-trip-2026.git',
      ),
    ).toBe('https://github.com/shengfuwang-droid/holiday-trip-2026.git');
    expect(sanitizeRemoteUrl('git@github.com:shengfuwang-droid/holiday-trip-2026.git')).toBe(
      'git@github.com:shengfuwang-droid/holiday-trip-2026.git',
    );
  });

  it('executes preflight -> check -> publish:drive -> git push origin main -> verify:pages in strict 4-step order', () => {
    const events: string[] = [];
    const logs: string[] = [];

    const summary = runShip({
      repoRoot: '/tmp/synthetic-repo',
      runNpmScript: (scriptName) => {
        events.push(`npm:${scriptName}`);
      },
      runGit: (args, _cwd, mode) => {
        events.push(`git:${mode}:${args.join(' ')}`);
        if (args[0] === 'remote' && args[1] === 'get-url') {
          return 'https://github.com/shengfuwang-droid/holiday-trip-2026.git\n';
        }
        if (args[0] === 'status') {
          return '';
        }
        return '';
      },
      log: (msg) => logs.push(msg),
    });

    expect(events).toEqual([
      'git:capture:remote get-url origin',
      'git:capture:status --porcelain',
      'npm:check',
      'npm:publish:drive',
      'git:inherit:push origin main',
      'npm:verify:pages',
    ]);
    expect(summary).toEqual({
      checkPassed: true,
      drivePublished: true,
      originConfigured: true,
      originTarget: 'https://github.com/shengfuwang-droid/holiday-trip-2026.git',
      gitPushStatus: 'pushed',
      workingTreeDirty: false,
      pagesVerified: true,
    });
    expect(logs.some((line) => line.includes('100% synchronized & verified'))).toBe(true);
  });

  it('throws preflight ShipDirtyWorkingTreeError BEFORE npm:check, npm:publish:drive, or git push when working tree is dirty', () => {
    const events: string[] = [];

    expect(() =>
      runShip({
        repoRoot: '/tmp/synthetic-repo',
        runNpmScript: (scriptName) => {
          events.push(`npm:${scriptName}`);
        },
        runGit: (args, _cwd, mode) => {
          events.push(`git:${mode}:${args.join(' ')}`);
          if (args[0] === 'remote' && args[1] === 'get-url') {
            return 'https://github.com/shengfuwang-droid/holiday-trip-2026.git\n';
          }
          if (args[0] === 'status') {
            return ' M data/sync-state.json\n';
          }
          return '';
        },
        log: () => {},
      }),
    ).toThrow(ShipDirtyWorkingTreeError);

    // Zero check, Google Drive mutation, git push, or verify:pages calls executed!
    expect(events).toEqual([
      'git:capture:remote get-url origin',
      'git:capture:status --porcelain',
    ]);
  });

  it('supports --allow-dirty override and --skip-pages-verify flag explicitly', () => {
    const eventsAllowDirty: string[] = [];
    const allowDirtySummary = runShip({
      repoRoot: '/tmp/synthetic-repo',
      allowDirty: true,
      runNpmScript: (scriptName) => {
        eventsAllowDirty.push(`npm:${scriptName}`);
      },
      runGit: (args, _cwd, mode) => {
        eventsAllowDirty.push(`git:${mode}:${args.join(' ')}`);
        if (args[0] === 'remote') {
          return 'https://github.com/shengfuwang-droid/holiday-trip-2026.git\n';
        }
        if (args[0] === 'status') {
          return ' M README.md\n';
        }
        return '';
      },
      log: () => {},
    });

    expect(eventsAllowDirty).toEqual([
      'git:capture:remote get-url origin',
      'git:capture:status --porcelain',
      'npm:check',
      'npm:publish:drive',
      'git:inherit:push origin main',
      'npm:verify:pages',
    ]);
    expect(allowDirtySummary.workingTreeDirty).toBe(true);
    expect(allowDirtySummary.pagesVerified).toBe(true);

    const eventsSkipPages: string[] = [];
    const skipPagesSummary = runShip({
      repoRoot: '/tmp/synthetic-repo',
      skipPagesVerify: true,
      runNpmScript: (scriptName) => {
        eventsSkipPages.push(`npm:${scriptName}`);
      },
      runGit: (args, _cwd, mode) => {
        eventsSkipPages.push(`git:${mode}:${args.join(' ')}`);
        if (args[0] === 'remote') {
          return 'https://github.com/shengfuwang-droid/holiday-trip-2026.git\n';
        }
        return '';
      },
      log: () => {},
    });

    expect(eventsSkipPages).toEqual([
      'git:capture:remote get-url origin',
      'git:capture:status --porcelain',
      'npm:check',
      'npm:publish:drive',
      'git:inherit:push origin main',
    ]);
    expect(skipPagesSummary.gitPushStatus).toBe('pushed');
    expect(skipPagesSummary.pagesVerified).toBe(false);
  });

  it('allows --no-push on a dirty working tree without throwing and sets pagesVerified: false', () => {
    const events: string[] = [];
    const logs: string[] = [];

    const summary = runShip({
      repoRoot: '/tmp/synthetic-repo',
      noPush: true,
      runNpmScript: (scriptName) => {
        events.push(`npm:${scriptName}`);
      },
      runGit: (args) => {
        events.push(`git:${args.join(' ')}`);
        if (args[0] === 'remote') {
          return 'https://github.com/shengfuwang-droid/holiday-trip-2026.git\n';
        }
        if (args[0] === 'status') {
          return ' M src/data/places-vegas.ts\n';
        }
        return '';
      },
      log: (msg) => logs.push(msg),
    });

    expect(events).toEqual([
      'git:remote get-url origin',
      'git:status --porcelain',
      'npm:check',
      'npm:publish:drive',
    ]);
    expect(summary).toEqual({
      checkPassed: true,
      drivePublished: true,
      originConfigured: true,
      originTarget: 'https://github.com/shengfuwang-droid/holiday-trip-2026.git',
      gitPushStatus: 'skipped-no-push-flag',
      workingTreeDirty: true,
      pagesVerified: false,
    });
    expect(logs.some((line) => line.includes('--no-push passed'))).toBe(true);
  });

  it('skips git push & verify:pages gracefully when no origin git remote is configured', () => {
    const events: string[] = [];
    const logs: string[] = [];

    const summary = runShip({
      repoRoot: '/tmp/unlinked-repo',
      runNpmScript: (scriptName) => {
        events.push(`npm:${scriptName}`);
      },
      runGit: (args) => {
        events.push(`git:${args.join(' ')}`);
        throw new Error('error: No such remote "origin"');
      },
      log: (msg) => logs.push(msg),
    });

    expect(events).toEqual([
      'git:remote get-url origin',
      'npm:check',
      'npm:publish:drive',
    ]);
    expect(summary).toEqual({
      checkPassed: true,
      drivePublished: true,
      originConfigured: false,
      gitPushStatus: 'skipped-no-origin',
      workingTreeDirty: false,
      pagesVerified: false,
    });
    expect(logs.some((line) => line.includes('no "origin" git remote configured'))).toBe(true);
  });

  it('aborts immediately without touching Google Drive, git push, or verify:pages when npm run check fails', () => {
    const events: string[] = [];

    expect(() =>
      runShip({
        repoRoot: '/tmp/synthetic-repo',
        runNpmScript: (scriptName) => {
          events.push(`npm:${scriptName}`);
          if (scriptName === 'check') {
            throw new Error('check failed');
          }
        },
        runGit: (args) => {
          events.push(`git:${args.join(' ')}`);
          if (args[0] === 'remote') {
            return 'https://github.com/shengfuwang-droid/holiday-trip-2026.git\n';
          }
          return '';
        },
        log: () => {},
      }),
    ).toThrow(/check failed/);

    expect(events).toEqual([
      'git:remote get-url origin',
      'git:status --porcelain',
      'npm:check',
    ]);
  });

  it('blocks sync-check --publish-drive with clear commit guidance when data/sync-state.json is dirty and origin is configured', () => {
    const blocked = evaluateSyncPublishPreflight('/tmp/synthetic-repo', (args) => {
      if (args[0] === 'remote') {
        return 'https://github.com/shengfuwang-droid/holiday-trip-2026.git\n';
      }
      if (args[0] === 'status') {
        return ' M data/sync-state.json\n';
      }
      return '';
    });

    expect(blocked.blocked).toBe(true);
    expect(blocked.syncStateDirty).toBe(true);
    expect(blocked.guidance).toContain('Commit data/sync-state.json');
    expect(blocked.guidance).toContain('--no-push');

    const clean = evaluateSyncPublishPreflight('/tmp/synthetic-repo', (args) => {
      if (args[0] === 'remote') {
        return 'https://github.com/shengfuwang-droid/holiday-trip-2026.git\n';
      }
      return '';
    });
    expect(clean.blocked).toBe(false);
  });
});
