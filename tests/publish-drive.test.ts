import { createHash } from 'node:crypto';
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import {
  DRIVE_OUT_OF_SYNC_BANNER,
  DriveOutOfSyncError,
  DrivePublishTargetError,
  STAGED_DRIVE_HTML_FILENAME,
  assertSafeDrivePublishTarget,
  buildInPlaceDriveUpdateArgs,
  parsePublishDriveCliArgs,
  publishPreviewToDrive,
  verifyDriveParity,
} from '../scripts/publish-drive.ts';
import {
  COMPANION_SMOKE_FREE_DOC_ID,
  MASTER_DOC_ID,
  ReadOnlyViolationError,
  assertReadOnlyWorkspaceCommand,
} from '../src/sync/index.ts';

const tempDirs: string[] = [];

function createTempDir(): string {
  const dir = mkdtempSync(join(tmpdir(), 'holiday-publish-drive-'));
  tempDirs.push(dir);
  return dir;
}

afterEach(() => {
  while (tempDirs.length > 0) {
    const dir = tempDirs.pop();
    if (dir) {
      rmSync(dir, { recursive: true, force: true });
    }
  }
});

describe('Google Drive In-Place HTML Publisher & Parity Gate (scripts/publish-drive.ts)', () => {
  it('rejects empty, placeholder, flag-like, or malformed DRIVE_PREVIEW_FILE_ID values', () => {
    expect(() =>
      assertSafeDrivePublishTarget({
        drivePreviewFileId: '',
        masterDocId: '1SyntheticMasterDocIdToken0000000000000001',
        companionDocId: '1SyntheticCompanionDocIdToken000000000002',
      }),
    ).toThrow(DrivePublishTargetError);

    expect(() =>
      assertSafeDrivePublishTarget({
        drivePreviewFileId: '   ',
      }),
    ).toThrow(/missing-drive-file-id/);

    for (const invalid of [
      'drive-preview-file-id-from-env',
      'master-doc-id-from-env',
      'companion-doc-id-from-env',
      'change-me',
      'env:DRIVE_PREVIEW_FILE_ID',
      'sha256:3455733282c960b5d298a894947bbd5e3b4d63e804abf49ed7181a2181681dd2',
      '--help',
      'short-id',
      '1InvalidWithSlash/Subpath0000000000000',
    ]) {
      expect(() =>
        assertSafeDrivePublishTarget({
          drivePreviewFileId: invalid,
        }),
      ).toThrow(/placeholder-or-invalid-drive-file-id/);
    }
  });

  it('strictly forbids DRIVE_PREVIEW_FILE_ID equal to MASTER_DOC_ID or COMPANION_DOC_ID (both direct match and SHA-256 digest match)', () => {
    const synthMaster = '1SyntheticMasterDocIdToken0000000000000001';
    const synthCompanion = '1SyntheticCompanionDocIdToken000000000002';

    expect(() =>
      assertSafeDrivePublishTarget({
        drivePreviewFileId: synthMaster,
        masterDocId: synthMaster,
        companionDocId: synthCompanion,
      }),
    ).toThrow(/matches-master-doc-id/);

    expect(() =>
      assertSafeDrivePublishTarget({
        drivePreviewFileId: synthCompanion,
        masterDocId: synthMaster,
        companionDocId: synthCompanion,
      }),
    ).toThrow(/matches-companion-doc-id/);

    // Also verify against real configured MASTER_DOC_ID / COMPANION_SMOKE_FREE_DOC_ID SHA-256 digests even if masterDocId/companionDocId options are omitted!
    if (!MASTER_DOC_ID.startsWith('env:')) {
      expect(() =>
        assertSafeDrivePublishTarget({
          drivePreviewFileId: MASTER_DOC_ID,
          masterDocId: null,
          companionDocId: null,
        }),
      ).toThrow(/matches-master-doc-id/);
    }

    if (!COMPANION_SMOKE_FREE_DOC_ID.startsWith('env:')) {
      expect(() =>
        assertSafeDrivePublishTarget({
          drivePreviewFileId: COMPANION_SMOKE_FREE_DOC_ID,
          masterDocId: null,
          companionDocId: null,
        }),
      ).toThrow(/matches-companion-doc-id/);
    }

    // Confirm src/sync/read-only-guard.ts remains 100% read-only for MASTER_DOC_ID & COMPANION_DOC_ID
    expect(() =>
      assertReadOnlyWorkspaceCommand('gdrive', [
        'mutate',
        'update',
        MASTER_DOC_ID,
        '/tmp/Holiday_Trip_Companion.html',
      ]),
    ).toThrow(ReadOnlyViolationError);
  });

  it('constructs ONLY in-place gdrive mutate update args for Holiday_Trip_Companion.html and rejects invalid staging filenames', () => {
    const safeTarget = '1SyntheticSafeHtmlTargetFileId987654321';
    const validated = assertSafeDrivePublishTarget({
      drivePreviewFileId: safeTarget,
      masterDocId: '1SyntheticMasterDocIdToken0000000000000001',
      companionDocId: '1SyntheticCompanionDocIdToken000000000002',
    });
    expect(validated).toBe(safeTarget);

    const args = buildInPlaceDriveUpdateArgs(validated, `/tmp/${STAGED_DRIVE_HTML_FILENAME}`);
    expect(args).toEqual([
      'mutate',
      'update',
      safeTarget,
      '/tmp/Holiday_Trip_Companion.html',
      '--mime-type',
      'text/html',
    ]);
    expect(args).not.toContain('share');
    expect(args).not.toContain('upload');

    expect(() => buildInPlaceDriveUpdateArgs(validated, '/tmp/wrong-name.html')).toThrow(
      /invalid-staged-html-path/,
    );
  });

  it('runs build+validate gates first, stages Holiday_Trip_Companion.html, executes in-place update + post-upload verifyDriveParity(), and aborts before gdrive on secret leaks', () => {
    const dir = createTempDir();
    const previewHtmlPath = join(dir, 'holiday-trip-preview.html');
    const stagedHtmlPath = join(dir, STAGED_DRIVE_HTML_FILENAME);
    const safeTarget = '1SyntheticSafeHtmlTargetFileId987654321';
    const cleanHtml =
      '<!doctype html><html><body><div id="app">Clean Pre-Rendered Preview</div></body></html>';

    writeFileSync(previewHtmlPath, cleanHtml, 'utf8');
    const expectedBytes = Buffer.from(cleanHtml, 'utf8');
    const expectedMd5 = createHash('md5').update(expectedBytes).digest('hex');

    const callOrder: string[] = [];
    const gdriveCalls: string[][] = [];

    const summary = publishPreviewToDrive({
      repoRoot: dir,
      previewHtmlPath,
      stagedHtmlPath,
      drivePreviewFileId: safeTarget,
      masterDocId: '1SyntheticMasterDocIdToken0000000000000001',
      companionDocId: '1SyntheticCompanionDocIdToken000000000002',
      runBuildAndValidate: () => {
        callOrder.push('build-and-validate');
      },
      executeGdrive: (args) => {
        callOrder.push(`gdrive:${args[0]}:${args[1]}`);
        gdriveCalls.push([...args]);
        if (args[0] === 'readonly' && args[1] === 'url') {
          return 'https://example.invalid/drive-preview-link\n';
        }
        if (args[0] === 'readonly' && args[1] === 'info') {
          return JSON.stringify({
            id: safeTarget,
            name: STAGED_DRIVE_HTML_FILENAME,
            mimeType: 'text/html',
            size: String(expectedBytes.byteLength),
            md5Checksum: expectedMd5,
            modifiedTime: '2026-11-30T03:03:23.226Z',
          });
        }
        return 'Updated\n';
      },
    });

    expect(callOrder).toEqual([
      'build-and-validate',
      'gdrive:mutate:update',
      'gdrive:readonly:url',
      'gdrive:readonly:info',
    ]);
    expect(gdriveCalls).toEqual([
      ['mutate', 'update', safeTarget, stagedHtmlPath, '--mime-type', 'text/html'],
      ['readonly', 'url', safeTarget],
      ['readonly', 'info', safeTarget, '--json'],
    ]);
    expect(existsSync(stagedHtmlPath)).toBe(true);
    expect(readFileSync(stagedHtmlPath, 'utf8')).toBe(readFileSync(previewHtmlPath, 'utf8'));
    expect(summary.driveUrl).toBe('https://example.invalid/drive-preview-link');
    expect(summary.parity.localMd5).toBe(expectedMd5);
    expect(summary.parity.remoteMd5).toBe(expectedMd5);
    expect(summary.parity.localSize).toBe(expectedBytes.byteLength);
    expect(summary.parity.remoteSize).toBe(expectedBytes.byteLength);

    // Fails post-upload verification if remote Drive returns stale MD5 after mutate update
    expect(() =>
      publishPreviewToDrive({
        repoRoot: dir,
        previewHtmlPath,
        stagedHtmlPath,
        drivePreviewFileId: safeTarget,
        runBuildAndValidate: () => {},
        executeGdrive: (args) => {
          if (args[0] === 'readonly' && args[1] === 'url') {
            return 'https://example.invalid/drive-preview-link\n';
          }
          if (args[0] === 'readonly' && args[1] === 'info') {
            return JSON.stringify({
              id: safeTarget,
              size: String(expectedBytes.byteLength),
              md5Checksum: '00000000000000000000000000000000',
              modifiedTime: '2026-11-30T03:03:23.226Z',
            });
          }
          return 'Updated\n';
        },
      }),
    ).toThrow(DriveOutOfSyncError);

    // Inject a synthetic dollar-rate secret leak into previewHtmlPath and prove gdrive is NEVER called
    const leakedRate = ['$', '650', '.00'].join('');
    writeFileSync(previewHtmlPath, `<p>Leaked hotel total ${leakedRate}</p>`, 'utf8');
    const leakedGdriveCalls: string[][] = [];

    expect(() =>
      publishPreviewToDrive({
        repoRoot: dir,
        previewHtmlPath,
        stagedHtmlPath,
        drivePreviewFileId: safeTarget,
        runBuildAndValidate: () => {},
        executeGdrive: (args) => {
          leakedGdriveCalls.push([...args]);
          return '';
        },
      }),
    ).toThrow(/SECRET LEAK/i);
    expect(leakedGdriveCalls).toEqual([]);
  });

  it('verifyDriveParity() PASSES when md5Checksum + size match (both metadata and readonly-download fallback) and strictly executes readonly gdrive commands', () => {
    const dir = createTempDir();
    const previewHtmlPath = join(dir, 'holiday-trip-preview.html');
    const safeTarget = '1SyntheticSafeHtmlTargetFileId987654321';
    const htmlPayload =
      '<!doctype html><html><body><main>Verified Drive Companion</main></body></html>';
    writeFileSync(previewHtmlPath, htmlPayload, 'utf8');

    const localBuf = Buffer.from(htmlPayload, 'utf8');
    const localMd5 = createHash('md5').update(localBuf).digest('hex');

    // Case 1: gdrive readonly info --json returns md5Checksum directly
    const infoCalls: string[][] = [];
    const metadataParity = verifyDriveParity({
      repoRoot: dir,
      previewHtmlPath,
      drivePreviewFileId: safeTarget,
      masterDocId: '1SyntheticMasterDocIdToken0000000000000001',
      companionDocId: '1SyntheticCompanionDocIdToken000000000002',
      executeGdrive: (args) => {
        infoCalls.push([...args]);
        return JSON.stringify({
          id: safeTarget,
          name: STAGED_DRIVE_HTML_FILENAME,
          mimeType: 'text/html',
          size: String(localBuf.byteLength),
          md5Checksum: localMd5.toUpperCase(),
          modifiedTime: '2026-11-30T03:03:23.226Z',
        });
      },
    });

    expect(infoCalls).toEqual([['readonly', 'info', safeTarget, '--json']]);
    expect(metadataParity.md5Source).toBe('drive-info-metadata');
    expect(metadataParity.localMd5).toBe(localMd5);
    expect(metadataParity.remoteMd5).toBe(localMd5);
    expect(metadataParity.localSize).toBe(localBuf.byteLength);
    expect(metadataParity.remoteSize).toBe(localBuf.byteLength);

    // Case 2: gdrive readonly info --json omits md5Checksum (matching live Go CLI) -> falls back to readonly download
    const fallbackCalls: string[][] = [];
    const downloadParity = verifyDriveParity({
      repoRoot: dir,
      previewHtmlPath,
      drivePreviewFileId: safeTarget,
      executeGdrive: (args) => {
        fallbackCalls.push([...args]);
        if (args[0] === 'readonly' && args[1] === 'info') {
          return JSON.stringify({
            id: safeTarget,
            name: STAGED_DRIVE_HTML_FILENAME,
            mimeType: 'text/html',
            size: String(localBuf.byteLength),
            modifiedTime: '2026-11-30T03:03:23.226Z',
          });
        }
        if (args[0] === 'readonly' && args[1] === 'download') {
          const outIdx = args.indexOf('--out');
          const outFile = outIdx >= 0 ? args[outIdx + 1] : undefined;
          if (!outFile) {
            throw new Error('Missing --out argument');
          }
          writeFileSync(outFile, htmlPayload, 'utf8');
          return `Downloaded to ${outFile}\n`;
        }
        throw new Error(`Unexpected gdrive call: ${args.join(' ')}`);
      },
    });

    expect(fallbackCalls).toHaveLength(2);
    expect(fallbackCalls[0]).toEqual(['readonly', 'info', safeTarget, '--json']);
    expect(fallbackCalls[1]?.slice(0, 4)).toEqual(['readonly', 'download', safeTarget, '--out']);
    expect(downloadParity.md5Source).toBe('readonly-download');
    expect(downloadParity.remoteMd5).toBe(localMd5);
    expect(downloadParity.remoteSha256).toBe(downloadParity.localSha256);
  });

  it('verifyDriveParity() throws typed DriveOutOfSyncError ("GOOGLE DRIVE OUT OF SYNC — run npm run ship") when md5Checksum, size, local file, or trashed state differs', () => {
    const dir = createTempDir();
    const previewHtmlPath = join(dir, 'holiday-trip-preview.html');
    const safeTarget = '1SyntheticSafeHtmlTargetFileId987654321';
    const htmlPayload =
      '<!doctype html><html><body><main>Version B Local Build</main></body></html>';

    // 1. Missing local preview file
    expect(() =>
      verifyDriveParity({
        repoRoot: dir,
        previewHtmlPath,
        drivePreviewFileId: safeTarget,
        executeGdrive: () => '{}',
      }),
    ).toThrow(DriveOutOfSyncError);

    writeFileSync(previewHtmlPath, htmlPayload, 'utf8');
    const localSize = Buffer.byteLength(htmlPayload, 'utf8');

    // 2. Size mismatch
    let caughtSizeErr: unknown;
    try {
      verifyDriveParity({
        repoRoot: dir,
        previewHtmlPath,
        drivePreviewFileId: safeTarget,
        executeGdrive: () =>
          JSON.stringify({
            id: safeTarget,
            size: String(localSize + 42),
            md5Checksum: 'aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa',
            modifiedTime: '2026-11-30T03:03:23.226Z',
          }),
      });
    } catch (err: unknown) {
      caughtSizeErr = err;
    }
    expect(caughtSizeErr).toBeInstanceOf(DriveOutOfSyncError);
    expect((caughtSizeErr as DriveOutOfSyncError).reason).toBe('size-mismatch');
    expect((caughtSizeErr as DriveOutOfSyncError).message).toContain(DRIVE_OUT_OF_SYNC_BANNER);

    // 3. MD5 mismatch via info.md5Checksum with identical byte size
    let caughtMd5Err: unknown;
    try {
      verifyDriveParity({
        repoRoot: dir,
        previewHtmlPath,
        drivePreviewFileId: safeTarget,
        executeGdrive: () =>
          JSON.stringify({
            id: safeTarget,
            size: String(localSize),
            md5Checksum: 'ffffffffffffffffffffffffffffffff',
            modifiedTime: '2026-11-30T03:03:23.226Z',
          }),
      });
    } catch (err: unknown) {
      caughtMd5Err = err;
    }
    expect(caughtMd5Err).toBeInstanceOf(DriveOutOfSyncError);
    expect((caughtMd5Err as DriveOutOfSyncError).reason).toBe('md5-mismatch');
    expect((caughtMd5Err as DriveOutOfSyncError).message).toContain(DRIVE_OUT_OF_SYNC_BANNER);

    // 4. MD5 mismatch via readonly-download fallback (single-character drift with identical byte size!)
    const staleSameLengthHtml = htmlPayload.replace('Version B', 'Version A');
    expect(Buffer.byteLength(staleSameLengthHtml, 'utf8')).toBe(localSize);

    let caughtDownloadMd5Err: unknown;
    try {
      verifyDriveParity({
        repoRoot: dir,
        previewHtmlPath,
        drivePreviewFileId: safeTarget,
        executeGdrive: (args) => {
          if (args[0] === 'readonly' && args[1] === 'info') {
            return JSON.stringify({
              id: safeTarget,
              size: String(localSize),
              modifiedTime: '2026-11-30T03:03:23.226Z',
            });
          }
          const outFile = args[args.indexOf('--out') + 1];
          if (outFile) {
            writeFileSync(outFile, staleSameLengthHtml, 'utf8');
          }
          return 'Downloaded\n';
        },
      });
    } catch (err: unknown) {
      caughtDownloadMd5Err = err;
    }
    expect(caughtDownloadMd5Err).toBeInstanceOf(DriveOutOfSyncError);
    expect((caughtDownloadMd5Err as DriveOutOfSyncError).reason).toBe('md5-mismatch');
    expect((caughtDownloadMd5Err as DriveOutOfSyncError).message).toContain(
      DRIVE_OUT_OF_SYNC_BANNER,
    );

    // 5. Secret leak in local preview aborts before calling gdrive
    const leakedRate = ['$', '499', '.00'].join('');
    writeFileSync(previewHtmlPath, `<p>Secret rate ${leakedRate}</p>`, 'utf8');
    let gdriveInvokedOnLeak = false;
    expect(() =>
      verifyDriveParity({
        repoRoot: dir,
        previewHtmlPath,
        drivePreviewFileId: safeTarget,
        executeGdrive: () => {
          gdriveInvokedOnLeak = true;
          return '{}';
        },
      }),
    ).toThrow(/SECRET LEAK/i);
    expect(gdriveInvokedOnLeak).toBe(false);
  });

  it('parses --verify-only, --json, and --help CLI flags in parsePublishDriveCliArgs', () => {
    expect(parsePublishDriveCliArgs([])).toEqual({
      verifyOnly: false,
      json: false,
      help: false,
    });
    expect(parsePublishDriveCliArgs(['--verify-only', '--json'])).toEqual({
      verifyOnly: true,
      json: true,
      help: false,
    });
    expect(parsePublishDriveCliArgs(['-h'])).toEqual({
      verifyOnly: false,
      json: false,
      help: true,
    });
    expect(() => parsePublishDriveCliArgs(['--bogus'])).toThrow(/Unknown flag/);
  });
});
