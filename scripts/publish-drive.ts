import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { copyFileSync, existsSync, mkdtempSync, readFileSync, rmSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, join, resolve } from 'node:path';
import {
  COMPANION_SMOKE_FREE_DOC_ID_SHA256,
  MASTER_DOC_ID_SHA256,
  hashSyncDocId,
} from '../src/sync/index.ts';
import {
  type SecretsManifest,
  extractSecretsManifestFromVault,
  isPlainObject,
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
export const DRIVE_OUT_OF_SYNC_BANNER = 'GOOGLE DRIVE OUT OF SYNC — run npm run ship';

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

export type DriveOutOfSyncReason =
  | 'missing-local-preview'
  | 'remote-file-trashed'
  | 'size-mismatch'
  | 'md5-mismatch';

export interface DriveOutOfSyncMetadata {
  readonly localMd5?: string;
  readonly remoteMd5?: string;
  readonly localSize?: number;
  readonly remoteSize?: number;
}

export class DriveOutOfSyncError extends Error {
  override readonly name = 'DriveOutOfSyncError';
  readonly reason: DriveOutOfSyncReason;
  readonly localMd5?: string;
  readonly remoteMd5?: string;
  readonly localSize?: number;
  readonly remoteSize?: number;

  constructor(reason: DriveOutOfSyncReason, detail: string, metadata?: DriveOutOfSyncMetadata) {
    super(`${DRIVE_OUT_OF_SYNC_BANNER} (${detail})`);
    this.reason = reason;
    this.localMd5 = metadata?.localMd5;
    this.remoteMd5 = metadata?.remoteMd5;
    this.localSize = metadata?.localSize;
    this.remoteSize = metadata?.remoteSize;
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

export interface VerifyDriveOptions {
  readonly repoRoot?: string;
  readonly previewHtmlPath?: string;
  readonly drivePreviewFileId?: string | null;
  readonly masterDocId?: string | null;
  readonly companionDocId?: string | null;
  readonly secretsManifest?: SecretsManifest;
  readonly executeGdrive?: (args: readonly string[]) => string;
}

export interface DriveParitySummary {
  readonly previewHtmlPath: string;
  readonly targetFileIdSha256: string;
  readonly localSize: number;
  readonly remoteSize: number;
  readonly localMd5: string;
  readonly remoteMd5: string;
  readonly localSha256: string;
  readonly remoteSha256?: string;
  readonly remoteModifiedTime: string;
  readonly md5Source: 'drive-info-metadata' | 'readonly-download';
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
  readonly parity: DriveParitySummary;
}

export interface ParsedPublishDriveCliArgs {
  readonly verifyOnly: boolean;
  readonly json: boolean;
  readonly help: boolean;
}

export function parsePublishDriveCliArgs(argv: readonly string[]): ParsedPublishDriveCliArgs {
  let verifyOnly = false;
  let json = false;
  let help = false;

  for (const arg of argv) {
    if (arg === '--') {
      continue;
    }
    if (arg === '--verify-only') {
      verifyOnly = true;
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

  return { verifyOnly, json, help };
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

export function verifyDriveParity(options?: VerifyDriveOptions): DriveParitySummary {
  const repoRoot = options?.repoRoot ?? REPO_ROOT;
  const previewHtmlPath =
    options?.previewHtmlPath ?? resolve(repoRoot, 'dist-single/holiday-trip-preview.html');

  const drivePreviewFileId =
    options?.drivePreviewFileId !== undefined
      ? options.drivePreviewFileId
      : loadDrivePreviewFileIdFromEnv();
  const masterDocId =
    options?.masterDocId !== undefined ? options.masterDocId : loadMasterDocIdFromEnv();
  const companionDocId =
    options?.companionDocId !== undefined ? options.companionDocId : loadCompanionDocIdFromEnv();

  const validatedFileId = assertSafeDrivePublishTarget({
    drivePreviewFileId,
    masterDocId,
    companionDocId,
  });

  if (!existsSync(previewHtmlPath) || statSync(previewHtmlPath).size === 0) {
    throw new DriveOutOfSyncError(
      'missing-local-preview',
      `local preview "${previewHtmlPath}" is missing or empty`,
    );
  }

  const manifest = options?.secretsManifest ?? loadOptionalLocalManifest(repoRoot);
  const leakScan = scanForSecretLeaks([previewHtmlPath], manifest, { repoRoot });
  if (!leakScan.clean) {
    const detail = leakScan.findings
      .map((f) => `[SECRET LEAK · ${f.category}] ${f.description}`)
      .join('; ');
    throw new Error(`Aborted Google Drive parity verification due to secret leak(s): ${detail}`);
  }

  const localBytes = readFileSync(previewHtmlPath);
  const localSize = localBytes.byteLength;
  const localMd5 = createHash('md5').update(localBytes).digest('hex');
  const localSha256 = createHash('sha256').update(localBytes).digest('hex');

  const executeGdrive = options?.executeGdrive ?? defaultExecuteGdrive;
  const rawInfo = executeGdrive(['readonly', 'info', validatedFileId, '--json']);
  let parsedInfo: unknown;
  try {
    parsedInfo = JSON.parse(rawInfo);
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    throw new Error(`Failed to parse gdrive readonly info JSON response: ${msg}`);
  }

  if (!isPlainObject(parsedInfo)) {
    throw new Error('Unexpected non-object JSON payload from gdrive readonly info.');
  }

  if (parsedInfo['trashed'] === true) {
    throw new DriveOutOfSyncError('remote-file-trashed', 'remote Google Drive file is in trash', {
      localMd5,
      localSize,
    });
  }

  const rawRemoteSize = parsedInfo['size'];
  const remoteSize =
    rawRemoteSize !== undefined && rawRemoteSize !== null && String(rawRemoteSize).trim() !== ''
      ? Number(rawRemoteSize)
      : Number.NaN;
  const remoteModifiedTime =
    typeof parsedInfo['modifiedTime'] === 'string' ? parsedInfo['modifiedTime'] : '';
  const infoMd5 =
    typeof parsedInfo['md5Checksum'] === 'string' && parsedInfo['md5Checksum'].trim().length > 0
      ? parsedInfo['md5Checksum'].trim().toLowerCase()
      : undefined;

  if (!Number.isFinite(remoteSize) || remoteSize !== localSize) {
    throw new DriveOutOfSyncError(
      'size-mismatch',
      `size mismatch: local=${localSize} bytes vs remote=${String(rawRemoteSize)} bytes`,
      {
        localMd5,
        ...(infoMd5 ? { remoteMd5: infoMd5 } : {}),
        localSize,
        ...(Number.isFinite(remoteSize) ? { remoteSize } : {}),
      },
    );
  }

  let remoteMd5: string;
  let remoteSha256: string | undefined;
  let md5Source: 'drive-info-metadata' | 'readonly-download';

  if (infoMd5 !== undefined) {
    remoteMd5 = infoMd5;
    md5Source = 'drive-info-metadata';
  } else {
    // Live gdrive Go CLI readonly info omits md5Checksum from its fields mask;
    // verify exact stored Drive bytes via strictly read-only download to an ephemeral directory.
    const verifyDir = mkdtempSync(join(tmpdir(), 'holiday-drive-verify-'));
    const downloadedPath = join(verifyDir, STAGED_DRIVE_HTML_FILENAME);
    try {
      executeGdrive(['readonly', 'download', validatedFileId, '--out', downloadedPath]);
      if (!existsSync(downloadedPath)) {
        throw new Error(
          'gdrive readonly download completed without writing verification payload to disk.',
        );
      }
      const remoteBytes = readFileSync(downloadedPath);
      if (remoteBytes.byteLength !== localSize) {
        const downloadedMd5 = createHash('md5').update(remoteBytes).digest('hex');
        throw new DriveOutOfSyncError(
          'size-mismatch',
          `downloaded byte size mismatch: local=${localSize} bytes vs remote=${remoteBytes.byteLength} bytes`,
          {
            localMd5,
            remoteMd5: downloadedMd5,
            localSize,
            remoteSize: remoteBytes.byteLength,
          },
        );
      }
      remoteMd5 = createHash('md5').update(remoteBytes).digest('hex');
      remoteSha256 = createHash('sha256').update(remoteBytes).digest('hex');
      md5Source = 'readonly-download';
    } finally {
      rmSync(verifyDir, { recursive: true, force: true });
    }
  }

  if (remoteMd5 !== localMd5) {
    throw new DriveOutOfSyncError(
      'md5-mismatch',
      `md5Checksum mismatch: local=${localMd5} vs remote=${remoteMd5}`,
      {
        localMd5,
        remoteMd5,
        localSize,
        remoteSize,
      },
    );
  }

  return {
    previewHtmlPath,
    targetFileIdSha256: hashSyncDocId(validatedFileId),
    localSize,
    remoteSize,
    localMd5,
    remoteMd5,
    localSha256,
    ...(remoteSha256 ? { remoteSha256 } : {}),
    remoteModifiedTime,
    md5Source,
  };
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

  // 6. Cryptographically verify post-upload parity (remote.md5Checksum === localMd5 && Number(remote.size) === localSize)
  const parity = verifyDriveParity({
    repoRoot,
    previewHtmlPath,
    drivePreviewFileId: validatedFileId,
    masterDocId,
    companionDocId,
    secretsManifest: manifest,
    executeGdrive,
  });

  return {
    stagedHtmlPath,
    byteSize: stagedSize,
    targetFileIdSha256: hashSyncDocId(validatedFileId),
    driveUrl,
    gdriveArgsExecuted: updateArgs,
    parity,
  };
}

function printCliHelp(): void {
  console.log(
    [
      'Usage: tsx scripts/publish-drive.ts [options]',
      '',
      'In-place Google Drive HTML publisher & cryptographic MD5 parity verifier.',
      '',
      'Options:',
      '  --verify-only   Read-only parity check (local dist-single MD5 & size === live Google Drive)',
      '  --json          Emit structured JSON summary (zero raw IDs or URLs)',
      '  -h, --help      Show this help message',
    ].join('\n'),
  );
}

const isDirectExecution =
  process.argv[1] !== undefined && resolve(process.argv[1]) === resolve(import.meta.filename);

if (isDirectExecution) {
  let cliModeLabel = 'publish:drive';
  try {
    const cliArgs = parsePublishDriveCliArgs(process.argv.slice(2));
    if (cliArgs.help) {
      printCliHelp();
      process.exit(0);
    }

    if (cliArgs.verifyOnly) {
      cliModeLabel = 'verify:drive';
      const parity = verifyDriveParity();
      if (cliArgs.json) {
        console.log(JSON.stringify(parity, null, 2));
      } else {
        const kb = (parity.localSize / 1024).toFixed(1);
        console.log(
          [
            `[verify:drive] PASS — Google Drive matches dist-single/holiday-trip-preview.html byte-for-byte`,
            `  • Size Parity: ${parity.localSize} === ${parity.remoteSize} bytes (${kb} KB, 0 secret leaks)`,
            `  • MD5 Parity: ${parity.localMd5} === ${parity.remoteMd5} (source: ${parity.md5Source})`,
            `  • Remote Modified: ${parity.remoteModifiedTime || 'n/a'}`,
            `  • Target Digest: ${parity.targetFileIdSha256}`,
          ].join('\n'),
        );
      }
    } else {
      const res = publishPreviewToDrive();
      if (cliArgs.json) {
        console.log(
          JSON.stringify(
            {
              stagedHtmlPath: res.stagedHtmlPath,
              byteSize: res.byteSize,
              targetFileIdSha256: res.targetFileIdSha256,
              parity: res.parity,
            },
            null,
            2,
          ),
        );
      } else {
        const kb = (res.byteSize / 1024).toFixed(1);
        console.log(
          [
            '[publish:drive] Updated Holiday_Trip_Companion.html IN-PLACE on Google Drive (same link & permissions preserved)',
            `  • Staged HTML: ${res.stagedHtmlPath} (${kb} KB, 0 secret leaks)`,
            `  • MD5 Parity Verified: ${res.parity.localMd5} === ${res.parity.remoteMd5} (${res.parity.remoteSize} bytes, modified ${res.parity.remoteModifiedTime || 'n/a'})`,
            `  • Target Digest: ${res.targetFileIdSha256}`,
            `  • Drive URL: ${res.driveUrl}`,
          ].join('\n'),
        );
      }
    }
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    console.error(`[${cliModeLabel}] FAILED: ${message}`);
    process.exit(1);
  }
}
