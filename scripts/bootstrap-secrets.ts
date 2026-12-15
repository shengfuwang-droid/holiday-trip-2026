import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import {
  chmodSync,
  existsSync,
  lstatSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  statSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { gunzipSync } from 'node:zlib';
import { hashSyncDocId } from '../src/sync/index.ts';
import {
  RESTRICTED_DOC_ID_SHA256_SET,
  isBookingVaultPayload,
  isPlainObject,
} from '../src/validation/index.ts';
import {
  REPO_ROOT,
  loadCompanionDocIdFromEnv,
  loadDrivePreviewFileIdFromEnv,
  loadMasterDocIdFromEnv,
} from './env-loader.ts';

export { RESTRICTED_DOC_ID_SHA256_SET };

export const SECRETS_ARCHIVE_NAME = 'holiday-trip-2026-local-secrets.tar.gz';

export const ALLOWED_ARCHIVE_ENTRIES: ReadonlySet<string> = new Set([
  '.env',
  'data/vault.secrets.local.json',
]);

const DRIVE_FILE_ID_REGEX = /^[A-Za-z0-9_-]{20,80}$/;

const PLACEHOLDER_TOKENS: ReadonlySet<string> = new Set([
  'drive-preview-file-id-from-env',
  'master-doc-id-from-env',
  'companion-doc-id-from-env',
  'change-me',
]);

export type SecretsBootstrapErrorReason =
  | 'invalid-cli-args'
  | 'invalid-drive-file'
  | 'shared-file'
  | 'trashed-file'
  | 'unexpected-name'
  | 'restricted-file-id'
  | 'not-owned-by-me'
  | 'archive-not-found'
  | 'ambiguous-archive-matches'
  | 'unsafe-archive-entry'
  | 'missing-required-entry'
  | 'missing-local-secrets'
  | 'invalid-vault-payload'
  | 'extraction-failed'
  | 'upload-failed';

export class SecretsBootstrapError extends Error {
  override readonly name = 'SecretsBootstrapError';
  readonly reason: SecretsBootstrapErrorReason;

  constructor(reason: SecretsBootstrapErrorReason, detail: string) {
    super(`[SecretsBootstrapError:${reason}] ${detail}`);
    this.reason = reason;
  }
}

export type SecretsCliMode = 'bootstrap' | 'backup' | 'help';

export interface ParsedSecretsCliArgs {
  readonly mode: SecretsCliMode;
  readonly bootstrap: boolean;
  readonly backup: boolean;
  readonly force: boolean;
  readonly createIfMissing: boolean;
  readonly json: boolean;
  readonly help: boolean;
  readonly repoRoot?: string;
}

export function parseSecretsCliArgs(argv: readonly string[]): ParsedSecretsCliArgs {
  let bootstrap = false;
  let backup = false;
  let force = false;
  let createIfMissing = false;
  let json = false;
  let help = false;
  let repoRoot: string | undefined;

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === undefined || arg === '--') {
      continue;
    }
    if (arg === '--bootstrap') {
      bootstrap = true;
      continue;
    }
    if (arg === '--backup') {
      backup = true;
      continue;
    }
    if (arg === '--force') {
      force = true;
      continue;
    }
    if (arg === '--create-if-missing') {
      createIfMissing = true;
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
    if (arg === '--repo-root') {
      const next = argv[i + 1];
      if (!next || next.startsWith('-')) {
        throw new SecretsBootstrapError(
          'invalid-cli-args',
          'Flag "--repo-root" requires a non-empty directory path argument.',
        );
      }
      repoRoot = next;
      i += 1;
      continue;
    }
    if (arg.startsWith('--repo-root=')) {
      const value = arg.slice('--repo-root='.length).trim();
      if (value.length === 0) {
        throw new SecretsBootstrapError(
          'invalid-cli-args',
          'Flag "--repo-root=" requires a non-empty directory path value.',
        );
      }
      repoRoot = value;
      continue;
    }

    throw new SecretsBootstrapError(
      'invalid-cli-args',
      `Unknown flag "${arg}". Pass --help for supported options.`,
    );
  }

  if (help) {
    return {
      mode: 'help',
      bootstrap,
      backup,
      force,
      createIfMissing,
      json,
      help: true,
      ...(repoRoot ? { repoRoot } : {}),
    };
  }

  if (bootstrap && backup) {
    throw new SecretsBootstrapError(
      'invalid-cli-args',
      'Cannot specify both --bootstrap and --backup in the same invocation.',
    );
  }

  if (!bootstrap && !backup) {
    throw new SecretsBootstrapError(
      'invalid-cli-args',
      'Specify either --bootstrap or --backup (or --help).',
    );
  }

  if (bootstrap && createIfMissing) {
    throw new SecretsBootstrapError(
      'invalid-cli-args',
      'Flag "--create-if-missing" is only valid with --backup.',
    );
  }

  if (backup && force) {
    throw new SecretsBootstrapError(
      'invalid-cli-args',
      'Flag "--force" is only valid with --bootstrap.',
    );
  }

  return {
    mode: bootstrap ? 'bootstrap' : 'backup',
    bootstrap,
    backup,
    force,
    createIfMissing,
    json,
    help: false,
    ...(repoRoot ? { repoRoot } : {}),
  };
}

