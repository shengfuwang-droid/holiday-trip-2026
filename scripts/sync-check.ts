import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { places, syncStateBaseline } from '../src/data/index.ts';
import {
  type VerificationGateSummary,
  createCliWorkspaceSyncClient,
  evaluateSyncCadence,
  formatCadenceBrief,
  formatChiefOfStaffSyncBrief,
  parseSyncCliArgs,
  runUpstreamSyncCheck,
} from '../src/sync/index.ts';
import type { SyncState } from '../src/types/index.ts';
import {
  type SecretsManifest,
  extractSecretsManifestFromVault,
  isBookingVaultPayload,
  isSyncState,
} from '../src/validation/index.ts';
import { REPO_ROOT } from './env-loader.ts';

function loadSyncStateFromDisk(syncStatePath: string): SyncState {
  if (!existsSync(syncStatePath)) {
    return syncStateBaseline;
  }
  const parsed: unknown = JSON.parse(readFileSync(syncStatePath, 'utf8'));
  if (!isSyncState(parsed)) {
    throw new Error(`Invalid SyncState schema in ${syncStatePath}`);
  }
  return parsed;
}

function loadOptionalLocalSecretsManifest(): SecretsManifest | undefined {
  const localSecretsPath = resolve(REPO_ROOT, 'data/vault.secrets.local.json');
  if (!existsSync(localSecretsPath)) {
    return undefined;
  }
  const parsed: unknown = JSON.parse(readFileSync(localSecretsPath, 'utf8'));
  if (!isBookingVaultPayload(parsed)) {
    return undefined;
  }
  return extractSecretsManifestFromVault(parsed);
}

function runVerificationGate(npmArgs: readonly string[], quietStdout: boolean): boolean {
  try {
    execFileSync('npm', npmArgs, {
      cwd: REPO_ROOT,
      stdio: quietStdout ? 'pipe' : 'inherit',
      encoding: 'utf8',
    });
    return true;
  } catch {
    return false;
  }
}

function printHelp(): void {
  console.log(
    [
      'Usage: npm run sync -- [options]',
      '',
      'Strictly read-only daily Master Google Doc sync check (through 2027-01-03).',
      '',
      'Options:',
      '  --dry-run               Poll upstream read-only without updating data/sync-state.json',
      '  --json                  Emit structured JSON report to stdout',
      '  --check-cadence         Evaluate Pacific day rollover, 18h staleness & 2027-01-03 horizon without polling',
      '  --redact                Redact confirmation codes, eTickets, rates & private URLs (default)',
      '  --no-redact             Disable redaction in local terminal inspection (blocked in CI)',
      '  --update-timestamp      Update lastCheckedAt when upstream is UNCHANGED (default)',
      '  --no-update-timestamp   Do not update lastCheckedAt when upstream is UNCHANGED',
      '  --max-age-hours <N>     Cadence freshness window in hours (default: 18)',
      '  --now <ISO>             Override evaluation timestamp (ISO-8601)',
      '  --skip-gates            Skip automatic npm run validate + npm run build on CHANGED',
      '  --publish-drive         Execute npm run ship (npm run check && npm run publish:drive) after sync check',
      '  -h, --help              Show this help message',
    ].join('\n'),
  );
}

