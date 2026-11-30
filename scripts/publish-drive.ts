import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { copyFileSync, existsSync, readFileSync, statSync } from 'node:fs';
import { basename, resolve } from 'node:path';
import {
  COMPANION_SMOKE_FREE_DOC_ID_SHA256,
  MASTER_DOC_ID_SHA256,
  hashSyncDocId,
} from '../src/sync/index.ts';
import {
  type SecretsManifest,
  extractSecretsManifestFromVault,
  parseBookingVaultPayload,
  scanForSecretLeaks,
} from '../src/validation/index.ts';
import {
  REPO_ROOT,
  loadCompanionDocIdFromEnv,
  loadDrivePreviewFileIdFromEnv,
  loadMasterDocIdFromEnv,
} from './env-loader.ts';

export const STAGED_DRIVE_HTML_FILENAME = 'Holiday_Trip_Companion.html';
export const DEFAULT_STAGED_DRIVE_HTML_PATH = `/tmp/${STAGED_DRIVE_HTML_FILENAME}`;

const PLACEHOLDER_TOKENS: ReadonlySet<string> = new Set([
  'drive-preview-file-id-from-env',
  'master-doc-id-from-env',
  'companion-doc-id-from-env',
  'change-me',
]);

// SHA-256 hex digests of superseded upstream Google Docs that must never be overwritten.
const SUPERSEDED_UPSTREAM_DOC_SHA256_SET: ReadonlySet<string> = new Set([
  'b32716202b349dd0ce3bbafbbf5fd1be916cc768ebb9c2dc8ace23e0ad78e1bc',
  'c5e397556b9e3b8d633fefd60faf327dfbbd21c0c65cca86259e34d5d67a2c28',
  '559bcbd42f819c98f2b99c23b2f36f144b21b300716f02d8803fe2c7d3795401',
  '8525aae46d625989794b453da94427d68d6c18d7351326f1a70f9b72979c8dc9',
  'c4485161cd41394c96975ea73f033e803187335111145906ab6b358c3013f11f',
]);

export type DrivePublishViolationReason =
  | 'missing-drive-file-id'
  | 'placeholder-or-invalid-drive-file-id'
  | 'matches-master-doc-id'
  | 'matches-companion-doc-id'
  | 'matches-restricted-upstream-doc-digest'
  | 'invalid-staged-html-path';

export class DrivePublishTargetError extends Error {
  override readonly name = 'DrivePublishTargetError';
  readonly reason: DrivePublishViolationReason;

  constructor(reason: DrivePublishViolationReason, detail: string) {
    super(`[DrivePublishTargetError:${reason}] ${detail}`);
    this.reason = reason;
  }
}

export interface DriveTargetCheckInput {
  readonly drivePreviewFileId: string | null | undefined;
  readonly masterDocId?: string | null;
  readonly companionDocId?: string | null;
}