export interface RestrictedDriveIds {
  readonly masterDocId?: string | null;
  readonly companionDocId?: string | null;
  readonly drivePreviewFileId?: string | null;
}

export interface ValidatedSecretsDriveFile {
  readonly id: string;
  readonly name: typeof SECRETS_ARCHIVE_NAME;
  readonly idSha256: string;
  readonly shared: false;
  readonly trashed: false;
  readonly modifiedTime: string;
}

export function assertSafeSecretsArchiveFile(
  file: unknown,
  restrictedIds?: RestrictedDriveIds,
): ValidatedSecretsDriveFile {
  if (!isPlainObject(file)) {
    throw new SecretsBootstrapError(
      'invalid-drive-file',
      'Google Drive metadata payload must be a JSON object.',
    );
  }

  const rawId = typeof file['id'] === 'string' ? file['id'].trim() : '';
  if (
    rawId.length === 0 ||
    PLACEHOLDER_TOKENS.has(rawId) ||
    rawId.startsWith('env:') ||
    rawId.startsWith('sha256:') ||
    rawId.startsWith('-') ||
    !DRIVE_FILE_ID_REGEX.test(rawId)
  ) {
    throw new SecretsBootstrapError(
      'invalid-drive-file',
      'Google Drive secrets archive metadata has a missing or malformed file ID.',
    );
  }

  const fileName = typeof file['name'] === 'string' ? file['name'] : '';
  if (fileName !== SECRETS_ARCHIVE_NAME) {
    throw new SecretsBootstrapError(
      'unexpected-name',
      `Refusing Drive file with unexpected name "${fileName}"; expected exact match "${SECRETS_ARCHIVE_NAME}".`,
    );
  }

  if (file['trashed'] === true) {
    throw new SecretsBootstrapError(
      'trashed-file',
      `Refusing trashed Google Drive file "${SECRETS_ARCHIVE_NAME}".`,
    );
  }

  if (file['shared'] === true) {
    throw new SecretsBootstrapError(
      'shared-file',
      `CRITICAL: "${SECRETS_ARCHIVE_NAME}" is marked shared=true on Google Drive! Secrets archive MUST remain strictly owner-only (shared=false).`,
    );
  }

  if (file['ownedByMe'] === false) {
    throw new SecretsBootstrapError(
      'not-owned-by-me',
      `CRITICAL: "${SECRETS_ARCHIVE_NAME}" is not owned by the signed-in Google account.`,
    );
  }

  const rawPermissions = file['permissions'];
  if (Array.isArray(rawPermissions)) {
    if (rawPermissions.length > 1) {
      throw new SecretsBootstrapError(
        'shared-file',
        `CRITICAL: "${SECRETS_ARCHIVE_NAME}" has ${rawPermissions.length} permissions; expected strictly 1 owner-only permission.`,
      );
    }
    for (const perm of rawPermissions) {
      if (!isPlainObject(perm)) {
        throw new SecretsBootstrapError(
          'shared-file',
          `CRITICAL: "${SECRETS_ARCHIVE_NAME}" contains malformed permission metadata.`,
        );
      }
      const role = typeof perm['role'] === 'string' ? perm['role'] : '';
      const type = typeof perm['type'] === 'string' ? perm['type'] : '';
      if (role !== 'owner' || type !== 'user') {
        throw new SecretsBootstrapError(
          'shared-file',
          `CRITICAL: "${SECRETS_ARCHIVE_NAME}" has non-owner permission (role="${role}", type="${type}"). Secrets archive MUST remain strictly owner-only.`,
        );
      }
    }
  }

  const rawDigestHex = createHash('sha256').update(rawId, 'utf8').digest('hex');
  if (RESTRICTED_DOC_ID_SHA256_SET.has(rawDigestHex)) {
    throw new SecretsBootstrapError(
      'restricted-file-id',
      'CRITICAL: Target file ID matches a restricted upstream Google Doc or Drive preview SHA-256 digest! Refusing.',
    );
  }

  const masterDocId =
    restrictedIds?.masterDocId !== undefined ? restrictedIds.masterDocId : loadMasterDocIdFromEnv();
  const companionDocId =
    restrictedIds?.companionDocId !== undefined
      ? restrictedIds.companionDocId
      : loadCompanionDocIdFromEnv();
  const drivePreviewFileId =
    restrictedIds?.drivePreviewFileId !== undefined
      ? restrictedIds.drivePreviewFileId
      : loadDrivePreviewFileIdFromEnv();

  const restrictedCandidates: readonly { label: string; value: string | null }[] = [
    { label: 'MASTER_DOC_ID', value: masterDocId },
    { label: 'COMPANION_DOC_ID', value: companionDocId },
    { label: 'DRIVE_PREVIEW_FILE_ID', value: drivePreviewFileId },
  ];

  for (const candidate of restrictedCandidates) {
    const trimmed = candidate.value?.trim() ?? '';
    if (trimmed.length > 0 && rawId === trimmed) {
      throw new SecretsBootstrapError(
        'restricted-file-id',
        `CRITICAL: Target file ID matches ${candidate.label}! Refusing to touch restricted Drive resource.`,
      );
    }
  }

  const modifiedTime = typeof file['modifiedTime'] === 'string' ? file['modifiedTime'] : '';

  return {
    id: rawId,
    name: SECRETS_ARCHIVE_NAME,
    idSha256: hashSyncDocId(rawId),
    shared: false,
    trashed: false,
    modifiedTime,
  };
}

