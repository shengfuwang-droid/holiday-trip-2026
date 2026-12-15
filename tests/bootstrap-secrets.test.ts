import { execFileSync } from 'node:child_process';
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  statSync,
  symlinkSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import {
  ALLOWED_ARCHIVE_ENTRIES,
  SECRETS_ARCHIVE_NAME,
  SecretsBootstrapError,
  assertSafeArchiveEntries,
  assertSafeSecretsArchiveFile,
  backupLocalSecrets,
  bootstrapLocalSecrets,
  parseSecretsCliArgs,
} from '../scripts/bootstrap-secrets.ts';
import { loadDrivePreviewFileIdFromEnv } from '../scripts/env-loader.ts';
import { COMPANION_SMOKE_FREE_DOC_ID, MASTER_DOC_ID } from '../src/sync/index.ts';
import { isPlainObject, scanForSecretLeaks } from '../src/validation/index.ts';

const tempDirs: string[] = [];

function createTempDir(prefix = 'holiday-bootstrap-secrets-'): string {
  const dir = mkdtempSync(join(tmpdir(), prefix));
  tempDirs.push(dir);
  return dir;
}

function buildSyntheticEnvContent(): string {
  return [
    'VAULT_PIN=change-me',
    'MASTER_DOC_ID=master-doc-id-from-env',
    'COMPANION_DOC_ID=companion-doc-id-from-env',
    'DRIVE_PREVIEW_FILE_ID=drive-preview-file-id-from-env',
    '',
  ].join('\n');
}

function buildSyntheticVaultJson(): string {
  return JSON.stringify(
    {
      schemaVersion: 1,
      generatedAt: '2026-12-14T18:00:00.000Z',
      records: {
        'vault-test-1': {
          id: 'vault-test-1',
          category: 'note',
          title: { en: 'Synthetic Test Record', 'zh-TW': 'Synthetic Test Record' },
          dateLabel: 'Dec 19, 2026',
          confirmationCodes: ['TEST1234'],
        },
      },
    },
    null,
    2,
  );
}

const SYNTHETIC_ARCHIVE_ID = '9SyntheticPrivateArchiveFileId000001';
const SYNTHETIC_MASTER_ID = '9SyntheticMasterDocIdToken0000000001';
const SYNTHETIC_COMPANION_ID = '9SyntheticCompanionDocIdToken0000002';
const SYNTHETIC_PREVIEW_ID = '9SyntheticPreviewHtmlFileId000000003';

afterEach(() => {
  while (tempDirs.length > 0) {
    const dir = tempDirs.pop();
    if (dir) {
      rmSync(dir, { recursive: true, force: true });
    }
  }
});

