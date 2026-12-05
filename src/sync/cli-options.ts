export interface ParsedSyncCliArgs {
  readonly json: boolean;
  readonly dryRun: boolean;
  readonly checkCadenceOnly: boolean;
  readonly sentinel: boolean;
  readonly redact: boolean;
  readonly updateTimestamp: boolean;
  readonly skipGates: boolean;
  readonly publishDrive: boolean;
  readonly help: boolean;
  readonly maxAgeHours: number;
  readonly now?: string;
}

export type SyncCliOptions = ParsedSyncCliArgs;

export interface ParseSyncCliContext {
  readonly ciEnv?: boolean;
}

export function parseSyncCliArgs(
  argv: readonly string[],
  context?: ParseSyncCliContext,
): ParsedSyncCliArgs {
  let json = false;
  let dryRun = false;
  let checkCadenceOnly = false;
  let sentinel = false;
  let redact = true;
  let updateTimestamp = true;
  let skipGates = false;
  let publishDrive = false;
  let help = false;
  let maxAgeHours = 18;
  let now: string | undefined;

  let explicitNoRedact = false;
  let explicitUnredacted = false;
  let explicitUpdateTimestamp = false;

  const isCi = context?.ciEnv ?? process.env['GITHUB_ACTIONS'] === 'true';

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === undefined) {
      continue;
    }

    if (arg === '--') {
      continue;
    }
    if (arg === '--json') {
      json = true;
      continue;
    }
    if (arg === '--dry-run') {
      dryRun = true;
      continue;
    }
    if (arg === '--check-cadence') {
      checkCadenceOnly = true;
      continue;
    }
    if (arg === '--sentinel') {
      sentinel = true;
      continue;
    }
    if (arg === '--redact') {
      redact = true;
      continue;
    }
    if (arg === '--no-redact') {
      if (isCi) {
        throw new Error('--no-redact is forbidden in CI environments; secret redaction must remain active.');
      }
      explicitNoRedact = true;
      redact = false;
      continue;
    }
    if (arg === '--unredacted') {
      explicitUnredacted = true;
      continue;
    }
    if (arg === '--update-timestamp') {
      explicitUpdateTimestamp = true;
      updateTimestamp = true;
      continue;
    }
    if (arg === '--no-update-timestamp') {
      updateTimestamp = false;
      continue;
    }
    if (arg === '--skip-gates') {
      skipGates = true;
      continue;
    }
    if (arg === '--publish-drive') {
      publishDrive = true;
      continue;
    }
    if (arg === '--help' || arg === '-h') {
      help = true;
      continue;
    }
    if (arg === '--max-age-hours' || arg.startsWith('--max-age-hours=')) {
      const valStr = arg.includes('=') ? arg.slice('--max-age-hours='.length) : argv[++i];
      const parsed = Number(valStr);
      if (!valStr || !Number.isFinite(parsed) || parsed <= 0) {
        throw new Error(`Invalid --max-age-hours value: "${valStr ?? ''}"`);
      }
      maxAgeHours = parsed;
      continue;
    }
    if (arg === '--now' || arg.startsWith('--now=')) {
      const valStr = arg.includes('=') ? arg.slice('--now='.length) : argv[++i];
      if (!valStr || !Number.isFinite(Date.parse(valStr))) {
        throw new Error(`Invalid --now ISO timestamp: "${valStr ?? ''}"`);
      }
      now = valStr;
      continue;
    }

    throw new Error(`Unknown flag "${arg}". Pass --help for supported options.`);
  }

  if (sentinel) {
    if (checkCadenceOnly) {
      throw new Error(
        '--sentinel cannot be combined with --check-cadence; sentinel mode already evaluates cadence before polling.',
      );
    }
    if (publishDrive) {
      throw new Error(
        '--sentinel cannot be combined with --publish-drive; sentinel polls are strictly read-only and must complete semantic ingestion before running npm run ship.',
      );
    }
    if (explicitNoRedact || explicitUnredacted || !redact) {
      throw new Error(
        '--sentinel cannot be combined with --no-redact or --unredacted; sentinel polls must keep secret redaction active.',
      );
    }
    if (explicitUpdateTimestamp) {
      throw new Error(
        '--sentinel cannot be combined with --update-timestamp; sentinel polls must never mutate data/sync-state.json.',
      );
    }
    updateTimestamp = false;
    skipGates = true;
    redact = true;
  } else if (explicitUnredacted) {
    throw new Error('Unknown flag "--unredacted". Pass --help for supported options.');
  }

  return {
    json,
    dryRun,
    checkCadenceOnly,
    sentinel,
    redact,
    updateTimestamp,
    skipGates,
    publishDrive,
    help,
    maxAgeHours,
    ...(now ? { now } : {}),
  };
}