export function assertSafeArchiveEntries(rawEntries: readonly string[]): readonly string[] {
  const seen = new Set<string>();

  for (const raw of rawEntries) {
    const cleaned = raw.endsWith('\r') ? raw.slice(0, -1) : raw;
    if (cleaned.length === 0) {
      continue;
    }

    if (
      cleaned.includes('\0') ||
      cleaned.includes('\n') ||
      cleaned.includes('\r') ||
      cleaned.includes('\\') ||
      cleaned.includes(' -> ') ||
      cleaned.trim() !== cleaned
    ) {
      throw new SecretsBootstrapError(
        'unsafe-archive-entry',
        `Refusing unsafe archive entry "${cleaned}".`,
      );
    }

    if (cleaned.startsWith('/') || cleaned.startsWith('~') || cleaned.endsWith('/')) {
      throw new SecretsBootstrapError(
        'unsafe-archive-entry',
        `Refusing absolute, home-relative, or directory archive entry "${cleaned}".`,
      );
    }

    const normalized = cleaned.startsWith('./') ? cleaned.slice(2) : cleaned;
    const segments = normalized.split('/');
    for (const segment of segments) {
      if (segment.length === 0 || segment === '.' || segment === '..') {
        throw new SecretsBootstrapError(
          'unsafe-archive-entry',
          `Refusing path traversal or malformed segment in archive entry "${cleaned}".`,
        );
      }
    }

    if (!ALLOWED_ARCHIVE_ENTRIES.has(normalized)) {
      throw new SecretsBootstrapError(
        'unsafe-archive-entry',
        `Refusing unexpected archive entry "${cleaned}" outside ALLOWED_ARCHIVE_ENTRIES.`,
      );
    }

    if (seen.has(normalized)) {
      throw new SecretsBootstrapError(
        'unsafe-archive-entry',
        `Refusing duplicate archive entry "${normalized}".`,
      );
    }

    seen.add(normalized);
  }

  for (const required of ALLOWED_ARCHIVE_ENTRIES) {
    if (!seen.has(required)) {
      throw new SecretsBootstrapError(
        'missing-required-entry',
        `Secrets archive is missing required entry "${required}".`,
      );
    }
  }

  return [...seen].sort();
}