export function assertSafeDrivePublishTarget(input: DriveTargetCheckInput): string {
  const rawTarget = input.drivePreviewFileId?.trim() ?? '';
  if (rawTarget.length === 0) {
    throw new DrivePublishTargetError(
      'missing-drive-file-id',
      'DRIVE_PREVIEW_FILE_ID is missing or empty. Configure DRIVE_PREVIEW_FILE_ID in gitignored .env first.',
    );
  }

  const trimmedMaster = input.masterDocId?.trim() ?? '';
  if (
    (trimmedMaster.length > 0 && rawTarget === trimmedMaster) ||
    hashSyncDocId(rawTarget) === MASTER_DOC_ID_SHA256
  ) {
    throw new DrivePublishTargetError(
      'matches-master-doc-id',
      'CRITICAL: DRIVE_PREVIEW_FILE_ID equals MASTER_DOC_ID! Refusing to mutate the strictly read-only Master Itinerary Google Doc.',
    );
  }

  const trimmedCompanion = input.companionDocId?.trim() ?? '';
  if (
    (trimmedCompanion.length > 0 && rawTarget === trimmedCompanion) ||
    hashSyncDocId(rawTarget) === COMPANION_SMOKE_FREE_DOC_ID_SHA256
  ) {
    throw new DrivePublishTargetError(
      'matches-companion-doc-id',
      'CRITICAL: DRIVE_PREVIEW_FILE_ID equals COMPANION_DOC_ID! Refusing to mutate the strictly read-only Companion Smoke-Free Route Google Doc.',
    );
  }

  const rawDigestHex = createHash('sha256').update(rawTarget, 'utf8').digest('hex');
  if (SUPERSEDED_UPSTREAM_DOC_SHA256_SET.has(rawDigestHex)) {
    throw new DrivePublishTargetError(
      'matches-restricted-upstream-doc-digest',
      'CRITICAL: DRIVE_PREVIEW_FILE_ID matches an upstream Google Doc digest! Refusing to mutate.',
    );
  }

  if (
    PLACEHOLDER_TOKENS.has(rawTarget) ||
    rawTarget.startsWith('env:') ||
    rawTarget.startsWith('sha256:') ||
    rawTarget.startsWith('-') ||
    !/^[A-Za-z0-9_-]{20,80}$/.test(rawTarget)
  ) {
    throw new DrivePublishTargetError(
      'placeholder-or-invalid-drive-file-id',
      'DRIVE_PREVIEW_FILE_ID is a placeholder or malformed Google Drive file ID.',
    );
  }

  return rawTarget;
}

export function buildInPlaceDriveUpdateArgs(
  validatedTargetFileId: string,
  stagedHtmlPath: string = DEFAULT_STAGED_DRIVE_HTML_PATH,
): readonly string[] {
  if (
    stagedHtmlPath.includes('\0') ||
    stagedHtmlPath.includes('\n') ||
    stagedHtmlPath.includes('\r') ||
    basename(stagedHtmlPath) !== STAGED_DRIVE_HTML_FILENAME
  ) {
    throw new DrivePublishTargetError(
      'invalid-staged-html-path',
      `Staged HTML path must end with "${STAGED_DRIVE_HTML_FILENAME}" (received "${stagedHtmlPath}").`,
    );
  }

  return [
    'mutate',
    'update',
    validatedTargetFileId,
    stagedHtmlPath,
    '--mime-type',
    'text/html',
  ];
}

export interface PublishDriveOptions {
  readonly repoRoot?: string;
  readonly previewHtmlPath?: string;
  readonly stagedHtmlPath?: string;
  readonly drivePreviewFileId?: string | null;
  readonly masterDocId?: string | null;
  readonly companionDocId?: string | null;
  readonly secretsManifest?: SecretsManifest;
  readonly runBuildAndValidate?: (repoRoot: string) => void;
  readonly executeGdrive?: (args: readonly string[]) => string;
}

