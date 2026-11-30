import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { REPO_ROOT } from '../scripts/env-loader.ts';
import { parseShipCliArgs, runShip, sanitizeRemoteUrl } from '../scripts/ship.ts';

describe('Dual-Target Ship Pipeline (scripts/ship.ts)', () => {
  it('wires package.json "ship" to tsx scripts/ship.ts and "check" to tsc + vitest + builds + validate', () => {
    const pkgRaw = JSON.parse(readFileSync(resolve(REPO_ROOT, 'package.json'), 'utf8')) as {
      readonly scripts?: Record<string, string>;
    };
    const scripts = pkgRaw.scripts ?? {};
    expect(scripts['ship']).toBe('tsx scripts/ship.ts');
    expect(scripts['check']).toContain('tsc --noEmit');
    expect(scripts['check']).toContain('npm test');
    expect(scripts['check']).toContain('npm run build');
    expect(scripts['check']).toContain('npm run build:preview');
    expect(scripts['check']).toContain('--require-dist');
    expect(scripts['check']).toContain('--require-preview');
  });

  it('parses --no-push, --json, and --help CLI flags and rejects unknown flags', () => {
    expect(parseShipCliArgs([])).toEqual({
      noPush: false,
      json: false,
      help: false,
    });
    expect(parseShipCliArgs(['--', '--no-push', '--json'])).toEqual({
      noPush: true,
      json: true,
      help: false,
    });
    expect(parseShipCliArgs(['-h'])).toEqual({
      noPush: false,
      json: false,
      help: true,
    });
    expect(() => parseShipCliArgs(['--force'])).toThrow(/Unknown flag/);
  });

  it('strips embedded credentials from HTTPS git remote URLs while preserving SSH/HTTPS paths', () => {
    expect(
      sanitizeRemoteUrl('https://x-access-token:secret123@github.com/shengfuwang-droid/holiday-trip-2026.git'),
    ).toBe('https://github.com/shengfuwang-droid/holiday-trip-2026.git');
    expect(sanitizeRemoteUrl('git@github.com:shengfuwang-droid/holiday-trip-2026.git')).toBe(
      'git@github.com:shengfuwang-droid/holiday-trip-2026.git',
    );
  });

  it('executes check -> publish:drive -> git push origin main in strict order when origin is configured', () => {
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
      'npm:check',
      'npm:publish:drive',
      'git:capture:remote get-url origin',
      'git:capture:status --porcelain',
      'git:inherit:push origin main',
    ]);
    expect(summary).toEqual({
      checkPassed: true,
      drivePublished: true,
      originConfigured: true,
      originTarget: 'https://github.com/shengfuwang-droid/holiday-trip-2026.git',
      gitPushStatus: 'pushed',
      workingTreeDirty: false,
    });
    expect(logs.some((line) => line.includes('100% synchronized'))).toBe(true);
  });

  it('skips git push with a clear note when --no-push is passed even if origin is configured', () => {
    const gitCalls: string[][] = [];
    const logs: string[] = [];

    const summary = runShip({
      repoRoot: '/tmp/synthetic-repo',
      noPush: true,
      runNpmScript: () => {},
      runGit: (args) => {
        gitCalls.push([...args]);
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

    expect(gitCalls).toEqual([
      ['remote', 'get-url', 'origin'],
      ['status', '--porcelain'],
    ]);
    expect(summary.gitPushStatus).toBe('skipped-no-push-flag');
    expect(summary.originConfigured).toBe(true);
    expect(summary.workingTreeDirty).toBe(true);
    expect(logs.some((line) => line.includes('--no-push passed'))).toBe(true);
  });

  it('skips git push gracefully when no origin git remote is configured', () => {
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
      'npm:check',
      'npm:publish:drive',
      'git:remote get-url origin',
    ]);
    expect(summary).toEqual({
      checkPassed: true,
      drivePublished: true,
      originConfigured: false,
      gitPushStatus: 'skipped-no-origin',
      workingTreeDirty: false,
    });
    expect(logs.some((line) => line.includes('no "origin" git remote configured'))).toBe(true);
  });

  it('aborts immediately without touching Google Drive or git push when npm run check fails', () => {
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
          return '';
        },
        log: () => {},
      }),
    ).toThrow(/check failed/);

    expect(events).toEqual(['npm:check']);
  });
});