function assertTarContainsOnlyRegularFiles(archivePath: string): void {
  if (!existsSync(archivePath)) {
    return;
  }

  const rawBytes = readFileSync(archivePath);
  if (rawBytes.byteLength < 2 || rawBytes[0] !== 0x1f || rawBytes[1] !== 0x8b) {
    // Non-gzip stub file in mocked unit tests; tar -tzf and post-extract lstatSync still enforce invariants.
    return;
  }

  let tarBytes: Buffer;
  try {
    tarBytes = gunzipSync(rawBytes);
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    throw new SecretsBootstrapError('unsafe-archive-entry', `Failed to inspect gzip archive: ${msg}`);
  }

  let offset = 0;
  while (offset + 512 <= tarBytes.byteLength) {
    const header = tarBytes.subarray(offset, offset + 512);
    let allZero = true;
    for (let i = 0; i < 512; i += 1) {
      if (header[i] !== 0) {
        allZero = false;
        break;
      }
    }
    if (allZero) {
      break;
    }

    const typeflag = header[156] ?? 0;
    const sizeOctal = header
      .subarray(124, 136)
      .toString('ascii')
      .replace(/\0.*$/, '')
      .trim();
    const entrySize = sizeOctal.length > 0 ? Number.parseInt(sizeOctal, 8) : 0;
    if (!Number.isFinite(entrySize) || entrySize < 0) {
      throw new SecretsBootstrapError('unsafe-archive-entry', 'Malformed tar header size field.');
    }

    // Regular file ('0' = 0x30 or NUL = 0x00) or PAX extended metadata header ('x' = 0x78, 'g' = 0x67).
    const isRegularFile = typeflag === 0x30 || typeflag === 0x00;
    const isPaxHeader = typeflag === 0x78 || typeflag === 0x67;
    if (!isRegularFile && !isPaxHeader) {
      const entryName = header.subarray(0, 100).toString('utf8').replace(/\0.*$/, '');
      throw new SecretsBootstrapError(
        'unsafe-archive-entry',
        `Refusing non-regular tar entry "${entryName}" (typeflag=0x${typeflag.toString(16)}; symlinks/hardlinks/devices/directories are forbidden).`,
      );
    }

    const paddedDataSize = Math.ceil(entrySize / 512) * 512;
    offset += 512 + paddedDataSize;
  }
}

function parseGdriveSearchOutput(rawJson: string): readonly unknown[] {
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawJson);
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    throw new SecretsBootstrapError(
      'invalid-drive-file',
      `Failed to parse gdrive readonly search JSON output: ${msg}`,
    );
  }

  if (Array.isArray(parsed)) {
    return parsed;
  }

  if (isPlainObject(parsed) && Array.isArray(parsed['files'])) {
    return parsed['files'];
  }

  throw new SecretsBootstrapError(
    'invalid-drive-file',
    'Unexpected JSON shape from gdrive readonly search (expected array or { files: [...] }).',
  );
}

function parseGdriveInfoOutput(rawJson: string): unknown {
  try {
    return JSON.parse(rawJson);
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    throw new SecretsBootstrapError(
      'invalid-drive-file',
      `Failed to parse gdrive readonly info JSON output: ${msg}`,
    );
  }
}

function defaultRunGdrive(args: readonly string[]): string {
  return execFileSync('gdrive', [...args], {
    shell: false,
    encoding: 'utf8',
    maxBuffer: 16 * 1024 * 1024,
  });
}

function defaultRunTar(args: readonly string[]): string {
  return execFileSync('tar', [...args], {
    shell: false,
    encoding: 'utf8',
    maxBuffer: 16 * 1024 * 1024,
  });
}

function defaultLog(message: string): void {
  console.log(message);
}

export interface SecretsCommandHooks {
  readonly repoRoot?: string;
  readonly restrictedIds?: RestrictedDriveIds;
  readonly runGdrive?: (args: readonly string[]) => string;
  readonly runTar?: (args: readonly string[]) => string;
  readonly log?: (message: string) => void;
}

export interface BootstrapSecretsOptions extends SecretsCommandHooks {
  readonly force?: boolean;
}