describe('Owner-Only Google Drive Secrets Bootstrap & Backup (scripts/bootstrap-secrets.ts)', () => {
  it('parses CLI flags accurately and rejects invalid or conflicting flag combinations', () => {
    expect(parseSecretsCliArgs(['--bootstrap'])).toEqual({
      mode: 'bootstrap',
      bootstrap: true,
      backup: false,
      force: false,
      createIfMissing: false,
      json: false,
      help: false,
    });

    expect(
      parseSecretsCliArgs(['--bootstrap', '--force', '--json', '--repo-root', '/tmp/fresh-vm']),
    ).toEqual({
      mode: 'bootstrap',
      bootstrap: true,
      backup: false,
      force: true,
      createIfMissing: false,
      json: true,
      help: false,
      repoRoot: '/tmp/fresh-vm',
    });

    expect(
      parseSecretsCliArgs(['--backup', '--create-if-missing', '--json', '--repo-root=/tmp/r']),
    ).toEqual({
      mode: 'backup',
      bootstrap: false,
      backup: true,
      force: false,
      createIfMissing: true,
      json: true,
      help: false,
      repoRoot: '/tmp/r',
    });

    expect(parseSecretsCliArgs(['--help'])).toMatchObject({ mode: 'help', help: true });

    expect(() => parseSecretsCliArgs(['--unknown-flag'])).toThrow(SecretsBootstrapError);
    expect(() => parseSecretsCliArgs(['--unknown-flag'])).toThrow(/invalid-cli-args/);
    expect(() => parseSecretsCliArgs(['--bootstrap', '--backup'])).toThrow(/invalid-cli-args/);
    expect(() => parseSecretsCliArgs([])).toThrow(/invalid-cli-args/);
    expect(() => parseSecretsCliArgs(['--bootstrap', '--create-if-missing'])).toThrow(
      /invalid-cli-args/,
    );
    expect(() => parseSecretsCliArgs(['--backup', '--force'])).toThrow(/invalid-cli-args/);
    expect(() => parseSecretsCliArgs(['--bootstrap', '--repo-root'])).toThrow(/invalid-cli-args/);
  });

  it('assertSafeSecretsArchiveFile refuses shared, trashed, misnamed, non-owned, or restricted Drive IDs', () => {
    const valid = assertSafeSecretsArchiveFile(
      {
        id: SYNTHETIC_ARCHIVE_ID,
        name: SECRETS_ARCHIVE_NAME,
        shared: false,
        trashed: false,
        ownedByMe: true,
        permissions: [{ role: 'owner', type: 'user' }],
        modifiedTime: '2026-12-14T18:00:00.000Z',
      },
      {
        masterDocId: SYNTHETIC_MASTER_ID,
        companionDocId: SYNTHETIC_COMPANION_ID,
        drivePreviewFileId: SYNTHETIC_PREVIEW_ID,
      },
    );
    expect(valid.id).toBe(SYNTHETIC_ARCHIVE_ID);
    expect(valid.shared).toBe(false);
    expect(valid.trashed).toBe(false);
    expect(valid.idSha256).toMatch(/^sha256:[0-9a-f]{64}$/);

    // Go CLI omitempty omits shared/trashed when false
    expect(
      assertSafeSecretsArchiveFile(
        {
          id: SYNTHETIC_ARCHIVE_ID,
          name: SECRETS_ARCHIVE_NAME,
          permissions: [{ role: 'owner', type: 'user' }],
        },
        {
          masterDocId: SYNTHETIC_MASTER_ID,
          companionDocId: SYNTHETIC_COMPANION_ID,
          drivePreviewFileId: SYNTHETIC_PREVIEW_ID,
        },
      ).shared,
    ).toBe(false);

    // Refuses shared: true
    expect(() =>
      assertSafeSecretsArchiveFile({
        id: SYNTHETIC_ARCHIVE_ID,
        name: SECRETS_ARCHIVE_NAME,
        shared: true,
      }),
    ).toThrow(/shared-file/);

    // Refuses anyone / non-owner permission even if shared field is omitted
    expect(() =>
      assertSafeSecretsArchiveFile({
        id: SYNTHETIC_ARCHIVE_ID,
        name: SECRETS_ARCHIVE_NAME,
        permissions: [
          { role: 'owner', type: 'user' },
          { role: 'reader', type: 'anyone' },
        ],
      }),
    ).toThrow(/shared-file/);

    expect(() =>
      assertSafeSecretsArchiveFile({
        id: SYNTHETIC_ARCHIVE_ID,
        name: SECRETS_ARCHIVE_NAME,
        permissions: [{ role: 'reader', type: 'user' }],
      }),
    ).toThrow(/shared-file/);

    // Refuses ownedByMe: false
    expect(() =>
      assertSafeSecretsArchiveFile({
        id: SYNTHETIC_ARCHIVE_ID,
        name: SECRETS_ARCHIVE_NAME,
        ownedByMe: false,
      }),
    ).toThrow(/not-owned-by-me/);

    // Refuses trashed: true
    expect(() =>
      assertSafeSecretsArchiveFile({
        id: SYNTHETIC_ARCHIVE_ID,
        name: SECRETS_ARCHIVE_NAME,
        trashed: true,
      }),
    ).toThrow(/trashed-file/);

    // Refuses unexpected filename
    expect(() =>
      assertSafeSecretsArchiveFile({
        id: SYNTHETIC_ARCHIVE_ID,
        name: 'other-archive.tar.gz',
        shared: false,
      }),
    ).toThrow(/unexpected-name/);

    // Refuses restricted upstream Doc & Drive preview IDs (explicit & env/SHA-256 digest)
    for (const restricted of [SYNTHETIC_MASTER_ID, SYNTHETIC_COMPANION_ID, SYNTHETIC_PREVIEW_ID]) {
      expect(() =>
        assertSafeSecretsArchiveFile(
          {
            id: restricted,
            name: SECRETS_ARCHIVE_NAME,
            shared: false,
          },
          {
            masterDocId: SYNTHETIC_MASTER_ID,
            companionDocId: SYNTHETIC_COMPANION_ID,
            drivePreviewFileId: SYNTHETIC_PREVIEW_ID,
          },
        ),
      ).toThrow(/restricted-file-id/);
    }

    const realDrivePreviewId = loadDrivePreviewFileIdFromEnv();
    for (const realRestricted of [MASTER_DOC_ID, COMPANION_SMOKE_FREE_DOC_ID, realDrivePreviewId]) {
      if (realRestricted && !realRestricted.startsWith('env:')) {
        expect(() =>
          assertSafeSecretsArchiveFile(
            {
              id: realRestricted,
              name: SECRETS_ARCHIVE_NAME,
              shared: false,
            },
            {
              masterDocId: null,
              companionDocId: null,
              drivePreviewFileId: null,
            },
          ),
        ).toThrow(/restricted-file-id/);
      }
    }
  });

  it('assertSafeArchiveEntries accepts exact or ./-prefixed allowlisted entries and rejects traversal, absolute, symlink, or unexpected entries', () => {
    expect(assertSafeArchiveEntries(['.env', 'data/vault.secrets.local.json'])).toEqual([
      '.env',
      'data/vault.secrets.local.json',
    ]);

    expect(assertSafeArchiveEntries(['./.env', './data/vault.secrets.local.json'])).toEqual([
      '.env',
      'data/vault.secrets.local.json',
    ]);

    expect(ALLOWED_ARCHIVE_ENTRIES.size).toBe(2);

    // Path traversal, absolute paths, symlink indicators, unexpected files, duplicates
    for (const badEntries of [
      ['../.bashrc', '.env', 'data/vault.secrets.local.json'],
      ['/etc/passwd', '.env', 'data/vault.secrets.local.json'],
      ['.env', 'data/../../.env', 'data/vault.secrets.local.json'],
      ['.env', 'data/vault.secrets.local.json', 'unexpected.txt'],
      ['.env -> /etc/passwd', 'data/vault.secrets.local.json'],
      ['.env', './.env', 'data/vault.secrets.local.json'],
      ['data/', '.env', 'data/vault.secrets.local.json'],
    ]) {
      expect(() => assertSafeArchiveEntries(badEntries)).toThrow(/unsafe-archive-entry/);
    }

    // Missing required file
    expect(() => assertSafeArchiveEntries(['.env'])).toThrow(/missing-required-entry/);
    expect(() => assertSafeArchiveEntries(['data/vault.secrets.local.json'])).toThrow(
      /missing-required-entry/,
    );
  });

  it('bootstrapLocalSecrets skips Drive when both local files exist unless --force is set, and downloads + extracts + chmods 0600 when missing', () => {
    const repoDir = createTempDir('holiday-bs-present-');
    mkdirSync(join(repoDir, 'data'), { recursive: true });
    writeFileSync(join(repoDir, '.env'), buildSyntheticEnvContent(), 'utf8');
    writeFileSync(join(repoDir, 'data/vault.secrets.local.json'), buildSyntheticVaultJson(), 'utf8');

    const gdriveCalls: string[][] = [];
    const tarCalls: string[][] = [];

    const skipped = bootstrapLocalSecrets({
      repoRoot: repoDir,
      runGdrive: (args) => {
        gdriveCalls.push([...args]);
        return '[]';
      },
      runTar: (args) => {
        tarCalls.push([...args]);
        return '';
      },
      log: () => {},
    });

    expect(skipped).toEqual({
      status: 'already-present',
      downloaded: false,
      files: ['.env', 'data/vault.secrets.local.json'],
    });
    expect(gdriveCalls).toHaveLength(0);
    expect(tarCalls).toHaveLength(0);

    // Now test fresh-VM missing files (and real tar.gz extraction with chmod 600)
    const freshRepoDir = createTempDir('holiday-bs-fresh-');
    const sourceDir = createTempDir('holiday-bs-src-');
    mkdirSync(join(sourceDir, 'data'), { recursive: true });
    const envContent = buildSyntheticEnvContent();
    const vaultContent = buildSyntheticVaultJson();
    writeFileSync(join(sourceDir, '.env'), envContent, { mode: 0o644 });
    writeFileSync(join(sourceDir, 'data/vault.secrets.local.json'), vaultContent, { mode: 0o644 });

    const fixtureTar = join(sourceDir, SECRETS_ARCHIVE_NAME);
    execFileSync('tar', ['-czf', fixtureTar, '-C', sourceDir, '.env', 'data/vault.secrets.local.json'], {
      shell: false,
    });

    const freshGdriveCalls: string[][] = [];
    const result = bootstrapLocalSecrets({
      repoRoot: freshRepoDir,
      restrictedIds: {
        masterDocId: SYNTHETIC_MASTER_ID,
        companionDocId: SYNTHETIC_COMPANION_ID,
        drivePreviewFileId: SYNTHETIC_PREVIEW_ID,
      },
      runGdrive: (args) => {
        freshGdriveCalls.push([...args]);
        if (args[0] === 'readonly' && args[1] === 'search') {
          return JSON.stringify([
            {
              id: SYNTHETIC_ARCHIVE_ID,
              name: SECRETS_ARCHIVE_NAME,
              shared: false,
              trashed: false,
              permissions: [{ role: 'owner', type: 'user' }],
            },
          ]);
        }
        if (args[0] === 'readonly' && args[1] === 'download') {
          const outIdx = args.indexOf('--out');
          const outPath = args[outIdx + 1];
          if (!outPath) {
            throw new Error('Missing --out path');
          }
          writeFileSync(outPath, readFileSync(fixtureTar));
          return '';
        }
        throw new Error(`Unexpected gdrive command: ${args.join(' ')}`);
      },
      log: () => {},
    });

    expect(result.status).toBe('bootstrapped');
    expect(result.downloaded).toBe(true);
    expect(result.archiveFileIdSha256).toMatch(/^sha256:[0-9a-f]{64}$/);
    expect(freshGdriveCalls).toHaveLength(2);
    expect(freshGdriveCalls[0]).toEqual([
      'readonly',
      'search',
      '--name-exact',
      SECRETS_ARCHIVE_NAME,
      '--json',
    ]);
    expect(freshGdriveCalls[1]?.slice(0, 3)).toEqual(['readonly', 'download', SYNTHETIC_ARCHIVE_ID]);

    const restoredEnvPath = join(freshRepoDir, '.env');
    const restoredVaultPath = join(freshRepoDir, 'data/vault.secrets.local.json');
    expect(readFileSync(restoredEnvPath, 'utf8')).toBe(envContent);
    expect(readFileSync(restoredVaultPath, 'utf8')).toBe(vaultContent);
    expect(statSync(restoredEnvPath).mode & 0o777).toBe(0o600);
    expect(statSync(restoredVaultPath).mode & 0o777).toBe(0o600);

    // --force re-downloads even when both files exist
    const forced = bootstrapLocalSecrets({
      repoRoot: freshRepoDir,
      force: true,
      restrictedIds: {
        masterDocId: SYNTHETIC_MASTER_ID,
        companionDocId: SYNTHETIC_COMPANION_ID,
        drivePreviewFileId: SYNTHETIC_PREVIEW_ID,
      },
      runGdrive: (args) => {
        if (args[1] === 'search') {
          return JSON.stringify([
            {
              id: SYNTHETIC_ARCHIVE_ID,
              name: SECRETS_ARCHIVE_NAME,
              shared: false,
            },
          ]);
        }
        const outPath = args[args.indexOf('--out') + 1];
        if (outPath) {
          writeFileSync(outPath, readFileSync(fixtureTar));
        }
        return '';
      },
      log: () => {},
    });
    expect(forced.status).toBe('bootstrapped');
    expect(forced.downloaded).toBe(true);
  });

  it('bootstrapLocalSecrets rejects a gzipped tarball containing a symlink entry before extracting', () => {
    const evilSource = createTempDir('holiday-bs-symlink-src-');
    const targetRepo = createTempDir('holiday-bs-symlink-dst-');
    mkdirSync(join(evilSource, 'data'), { recursive: true });
    symlinkSync('/etc/passwd', join(evilSource, '.env'));
    writeFileSync(join(evilSource, 'data/vault.secrets.local.json'), buildSyntheticVaultJson(), 'utf8');

    const evilTar = join(evilSource, SECRETS_ARCHIVE_NAME);
    execFileSync('tar', ['-czf', evilTar, '-C', evilSource, '.env', 'data/vault.secrets.local.json'], {
      shell: false,
    });

    expect(() =>
      bootstrapLocalSecrets({
        repoRoot: targetRepo,
        restrictedIds: {
          masterDocId: SYNTHETIC_MASTER_ID,
          companionDocId: SYNTHETIC_COMPANION_ID,
          drivePreviewFileId: SYNTHETIC_PREVIEW_ID,
        },
        runGdrive: (args) => {
          if (args[1] === 'search') {
            return JSON.stringify([
              { id: SYNTHETIC_ARCHIVE_ID, name: SECRETS_ARCHIVE_NAME, shared: false },
            ]);
          }
          const outPath = args[args.indexOf('--out') + 1];
          if (outPath) {
            writeFileSync(outPath, readFileSync(evilTar));
          }
          return '';
        },
        log: () => {},
      }),
    ).toThrow(/unsafe-archive-entry/);

    expect(existsSync(join(targetRepo, '.env'))).toBe(false);
  });

  it('backupLocalSecrets updates in-place via gdrive mutate update without calling share or mutating restricted IDs', () => {
    const repoDir = createTempDir('holiday-backup-repo-');
    mkdirSync(join(repoDir, 'data'), { recursive: true });
    writeFileSync(join(repoDir, '.env'), buildSyntheticEnvContent(), 'utf8');
    writeFileSync(join(repoDir, 'data/vault.secrets.local.json'), buildSyntheticVaultJson(), 'utf8');

    const executedGdriveCalls: string[][] = [];
    const executedTarCalls: string[][] = [];
    let stagedTarPathSeen = '';

    const summary = backupLocalSecrets({
      repoRoot: repoDir,
      restrictedIds: {
        masterDocId: SYNTHETIC_MASTER_ID,
        companionDocId: SYNTHETIC_COMPANION_ID,
        drivePreviewFileId: SYNTHETIC_PREVIEW_ID,
      },
      runTar: (args) => {
        executedTarCalls.push([...args]);
        const outTar = args[1];
        if (outTar) {
          stagedTarPathSeen = outTar;
          writeFileSync(outTar, 'synthetic-tar-bytes', 'utf8');
        }
        return '';
      },
      runGdrive: (args) => {
        executedGdriveCalls.push([...args]);
        if (args[0] === 'readonly' && args[1] === 'search') {
          return JSON.stringify([
            {
              id: SYNTHETIC_ARCHIVE_ID,
              name: SECRETS_ARCHIVE_NAME,
              shared: false,
              permissions: [{ role: 'owner', type: 'user' }],
            },
          ]);
        }
        if (args[0] === 'mutate' && args[1] === 'update') {
          return '{"ok":true}';
        }
        if (args[0] === 'readonly' && args[1] === 'info') {
          return JSON.stringify({
            id: SYNTHETIC_ARCHIVE_ID,
            name: SECRETS_ARCHIVE_NAME,
            shared: false,
            ownedByMe: true,
            permissions: [{ role: 'owner', type: 'user' }],
          });
        }
        throw new Error(`Unexpected gdrive command: ${args.join(' ')}`);
      },
      log: () => {},
    });

    expect(summary).toMatchObject({
      status: 'updated',
      action: 'update',
      shared: false,
    });
    expect(summary.archiveFileIdSha256).toMatch(/^sha256:[0-9a-f]{64}$/);
    expect(executedTarCalls).toHaveLength(1);
    expect(executedTarCalls[0]?.slice(2)).toEqual([
      '-C',
      repoDir,
      '.env',
      'data/vault.secrets.local.json',
    ]);

    expect(executedGdriveCalls).toHaveLength(3);
    expect(executedGdriveCalls[1]).toEqual([
      'mutate',
      'update',
      SYNTHETIC_ARCHIVE_ID,
      stagedTarPathSeen,
      '--mime-type',
      'application/gzip',
    ]);

    // Never calls share
    for (const call of executedGdriveCalls) {
      expect(call).not.toContain('share');
    }

    // Ephemeral temp directory cleaned up in finally
    expect(existsSync(stagedTarPathSeen)).toBe(false);

    // Refuses to mutate a restricted file ID even if Drive search returned it
    expect(() =>
      backupLocalSecrets({
        repoRoot: repoDir,
        restrictedIds: {
          masterDocId: SYNTHETIC_MASTER_ID,
          companionDocId: SYNTHETIC_COMPANION_ID,
          drivePreviewFileId: SYNTHETIC_PREVIEW_ID,
        },
        runTar: (args) => {
          if (args[1]) {
            writeFileSync(args[1], 'bytes', 'utf8');
          }
          return '';
        },
        runGdrive: (args) => {
          if (args[1] === 'search') {
            return JSON.stringify([
              { id: SYNTHETIC_MASTER_ID, name: SECRETS_ARCHIVE_NAME, shared: false },
            ]);
          }
          throw new Error('Should never reach mutate on a restricted ID!');
        },
        log: () => {},
      }),
    ).toThrow(/restricted-file-id/);

    // Refuses to back up when vault JSON fails isBookingVaultPayload
    const badRepo = createTempDir('holiday-backup-bad-vault-');
    mkdirSync(join(badRepo, 'data'), { recursive: true });
    writeFileSync(join(badRepo, '.env'), buildSyntheticEnvContent(), 'utf8');
    writeFileSync(join(badRepo, 'data/vault.secrets.local.json'), '{"bad":true}', 'utf8');

    expect(() =>
      backupLocalSecrets({
        repoRoot: badRepo,
        runGdrive: () => {
          throw new Error('Should not call gdrive when vault payload is invalid');
        },
        log: () => {},
      }),
    ).toThrow(/invalid-vault-payload/);
  });

  it('backupLocalSecrets uploads owner-only archive when --create-if-missing is set and verifies shared !== true', () => {
    const repoDir = createTempDir('holiday-backup-create-');
    mkdirSync(join(repoDir, 'data'), { recursive: true });
    writeFileSync(join(repoDir, '.env'), buildSyntheticEnvContent(), 'utf8');
    writeFileSync(join(repoDir, 'data/vault.secrets.local.json'), buildSyntheticVaultJson(), 'utf8');

    // Without createIfMissing -> throws archive-not-found
    expect(() =>
      backupLocalSecrets({
        repoRoot: repoDir,
        runTar: (args) => {
          if (args[1]) {
            writeFileSync(args[1], 'bytes', 'utf8');
          }
          return '';
        },
        runGdrive: () => '[]',
        log: () => {},
      }),
    ).toThrow(/archive-not-found/);

    // With createIfMissing -> uploads and verifies info
    const calls: string[][] = [];
    const created = backupLocalSecrets({
      repoRoot: repoDir,
      createIfMissing: true,
      restrictedIds: {
        masterDocId: SYNTHETIC_MASTER_ID,
        companionDocId: SYNTHETIC_COMPANION_ID,
        drivePreviewFileId: SYNTHETIC_PREVIEW_ID,
      },
      runTar: (args) => {
        if (args[1]) {
          writeFileSync(args[1], 'bytes', 'utf8');
        }
        return '';
      },
      runGdrive: (args) => {
        calls.push([...args]);
        if (args[1] === 'search') {
          return '[]';
        }
        if (args[0] === 'mutate' && args[1] === 'upload') {
          return JSON.stringify({ id: SYNTHETIC_ARCHIVE_ID });
        }
        if (args[0] === 'readonly' && args[1] === 'info') {
          return JSON.stringify({
            id: SYNTHETIC_ARCHIVE_ID,
            name: SECRETS_ARCHIVE_NAME,
            ownedByMe: true,
            permissions: [{ role: 'owner', type: 'user' }],
          });
        }
        throw new Error(`Unexpected gdrive command: ${args.join(' ')}`);
      },
      log: () => {},
    });

    expect(created).toMatchObject({
      status: 'created',
      action: 'upload',
      shared: false,
    });
    expect(calls.map((c) => c.slice(0, 2))).toEqual([
      ['readonly', 'search'],
      ['mutate', 'upload'],
      ['readonly', 'info'],
    ]);
    for (const call of calls) {
      expect(call).not.toContain('share');
    }
  });

  it('wires package.json scripts and contains zero secret leaks in scripts/bootstrap-secrets.ts', () => {
    const repoRoot = resolve(import.meta.dirname, '..');
    const pkgRaw: unknown = JSON.parse(readFileSync(resolve(repoRoot, 'package.json'), 'utf8'));
    expect(isPlainObject(pkgRaw)).toBe(true);
    const scripts = isPlainObject(pkgRaw) && isPlainObject(pkgRaw['scripts']) ? pkgRaw['scripts'] : {};
    expect(scripts['bootstrap:secrets']).toBe('tsx scripts/bootstrap-secrets.ts --bootstrap');
    expect(scripts['backup:secrets']).toBe('tsx scripts/bootstrap-secrets.ts --backup');

    const leakScan = scanForSecretLeaks(
      [
        resolve(repoRoot, 'scripts/bootstrap-secrets.ts'),
        resolve(repoRoot, 'tests/bootstrap-secrets.test.ts'),
      ],
      undefined,
      { repoRoot },
    );
    expect(leakScan.clean).toBe(true);
    expect(leakScan.findings).toEqual([]);
  });
});
