import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import {
  DrivePublishTargetError,
  STAGED_DRIVE_HTML_FILENAME,
  assertSafeDrivePublishTarget,
  buildInPlaceDriveUpdateArgs,
  publishPreviewToDrive,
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

describe('Google Drive In-Place HTML Publisher Guardrail (scripts/publish-drive.ts)', () => {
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

  it('runs build+validate gates first, stages Holiday_Trip_Companion.html, executes ONLY in-place update + readonly url, and aborts before gdrive on secret leaks', () => {
    const dir = createTempDir();
    const previewHtmlPath = join(dir, 'holiday-trip-preview.html');
    const stagedHtmlPath = join(dir, STAGED_DRIVE_HTML_FILENAME);
    const safeTarget = '1SyntheticSafeHtmlTargetFileId987654321';

    writeFileSync(
      previewHtmlPath,
      '<!doctype html><html><body><div id="app">Clean Pre-Rendered Preview</div></body></html>',
      'utf8',
    );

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
        return 'Updated\n';
      },
    });

    expect(callOrder).toEqual([
      'build-and-validate',
      'gdrive:mutate:update',
      'gdrive:readonly:url',
    ]);
    expect(gdriveCalls).toEqual([
      ['mutate', 'update', safeTarget, stagedHtmlPath, '--mime-type', 'text/html'],
      ['readonly', 'url', safeTarget],
    ]);
    expect(existsSync(stagedHtmlPath)).toBe(true);
    expect(readFileSync(stagedHtmlPath, 'utf8')).toBe(readFileSync(previewHtmlPath, 'utf8'));
    expect(summary.driveUrl).toBe('https://example.invalid/drive-preview-link');

    // Now inject a synthetic dollar-rate secret leak into previewHtmlPath and prove gdrive is NEVER called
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
});