export interface BootstrapSecretsResult {
  readonly status: 'already-present' | 'bootstrapped';
  readonly downloaded: boolean;
  readonly archiveFileIdSha256?: string;
  readonly files: readonly string[];
}

export function bootstrapLocalSecrets(options?: BootstrapSecretsOptions): BootstrapSecretsResult {
  const repoRoot = resolve(options?.repoRoot ?? REPO_ROOT);
  const force = options?.force ?? false;
  const runGdrive = options?.runGdrive ?? defaultRunGdrive;
  const runTar = options?.runTar ?? defaultRunTar;
  const log = options?.log ?? defaultLog;

  const envPath = resolve(repoRoot, '.env');
  const vaultPath = resolve(repoRoot, 'data/vault.secrets.local.json');

  if (!force && existsSync(envPath) && existsSync(vaultPath)) {
    log('[bootstrap:secrets] Local .env and data/vault.secrets.local.json already present — skipping Drive download.');
    return {
      status: 'already-present',
      downloaded: false,
      files: ['.env', 'data/vault.secrets.local.json'],
    };
  }

  const searchRaw = runGdrive([
    'readonly',
    'search',
    '--name-exact',
    SECRETS_ARCHIVE_NAME,
    '--json',
  ]);
  const matches = parseGdriveSearchOutput(searchRaw);

  if (matches.length === 0) {
    throw new SecretsBootstrapError(
      'archive-not-found',
      `Owner-only archive "${SECRETS_ARCHIVE_NAME}" was not found on Google Drive. Run "npm run backup:secrets -- --create-if-missing" from a configured environment first.`,
    );
  }
  if (matches.length > 1) {
    throw new SecretsBootstrapError(
      'ambiguous-archive-matches',
      `Found ${matches.length} Google Drive files named "${SECRETS_ARCHIVE_NAME}"; expected exactly 1 owner-only archive.`,
    );
  }

  const validatedFile = assertSafeSecretsArchiveFile(matches[0], options?.restrictedIds);

  const tmpDir = mkdtempSync(join(tmpdir(), 'holiday-secrets-bootstrap-'));
  chmodSync(tmpDir, 0o700);
  const archivePath = join(tmpDir, SECRETS_ARCHIVE_NAME);

  try {
    runGdrive(['readonly', 'download', validatedFile.id, '--out', archivePath]);

    const listOutput = runTar(['-tzf', archivePath]);
    const rawEntries = listOutput.split('\n').filter((line) => line.length > 0);
    const validatedEntries = assertSafeArchiveEntries(rawEntries);
    assertTarContainsOnlyRegularFiles(archivePath);

    mkdirSync(resolve(repoRoot, 'data'), { recursive: true });
    runTar(['-xzf', archivePath, '-C', repoRoot]);

    for (const relEntry of validatedEntries) {
      const targetPath = resolve(repoRoot, relEntry);
      if (!existsSync(targetPath)) {
        throw new SecretsBootstrapError(
          'extraction-failed',
          `Expected extracted file "${relEntry}" is missing after tar extraction.`,
        );
      }
      const stat = lstatSync(targetPath);
      if (stat.isSymbolicLink() || !stat.isFile()) {
        throw new SecretsBootstrapError(
          'unsafe-archive-entry',
          `Extracted path "${relEntry}" is not a regular file (symlinks are forbidden).`,
        );
      }
      chmodSync(targetPath, 0o600);
    }

    let parsedVault: unknown;
    try {
      parsedVault = JSON.parse(readFileSync(vaultPath, 'utf8'));
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      throw new SecretsBootstrapError(
        'invalid-vault-payload',
        `Extracted data/vault.secrets.local.json is not valid JSON: ${msg}`,
      );
    }
    if (!isBookingVaultPayload(parsedVault)) {
      throw new SecretsBootstrapError(
        'invalid-vault-payload',
        'Extracted data/vault.secrets.local.json failed BookingVaultPayload schema validation.',
      );
    }

    log(
      `[bootstrap:secrets] Restored .env and data/vault.secrets.local.json (chmod 600) from owner-only Drive archive (${validatedFile.idSha256}).`,
    );

    return {
      status: 'bootstrapped',
      downloaded: true,
      archiveFileIdSha256: validatedFile.idSha256,
      files: validatedEntries,
    };
  } finally {
    rmSync(tmpDir, { recursive: true, force: true });
  }
}