async function main(): Promise<void> {
  const cliArgs = parseSyncCliArgs(process.argv.slice(2));
  if (cliArgs.help) {
    printHelp();
    return;
  }

  const syncStatePath = resolve(REPO_ROOT, 'data/sync-state.json');
  const cacheDir = resolve(REPO_ROOT, '.sync-cache');
  const baseline = loadSyncStateFromDisk(syncStatePath);

  if (cliArgs.checkCadenceOnly) {
    const cadence = evaluateSyncCadence(baseline, cliArgs.now ?? new Date(), {
      maxAgeHours: cliArgs.maxAgeHours,
    });
    if (cliArgs.json) {
      console.log(JSON.stringify(cadence, null, 2));
    } else {
      console.log(formatCadenceBrief(cadence));
    }
    return;
  }

  const secretsManifest = loadOptionalLocalSecretsManifest();
  const client = createCliWorkspaceSyncClient();

  const report = await runUpstreamSyncCheck({
    baseline,
    client,
    syncStatePath,
    cacheDir,
    knownPlaces: places,
    secretsManifest,
    dryRun: cliArgs.dryRun,
    updateTimestamp: cliArgs.updateTimestamp,
    redact: cliArgs.redact,
    now: cliArgs.now ?? new Date(),
    cadenceOptions: { maxAgeHours: cliArgs.maxAgeHours },
  });

  if (!report.hasChanges) {
    let shipPassed: boolean | undefined;
    if (cliArgs.publishDrive) {
      if (cliArgs.dryRun) {
        if (!cliArgs.json) {
          console.log('[sync:ship] Skipped npm run ship (--dry-run); run "npm run ship" to check and publish to Google Drive.');
        }
      } else {
        shipPassed = runVerificationGate(['run', 'ship'], cliArgs.json);
        if (!cliArgs.json) {
          console.log(`[sync:ship] npm run ship=${shipPassed ? 'PASSED' : 'FAILED'}`);
        }
      }
    }

    if (cliArgs.json) {
      console.log(
        JSON.stringify(
          shipPassed !== undefined ? { ...report, shipPassed } : report,
          null,
          2,
        ),
      );
    } else if (!cliArgs.publishDrive) {
      console.log(formatChiefOfStaffSyncBrief(report));
    } else {
      console.log(`\n${formatChiefOfStaffSyncBrief(report)}`);
    }

    if (shipPassed === false) {
      process.exit(1);
    }
    return;
  }

  // Upstream CHANGED: persist brief & report to gitignored .sync-cache, output brief, then run gates
  mkdirSync(cacheDir, { recursive: true });
  const initialBrief = formatChiefOfStaffSyncBrief(report);
  writeFileSync(resolve(cacheDir, 'latest-sync-brief.md'), `${initialBrief}\n`, 'utf8');
  writeFileSync(resolve(cacheDir, 'latest-sync-report.json'), `${JSON.stringify(report, null, 2)}\n`, 'utf8');

  if (!cliArgs.json) {
    console.log(initialBrief);
  }

  let gates: VerificationGateSummary = {
    executed: false,
    validatePassed: true,
    buildPassed: true,
  };
  let shipPassed: boolean | undefined;

  if (cliArgs.publishDrive && !cliArgs.dryRun) {
    shipPassed = runVerificationGate(['run', 'ship'], cliArgs.json);
    gates = {
      executed: true,
      validatePassed: shipPassed,
      buildPassed: shipPassed,
    };
    if (!cliArgs.json) {
      console.log(`\n[sync:ship] npm run ship=${shipPassed ? 'PASSED' : 'FAILED'}`);
    }
  } else if (!cliArgs.skipGates) {
    const buildPassed = runVerificationGate(['run', 'build'], cliArgs.json);
    const validatePassed = buildPassed
      ? runVerificationGate(['run', 'validate', '--', '--require-dist'], cliArgs.json)
      : false;
    gates = {
      executed: true,
      validatePassed,
      buildPassed,
    };

    if (!cliArgs.json) {
      console.log(
        `\n[sync:gates] build=${buildPassed ? 'PASSED' : 'FAILED'} | validate=${validatePassed ? 'PASSED' : 'FAILED'}`,
      );
      if (cliArgs.publishDrive && cliArgs.dryRun) {
        console.log(
          '[sync:ship] Skipped npm run ship (--dry-run); after ingesting upstream edits, run "npm run ship".',
        );
      }
    }
  }

  if (cliArgs.json) {
    console.log(
      JSON.stringify(
        {
          ...report,
          verificationGates: gates,
          ...(shipPassed !== undefined ? { shipPassed } : {}),
        },
        null,
        2,
      ),
    );
  }

  if (
    (gates.executed && (!gates.validatePassed || !gates.buildPassed)) ||
    shipPassed === false
  ) {
    process.exit(1);
  }
}

main().catch((err: unknown) => {
  const message = err instanceof Error ? err.message : String(err);
  console.error(`[sync] FAILED: ${message}`);
  process.exit(1);
});
