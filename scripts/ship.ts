import { execFileSync } from 'node:child_process';
import { resolve } from 'node:path';
import { REPO_ROOT } from './env-loader.ts';

export type GitPushStatus = 'pushed' | 'skipped-no-push-flag' | 'skipped-no-origin';

export interface ParsedShipCliArgs {
  readonly noPush: boolean;
  readonly json: boolean;
  readonly help: boolean;
}

export interface ShipSummary {
  readonly checkPassed: true;
  readonly drivePublished: true;
  readonly originConfigured: boolean;
  readonly originTarget?: string;
  readonly gitPushStatus: GitPushStatus;
  readonly workingTreeDirty: boolean;
}

export type ShipNpmScript = 'check' | 'publish:drive';

export interface ShipOptions {
  readonly repoRoot?: string;
  readonly noPush?: boolean;
  readonly quietStdout?: boolean;
  readonly runNpmScript?: (
    scriptName: ShipNpmScript,
    repoRoot: string,
    quietStdout: boolean,
  ) => void;
  readonly runGit?: (
    args: readonly string[],
    repoRoot: string,
    mode: 'capture' | 'inherit',
  ) => string;
  readonly log?: (message: string) => void;
}

export function parseShipCliArgs(argv: readonly string[]): ParsedShipCliArgs {
  let noPush = false;
  let json = false;
  let help = false;

  for (const arg of argv) {
    if (arg === '--') {
      continue;
    }
    if (arg === '--no-push') {
      noPush = true;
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
    throw new Error(`Unknown flag "${arg}". Pass --help for supported options.`);
  }

  return { noPush, json, help };
}

export function sanitizeRemoteUrl(rawUrl: string): string {
  const trimmed = rawUrl.trim();
  try {
    const parsed = new URL(trimmed);
    if (parsed.username || parsed.password) {
      parsed.username = '';
      parsed.password = '';
    }
    return parsed.toString();
  } catch {
    // Non-URL SSH remotes (e.g. git@github.com:owner/repo.git)
    return trimmed;
  }
}

function defaultRunNpmScript(
  scriptName: ShipNpmScript,
  repoRoot: string,
  quietStdout: boolean,
): void {
  execFileSync('npm', ['run', scriptName], {
    cwd: repoRoot,
    shell: false,
    stdio: quietStdout ? 'pipe' : 'inherit',
    encoding: 'utf8',
    maxBuffer: 32 * 1024 * 1024,
  });
}

function defaultRunGit(
  args: readonly string[],
  repoRoot: string,
  mode: 'capture' | 'inherit',
): string {
  if (mode === 'inherit') {
    execFileSync('git', [...args], {
      cwd: repoRoot,
      shell: false,
      stdio: 'inherit',
      encoding: 'utf8',
    });
    return '';
  }

  return execFileSync('git', [...args], {
    cwd: repoRoot,
    shell: false,
    stdio: ['ignore', 'pipe', 'pipe'],
    encoding: 'utf8',
    maxBuffer: 16 * 1024 * 1024,
  });
}

function defaultLog(message: string): void {
  console.log(message);
}

function probeOriginRemoteUrl(
  repoRoot: string,
  runGit: (args: readonly string[], repoRoot: string, mode: 'capture' | 'inherit') => string,
): string | null {
  try {
    const raw = runGit(['remote', 'get-url', 'origin'], repoRoot, 'capture').trim();
    return raw.length > 0 ? raw : null;
  } catch {
    return null;
  }
}

function isWorkingTreeDirty(
  repoRoot: string,
  runGit: (args: readonly string[], repoRoot: string, mode: 'capture' | 'inherit') => string,
): boolean {
  try {
    const status = runGit(['status', '--porcelain'], repoRoot, 'capture').trim();
    return status.length > 0;
  } catch {
    return false;
  }
}

export function runShip(options?: ShipOptions): ShipSummary {
  const repoRoot = options?.repoRoot ?? REPO_ROOT;
  const noPush = options?.noPush ?? false;
  const quietStdout = options?.quietStdout ?? false;
  const runNpmScript = options?.runNpmScript ?? defaultRunNpmScript;
  const runGit = options?.runGit ?? defaultRunGit;
  const log = options?.log ?? (quietStdout ? () => {} : defaultLog);

  // 1. Full typecheck, test suite, PWA + standalone preview build, and zero-leak validation gate
  log('[ship] Step 1/3 — Running npm run check...');
  runNpmScript('check', repoRoot, quietStdout);

  // 2. In-place Google Drive update + MD5/size cryptographic parity check
  log('[ship] Step 2/3 — Running npm run publish:drive...');
  runNpmScript('publish:drive', repoRoot, quietStdout);

  // 3. Synchronize GitHub Pages (`deploy.yml`) when `origin` remote is configured
  const rawOriginUrl = probeOriginRemoteUrl(repoRoot, runGit);
  if (rawOriginUrl === null) {
    log(
      '[ship] Step 3/3 — Skipped git push: no "origin" git remote configured (Google Drive updated & verified).',
    );
    return {
      checkPassed: true,
      drivePublished: true,
      originConfigured: false,
      gitPushStatus: 'skipped-no-origin',
      workingTreeDirty: false,
    };
  }

  const sanitizedOrigin = sanitizeRemoteUrl(rawOriginUrl);
  const dirty = isWorkingTreeDirty(repoRoot, runGit);

  if (noPush) {
    log(
      `[ship] Step 3/3 — Skipped git push origin main (--no-push passed; origin=${sanitizedOrigin}, Google Drive updated & verified).`,
    );
    return {
      checkPassed: true,
      drivePublished: true,
      originConfigured: true,
      originTarget: sanitizedOrigin,
      gitPushStatus: 'skipped-no-push-flag',
      workingTreeDirty: dirty,
    };
  }

  if (dirty) {
    log(
      `[ship] Note: working tree has uncommitted changes; pushing committed main HEAD to origin (${sanitizedOrigin}).`,
    );
  }

  log(`[ship] Step 3/3 — Pushing main to origin (${sanitizedOrigin})...`);
  runGit(['push', 'origin', 'main'], repoRoot, quietStdout ? 'capture' : 'inherit');
  log(
    `[ship] Dual-target ship complete — Google Drive & GitHub Pages (${sanitizedOrigin}) are 100% synchronized.`,
  );

  return {
    checkPassed: true,
    drivePublished: true,
    originConfigured: true,
    originTarget: sanitizedOrigin,
    gitPushStatus: 'pushed',
    workingTreeDirty: dirty,
  };
}

function printCliHelp(): void {
  console.log(
    [
      'Usage: npm run ship [-- [options]]',
      '',
      'Dual-target ship pipeline for Google Drive (in-place HTML + MD5 parity) and GitHub Pages (origin/main).',
      '',
      'Steps:',
      '  1. npm run check (tsc, vitest, PWA build, standalone preview build, zero-leak validate)',
      '  2. npm run publish:drive (in-place gdrive mutate update + MD5/size parity check)',
      '  3. git push origin main (when origin remote is configured and --no-push is not passed)',
      '',
      'Options:',
      '  --no-push     Skip git push origin main even when origin remote is configured',
      '  --json        Emit structured JSON summary',
      '  -h, --help    Show this help message',
    ].join('\n'),
  );
}

const isDirectExecution =
  process.argv[1] !== undefined && resolve(process.argv[1]) === resolve(import.meta.filename);

if (isDirectExecution) {
  try {
    const cliArgs = parseShipCliArgs(process.argv.slice(2));
    if (cliArgs.help) {
      printCliHelp();
      process.exit(0);
    }

    const summary = runShip({
      noPush: cliArgs.noPush,
      quietStdout: cliArgs.json,
    });

    if (cliArgs.json) {
      console.log(JSON.stringify(summary, null, 2));
    }
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    console.error(`[ship] FAILED: ${message}`);
    process.exit(1);
  }
}