export interface BackupSecretsOptions extends SecretsCommandHooks {
  readonly createIfMissing?: boolean;
}

export interface BackupSecretsResult {
  readonly status: 'updated' | 'created';
  readonly action: 'update' | 'upload';
  readonly archiveFileIdSha256: string;
  readonly shared: false;
  readonly byteSize: number;
}

export function backupLocalSecrets(options?: BackupSecretsOptions): BackupSecretsResult {
  const repoRoot = resolve(options?.repoRoot ?? REPO_ROOT);
  const createIfMissing = options?.createIfMissing ?? false;
  const runGdrive = options?.runGdrive ?? defaultRunGdrive;
  const runTar = options?.runTar ?? defaultRunTar;
  const log = options?.log ?? defaultLog;

  const envPath = resolve(repoRoot, '.env');
  const vaultPath = resolve(repoRoot, 'data/vault.secrets.local.json');

  for (const [label, filePath] of [
    ['.env', envPath],
    ['data/vault.secrets.local.json', vaultPath],
  ] as const) {
    if (!existsSync(filePath)) {
      throw new SecretsBootstrapError(
        'missing-local-secrets',
        `Required local secret file "${label}" does not exist at ${filePath}.`,
      );
    }
    const stat = lstatSync(filePath);
    if (stat.isSymbolicLink() || !stat.isFile() || stat.size === 0) {
      throw new SecretsBootstrapError(
        'missing-local-secrets',
        `Required local secret file "${label}" must be a non-empty regular file.`,
      );
    }
  }

  let parsedVault: unknown;
  try {
    parsedVault = JSON.parse(readFileSync(vaultPath, 'utf8'));
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    throw new SecretsBootstrapError(
      'invalid-vault-payload',
      `Local data/vault.secrets.local.json is not valid JSON: ${msg}`,
    );
  }

  if (!isBookingVaultPayload(parsedVault)) {
    throw new SecretsBootstrapError(
      'invalid-vault-payload',
      'Local data/vault.secrets.local.json failed isBookingVaultPayload schema validation.',
    );
  }

  const tmpDir = mkdtempSync(join(tmpdir(), 'holiday-secrets-backup-'));
  chmodSync(tmpDir, 0o700);
  const tarPath = join(tmpDir, SECRETS_ARCHIVE_NAME);

  try {
    runTar(['-czf', tarPath, '-C', repoRoot, '.env', 'data/vault.secrets.local.json']);
    if (existsSync(tarPath)) {
      chmodSync(tarPath, 0o600);
    }
    const byteSize = existsSync(tarPath) ? statSync(tarPath).size : 0;

    const searchRaw = runGdrive([
      'readonly',
      'search',
      '--name-exact',
      SECRETS_ARCHIVE_NAME,
      '--json',
    ]);
    const matches = parseGdriveSearchOutput(searchRaw);

    if (matches.length > 1) {
      throw new SecretsBootstrapError(
        'ambiguous-archive-matches',
        `Found ${matches.length} Google Drive files named "${SECRETS_ARCHIVE_NAME}"; expected at most 1 owner-only archive.`,
      );
    }

    if (matches.length === 1) {
      const validatedExisting = assertSafeSecretsArchiveFile(matches[0], options?.restrictedIds);
      runGdrive([
        'mutate',
        'update',
        validatedExisting.id,
        tarPath,
        '--mime-type',
        'application/gzip',
      ]);

      const postInfoRaw = runGdrive(['readonly', 'info', validatedExisting.id, '--json']);
      const verified = assertSafeSecretsArchiveFile(
        parseGdriveInfoOutput(postInfoRaw),
        options?.restrictedIds,
      );

      log(
        `[backup:secrets] Updated owner-only "${SECRETS_ARCHIVE_NAME}" in-place on Google Drive (shared=false, ${byteSize} bytes, ${verified.idSha256}).`,
      );

      return {
        status: 'updated',
        action: 'update',
        archiveFileIdSha256: verified.idSha256,
        shared: false,
        byteSize,
      };
    }

    if (!createIfMissing) {
      throw new SecretsBootstrapError(
        'archive-not-found',
        `Owner-only archive "${SECRETS_ARCHIVE_NAME}" does not exist on Google Drive yet. Re-run with --create-if-missing to upload it.`,
      );
    }

    const uploadRaw = runGdrive([
      'mutate',
      'upload',
      tarPath,
      '--mime-type',
      'application/gzip',
      '--json',
    ]);

    let uploadedId: string | undefined;
    try {
      const parsedUpload: unknown = JSON.parse(uploadRaw);
      if (isPlainObject(parsedUpload) && typeof parsedUpload['id'] === 'string') {
        uploadedId = parsedUpload['id'].trim();
      }
    } catch {
      // Fallback below: locate newly created owner-only file via read-only exact-name search.
    }

    if (!uploadedId) {
      const postSearchRaw = runGdrive([
        'readonly',
        'search',
        '--name-exact',
        SECRETS_ARCHIVE_NAME,
        '--json',
      ]);
      const postMatches = parseGdriveSearchOutput(postSearchRaw);
      if (postMatches.length !== 1) {
        throw new SecretsBootstrapError(
          'upload-failed',
          `Upload completed but exact-name verification returned ${postMatches.length} matches for "${SECRETS_ARCHIVE_NAME}".`,
        );
      }
      const postValidated = assertSafeSecretsArchiveFile(postMatches[0], options?.restrictedIds);
      uploadedId = postValidated.id;
    }

    const postInfoRaw = runGdrive(['readonly', 'info', uploadedId, '--json']);
    const verified = assertSafeSecretsArchiveFile(
      parseGdriveInfoOutput(postInfoRaw),
      options?.restrictedIds,
    );

    log(
      `[backup:secrets] Created owner-only "${SECRETS_ARCHIVE_NAME}" on Google Drive (shared=false, ${byteSize} bytes, ${verified.idSha256}).`,
    );

    return {
      status: 'created',
      action: 'upload',
      archiveFileIdSha256: verified.idSha256,
      shared: false,
      byteSize,
    };
  } finally {
    rmSync(tmpDir, { recursive: true, force: true });
  }
}

