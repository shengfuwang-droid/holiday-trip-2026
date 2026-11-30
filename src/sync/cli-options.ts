export interface ParsedSyncCliArgs {
  readonly json: boolean;
  readonly dryRun: boolean;
  readonly checkCadenceOnly: boolean;
  readonly redact: boolean;
  readonly updateTimestamp: boolean;
  readonly skipGates: boolean;
  readonly publishDrive: boolean;
  readonly help: boolean;
  readonly maxAgeHours: number;
  readonly now?: string;
}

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
  let redact = true;
  let updateTimestamp = true;
  let skipGates = false;
  let publishDrive = false;
  let help = false;
  let maxAgeHours = 18;
  let now: string | undefined;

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
    if (arg === '--redact') {
      redact = true;
      continue;
    }
    if (arg === '--no-redact') {
      if (isCi) {
        throw new Error('--no-redact is forbidden in CI environments; secret redaction must remain active.');
      }
      redact = false;
      continue;
    }
    if (arg === '--update-timestamp') {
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

  return {
    json,
    dryRun,
    checkCadenceOnly,
    redact,
    updateTimestamp,
    skipGates,
    publishDrive,
    help,
    maxAgeHours,
    ...(now ? { now } : {}),
  };
}
