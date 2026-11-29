import { execFile } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

export const MASTER_DOC_ID_SHA256 =
  'sha256:3455733282c960b5d298a894947bbd5e3b4d63e804abf49ed7181a2181681dd2';
export const COMPANION_SMOKE_FREE_DOC_ID_SHA256 =
  'sha256:15e15c8b6fdc7598161b419abfe3dcabcdfa077636a3bc2ef2cc5adfa0b8ad87';

const ALLOWED_DOC_ID_DIGESTS: ReadonlySet<string> = new Set([
  MASTER_DOC_ID_SHA256,
  COMPANION_SMOKE_FREE_DOC_ID_SHA256,
]);

export function hashSyncDocId(rawDocId: string): string {
  return `sha256:${createHash('sha256').update(rawDocId, 'utf8').digest('hex')}`;
}

function readSyncDocIdFromEnv(
  envKey: 'MASTER_DOC_ID' | 'COMPANION_DOC_ID',
  placeholderValue: string,
  fallbackToken: string,
): string {
  const fromProcess = process.env[envKey];
  if (fromProcess && fromProcess.trim().length > 0 && fromProcess.trim() !== placeholderValue) {
    return fromProcess.trim();
  }

  const envPath = resolve(import.meta.dirname, '../../.env');
  if (existsSync(envPath)) {
    const prefix = `${envKey}=`;
    for (const line of readFileSync(envPath, 'utf8').split(/\r?\n/)) {
      const trimmed = line.trim();
      if (trimmed.length === 0 || trimmed.startsWith('#')) {
        continue;
      }
      if (trimmed.startsWith(prefix)) {
        const raw = trimmed.slice(prefix.length).trim().replace(/^['"]|['"]$/g, '');
        if (raw.length > 0 && raw !== placeholderValue) {
          return raw;
        }
      }
    }
  }

  return fallbackToken;
}

export const MASTER_DOC_ID: string = readSyncDocIdFromEnv(
  'MASTER_DOC_ID',
  'master-doc-id-from-env',
  'env:MASTER_DOC_ID',
);

export const COMPANION_SMOKE_FREE_DOC_ID: string = readSyncDocIdFromEnv(
  'COMPANION_DOC_ID',
  'companion-doc-id-from-env',
  'env:COMPANION_DOC_ID',
);

export const ALLOWED_SYNC_DOC_IDS: ReadonlySet<string> = new Set([
  MASTER_DOC_ID,
  COMPANION_SMOKE_FREE_DOC_ID,
]);

export function hasConfiguredSyncDocIds(): boolean {
  return (
    hashSyncDocId(MASTER_DOC_ID) === MASTER_DOC_ID_SHA256 &&
    hashSyncDocId(COMPANION_SMOKE_FREE_DOC_ID) === COMPANION_SMOKE_FREE_DOC_ID_SHA256
  );
}

export function resolveSyncDocId(idOrDigest: string): string {
  if (idOrDigest === MASTER_DOC_ID_SHA256) {
    return MASTER_DOC_ID;
  }
  if (idOrDigest === COMPANION_SMOKE_FREE_DOC_ID_SHA256) {
    return COMPANION_SMOKE_FREE_DOC_ID;
  }
  return idOrDigest;
}

export function toSyncDocDigest(idOrDigest: string): string {
  if (idOrDigest.startsWith('sha256:')) {
    return idOrDigest;
  }
  if (idOrDigest === 'env:MASTER_DOC_ID') {
    return MASTER_DOC_ID_SHA256;
  }
  if (idOrDigest === 'env:COMPANION_DOC_ID') {
    return COMPANION_SMOKE_FREE_DOC_ID_SHA256;
  }
  return hashSyncDocId(idOrDigest);
}

function isAllowedSyncDocTarget(token: string): boolean {
  if (token === 'env:MASTER_DOC_ID' && MASTER_DOC_ID === 'env:MASTER_DOC_ID') {
    return true;
  }
  if (token === 'env:COMPANION_DOC_ID' && COMPANION_SMOKE_FREE_DOC_ID === 'env:COMPANION_DOC_ID') {
    return true;
  }
  return ALLOWED_DOC_ID_DIGESTS.has(hashSyncDocId(token));
}

export type WorkspaceBinary = 'gdrive' | 'gdocs';

export type ReadOnlyViolationReason =
  | 'unsupported-binary'
  | 'non-readonly-namespace'
  | 'forbidden-verb'
  | 'unallowed-subcommand'
  | 'unallowed-doc-id'
  | 'unsafe-argument';

export class ReadOnlyViolationError extends Error {
  override readonly name = 'ReadOnlyViolationError';
  readonly reason: ReadOnlyViolationReason;
  readonly commandPreview: string;

  constructor(reason: ReadOnlyViolationReason, commandPreview: string, detail: string) {
    super(`[ReadOnlyViolationError:${reason}] ${detail} (command: ${commandPreview})`);
    this.reason = reason;
    this.commandPreview = commandPreview;
  }
}

export interface ValidatedWorkspaceCommand {
  readonly binary: WorkspaceBinary;
  readonly subcommand: string;
  readonly targetDocId: string;
  readonly args: readonly string[];
}

export type WorkspaceCommandExecutor = (
  binary: WorkspaceBinary,
  args: readonly string[],
) => Promise<string>;

const ALLOWED_SUBCOMMANDS: Readonly<Record<WorkspaceBinary, ReadonlySet<string>>> = {
  gdrive: new Set(['info', 'revisions', 'list-comments', 'url', 'capabilities']),
  gdocs: new Set(['list-tabs', 'read', 'get-url', 'toc', 'structure', 'dump-body']),
};

const FORBIDDEN_MUTATING_TOKENS: ReadonlySet<string> = new Set([
  'mutate',
  'write',
  'update',
  'delete',
  'delete-doc',
  'delete-tab',
  'delete-comment',
  'create',
  'create-tab',
  'create-shortcut',
  'create-from-template',
  'sed',
  'import-md',
  'trash',
  'untrash',
  'empty-trash',
  'share',
  'remove-permission',
  'upload',
  'mkdir',
  'cp',
  'mv',
  'rename',
  'rename-tab',
  'move-tab',
  'duplicate-tab',
  'batch',
  'append',
  'replace',
  'insert',
  'clear',
  'sync',
  'add-comment',
  'reply-comment',
  'resolve-comment',
  'update-table',
  'format-text',
  'format-named-styles',
  'auto-fit-tables',
  'insert-chip',
  'insert-image',
  'insert-image-from-file',
  'replace-image',
  'replace-image-from-file',
  'replace-image-safe',
  'set-alt-text',
  'merge-cells',
]);

function normalizeFlagOrVerbToken(raw: string): string {
  const withoutDashes = raw.replace(/^-+/, '');
  const eqIdx = withoutDashes.indexOf('=');
  return (eqIdx >= 0 ? withoutDashes.slice(0, eqIdx) : withoutDashes).toLowerCase();
}

export function assertReadOnlyWorkspaceCommand(
  binary: string,
  args: readonly string[],
): ValidatedWorkspaceCommand {
  const preview = `${binary} ${args.join(' ')}`.trim();

  if (binary !== 'gdrive' && binary !== 'gdocs') {
    throw new ReadOnlyViolationError(
      'unsupported-binary',
      preview,
      `Only "gdrive" and "gdocs" CLIs are permitted; received "${binary}".`,
    );
  }

  for (const arg of args) {
    if (arg.includes('\0') || arg.includes('\n') || arg.includes('\r')) {
      throw new ReadOnlyViolationError(
        'unsafe-argument',
        preview,
        'Arguments must not contain control or newline characters.',
      );
    }
    const normalized = normalizeFlagOrVerbToken(arg);
    if (FORBIDDEN_MUTATING_TOKENS.has(normalized)) {
      throw new ReadOnlyViolationError(
        'forbidden-verb',
        preview,
        `Mutating token "${arg}" is strictly prohibited on upstream Google Docs.`,
      );
    }
  }

  const namespace = args[0];
  if (namespace !== 'readonly') {
    throw new ReadOnlyViolationError(
      'non-readonly-namespace',
      preview,
      `First argument must be "readonly"; received "${namespace ?? '<empty>'}".`,
    );
  }

  const subcommand = args[1];
  if (!subcommand || !ALLOWED_SUBCOMMANDS[binary].has(subcommand)) {
    throw new ReadOnlyViolationError(
      'unallowed-subcommand',
      preview,
      `Subcommand "${subcommand ?? '<empty>'}" is not in the read-only allowlist for ${binary}.`,
    );
  }

  const targetDocId = args[2];
  if (!targetDocId || targetDocId.startsWith('-') || !isAllowedSyncDocTarget(targetDocId)) {
    throw new ReadOnlyViolationError(
      'unallowed-doc-id',
      preview,
      `Target document ID "${targetDocId ?? '<missing>'}" is not in ALLOWED_SYNC_DOC_IDS.`,
    );
  }

  // Ensure no secondary positional document IDs outside ALLOWED_SYNC_DOC_IDS sneak into trailing args
  for (let i = 3; i < args.length; i += 1) {
    const token = args[i];
    if (token === undefined) {
      continue;
    }
    if (token === '--tab' || token === '--resource-key' || token === '--project' || token === '--project_id' || token === '--quota_project_id') {
      i += 1;
      continue;
    }
    if (!token.startsWith('-') && !isAllowedSyncDocTarget(token)) {
      throw new ReadOnlyViolationError(
        'unallowed-doc-id',
        preview,
        `Unexpected positional argument "${token}" outside ALLOWED_SYNC_DOC_IDS.`,
      );
    }
  }

  return {
    binary,
    subcommand,
    targetDocId,
    args: [...args],
  };
}

export const defaultWorkspaceCommandExecutor: WorkspaceCommandExecutor = (
  binary,
  args,
) =>
  new Promise<string>((resolvePromise, rejectPromise) => {
    if (args[2]?.startsWith('env:')) {
      rejectPromise(
        new Error(
          'MASTER_DOC_ID and COMPANION_DOC_ID must be configured in gitignored .env before running live Workspace sync.',
        ),
      );
      return;
    }
    execFile(
      binary,
      [...args],
      {
        shell: false,
        encoding: 'utf8',
        maxBuffer: 24 * 1024 * 1024,
      },
      (error, stdout, stderr) => {
        if (error) {
          const detail = stderr ? stderr.trim() : error.message;
          rejectPromise(
            new Error(`${binary} ${args.join(' ')} failed: ${detail || error.message}`),
          );
          return;
        }
        resolvePromise(stdout);
      },
    );
  });

export async function executeReadOnlyWorkspaceCommand(
  binary: string,
  args: readonly string[],
  executor: WorkspaceCommandExecutor = defaultWorkspaceCommandExecutor,
): Promise<string> {
  const validated = assertReadOnlyWorkspaceCommand(binary, args);
  return executor(validated.binary, validated.args);
}