function printCliHelp(): void {
  console.log(
    [
      'Usage: tsx scripts/bootstrap-secrets.ts (--bootstrap | --backup) [options]',
      '',
      `Owner-only Google Drive secrets archive bootstrap & backup ("${SECRETS_ARCHIVE_NAME}").`,
      '',
      'Modes (mutually exclusive):',
      '  --bootstrap           Restore .env and data/vault.secrets.local.json (chmod 600) if missing',
      '  --backup              Bundle & upload/update owner-only secrets archive on Google Drive',
      '',
      'Options:',
      '  --force               With --bootstrap: re-download even if local secret files already exist',
      '  --create-if-missing   With --backup: upload new owner-only root archive if not yet on Drive',
      '  --repo-root <dir>     Override repository root directory (useful for isolated fresh-VM tests)',
      '  --json                Emit structured JSON summary (zero raw Drive IDs or secret values)',
      '  -h, --help            Show this help message',
    ].join('\n'),
  );
}

const isDirectExecution =
  process.argv[1] !== undefined && resolve(process.argv[1]) === resolve(import.meta.filename);

if (isDirectExecution) {
  try {
    const cliArgs = parseSecretsCliArgs(process.argv.slice(2));
    if (cliArgs.help) {
      printCliHelp();
      process.exit(0);
    }

    const quietLog = cliArgs.json ? () => {} : defaultLog;

    if (cliArgs.bootstrap) {
      const result = bootstrapLocalSecrets({
        ...(cliArgs.repoRoot ? { repoRoot: cliArgs.repoRoot } : {}),
        force: cliArgs.force,
        log: quietLog,
      });
      if (cliArgs.json) {
        console.log(JSON.stringify(result, null, 2));
      }
    } else if (cliArgs.backup) {
      const result = backupLocalSecrets({
        ...(cliArgs.repoRoot ? { repoRoot: cliArgs.repoRoot } : {}),
        createIfMissing: cliArgs.createIfMissing,
        log: quietLog,
      });
      if (cliArgs.json) {
        console.log(JSON.stringify(result, null, 2));
      }
    }
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    console.error(`[secrets-cli] FAILED: ${message}`);
    process.exit(1);
  }
}