export interface PublishDriveSummary {
  readonly stagedHtmlPath: string;
  readonly byteSize: number;
  readonly targetFileIdSha256: string;
  readonly driveUrl: string;
  readonly gdriveArgsExecuted: readonly string[];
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

function defaultRunBuildAndValidate(repoRoot: string): void {
  execFileSync('npm', ['run', 'build:preview'], {
    cwd: repoRoot,
    stdio: 'inherit',
    encoding: 'utf8',
  });
  execFileSync('npm', ['run', 'validate', '--', '--require-dist', '--require-preview'], {
    cwd: repoRoot,
    stdio: 'inherit',
    encoding: 'utf8',
  });
}

function defaultExecuteGdrive(args: readonly string[]): string {
  return execFileSync('gdrive', [...args], {
    shell: false,
    encoding: 'utf8',
    maxBuffer: 16 * 1024 * 1024,
  });
}

export function publishPreviewToDrive(options?: PublishDriveOptions): PublishDriveSummary {
  const repoRoot = options?.repoRoot ?? REPO_ROOT;
  const previewHtmlPath =
    options?.previewHtmlPath ?? resolve(repoRoot, 'dist-single/holiday-trip-preview.html');
  const stagedHtmlPath = options?.stagedHtmlPath ?? DEFAULT_STAGED_DRIVE_HTML_PATH;

  const drivePreviewFileId =
    options?.drivePreviewFileId !== undefined
      ? options.drivePreviewFileId
      : loadDrivePreviewFileIdFromEnv();
  const masterDocId =
    options?.masterDocId !== undefined ? options.masterDocId : loadMasterDocIdFromEnv();
  const companionDocId =
    options?.companionDocId !== undefined ? options.companionDocId : loadCompanionDocIdFromEnv();

  // 1. Enforce target-ID safety guardrail BEFORE running builds or CLI mutations
  const validatedFileId = assertSafeDrivePublishTarget({
    drivePreviewFileId,
    masterDocId,
    companionDocId,
  });
  const updateArgs = buildInPlaceDriveUpdateArgs(validatedFileId, stagedHtmlPath);

  // 2. Run npm run build:preview + validate (--require-dist --require-preview) FIRST
  const runGates = options?.runBuildAndValidate ?? defaultRunBuildAndValidate;
  runGates(repoRoot);

  if (!existsSync(previewHtmlPath)) {
    throw new Error(
      `Cannot publish to Google Drive: "${previewHtmlPath}" does not exist after build:preview.`,
    );
  }

  // 3. Re-verify zero secret leaks directly on the built single-file HTML prior to staging
  const manifest = options?.secretsManifest ?? loadOptionalLocalManifest(repoRoot);
  const leakScan = scanForSecretLeaks([previewHtmlPath], manifest, { repoRoot });
  if (!leakScan.clean) {
    const detail = leakScan.findings
      .map((f) => `[SECRET LEAK · ${f.category}] ${f.description}`)
      .join('; ');
    throw new Error(`Aborted Google Drive publish due to secret leak(s): ${detail}`);
  }

  // 4. Stage to /tmp/Holiday_Trip_Companion.html
  copyFileSync(previewHtmlPath, stagedHtmlPath);
  const sourceSize = statSync(previewHtmlPath).size;
  const stagedSize = statSync(stagedHtmlPath).size;
  if (stagedSize !== sourceSize || stagedSize === 0) {
    throw new Error(
      `Staged file size mismatch (${stagedSize} vs ${sourceSize} bytes) at ${stagedHtmlPath}.`,
    );
  }

  // 5. Execute ONLY in-place `gdrive mutate update <DRIVE_PREVIEW_FILE_ID> /tmp/Holiday_Trip_Companion.html --mime-type text/html`
  const executeGdrive = options?.executeGdrive ?? defaultExecuteGdrive;
  executeGdrive(updateArgs);
  const driveUrl = executeGdrive(['readonly', 'url', validatedFileId]).trim();

  return {
    stagedHtmlPath,
    byteSize: stagedSize,
    targetFileIdSha256: hashSyncDocId(validatedFileId),
    driveUrl,
    gdriveArgsExecuted: updateArgs,
  };
}

const isDirectExecution =
  process.argv[1] !== undefined && resolve(process.argv[1]) === resolve(import.meta.filename);

if (isDirectExecution) {
  try {
    const res = publishPreviewToDrive();
    const kb = (res.byteSize / 1024).toFixed(1);
    console.log(
      [
        '[publish:drive] Updated Holiday_Trip_Companion.html IN-PLACE on Google Drive (same link & permissions preserved)',
        `  • Staged HTML: ${res.stagedHtmlPath} (${kb} KB, 0 secret leaks)`,
        `  • Target Digest: ${res.targetFileIdSha256}`,
        `  • Drive URL: ${res.driveUrl}`,
      ].join('\n'),
    );
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    console.error(`[publish:drive] FAILED: ${message}`);
    process.exit(1);
  }
}
