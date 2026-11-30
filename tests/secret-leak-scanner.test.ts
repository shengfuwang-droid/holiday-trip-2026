import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import {
  type SecretsManifest,
  scanForSecretLeaks,
} from '../src/validation/secret-leak-scanner.ts';

const tempDirs: string[] = [];

function createTempDir(): string {
  const dir = mkdtempSync(join(tmpdir(), 'holiday-leak-scan-'));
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

const SYNTHETIC_MANIFEST: SecretsManifest = {
  confirmationCodes: ['SYNTHCONF99', 'DTF-TEST998877'],
  eTickets: [['027', '99999', '88888'].join('')],
  dollarAmounts: [['$', '799', '.50'].join('')],
  corporateIdNotes: [['Acme', 'corporate', 'ID'].join(' ')],
  privateUrls: [
    ['https://mail', 'google', 'com/mail/#all/thread-1'].join('.'),
    ['https://keep', 'google', 'com/?note=secret-note'].join('.'),
    ['https://fareharbor.com/waivers?shortname=test&', 'booking', 'Uuid=1111-2222'].join(''),
  ],
};

describe('scanForSecretLeaks seam', () => {
  it('passes cleanly on public files and encrypted base64 vault envelopes with zero secrets', () => {
    const dir = createTempDir();
    writeFileSync(
      join(dir, 'public-bundle.js'),
      'export const place = { id: "wynn", url: "https://www.google.com/maps/search/?api=1&query=Wynn" };',
      'utf8',
    );
    writeFileSync(
      join(dir, 'encrypted-vault.json'),
      JSON.stringify({
        version: 1,
        kdf: { algorithm: 'PBKDF2', hash: 'SHA-256', iterations: 210000, saltBase64: 'AAAAAAAAAAAAAAAAAAAAAA==' },
        cipher: { algorithm: 'AES-256-GCM', ivBase64: 'AAAAAAAAAAAAAAAA', ciphertextBase64: 'YmFzZTY0Y2lwaGVydGV4dA==' },
      }),
      'utf8',
    );

    const result = scanForSecretLeaks([dir], SYNTHETIC_MANIFEST);
    expect(result.clean).toBe(true);
    expect(result.findings).toEqual([]);
    expect(result.scannedFileCount).toBe(2);
  });

  it('detects confirmation codes, 13-digit eTickets, dollar hotel rates, and partner-badge notes', () => {
    const dir = createTempDir();
    writeFileSync(
      join(dir, 'leaked-bundle.html'),
      [
        '<div>Conf: SYNTHCONF99</div>',
        `<span>Ticket: ${['027', '12345', '67890'].join('')}</span>`,
        `<p>Total: ${['$', '799', '.50'].join('')}</p>`,
        `<p>Note: Bring ${['Acme', 'corporate', 'ID'].join(' ')} at check-in</p>`,
      ].join('\n'),
      'utf8',
    );

    const result = scanForSecretLeaks([dir], SYNTHETIC_MANIFEST);
    expect(result.clean).toBe(false);
    const categories = new Set(result.findings.map((f) => f.category));
    expect(categories.has('confirmation-code')).toBe(true);
    expect(categories.has('eticket-13-digit')).toBe(true);
    expect(categories.has('hotel-dollar-rate')).toBe(true);
    expect(categories.has('corporate-id-note')).toBe(true);
  });

  it('detects private email links, Keep note links, and waiver UUID links even without manifest match', () => {
    const dir = createTempDir();
    writeFileSync(
      join(dir, 'leaked-links.json'),
      JSON.stringify({
        email: ['https://mail', 'google', 'com/mail/?authuser=test#all/thread-f:999'].join('.'),
        keep: ['https://keep', 'google', 'com/?note=xyz'].join('.'),
        waiver: ['https://fareharbor.com/waivers?shortname=acx&', 'booking', 'Uuid=abcd-1234'].join(''),
      }),
      'utf8',
    );

    const emptyManifest: SecretsManifest = {
      confirmationCodes: [],
      eTickets: [],
      dollarAmounts: [],
      corporateIdNotes: [],
      privateUrls: [],
    };

    const result = scanForSecretLeaks([dir], emptyManifest);
    expect(result.clean).toBe(false);
    const categories = new Set(result.findings.map((f) => f.category));
    expect(categories.has('private-gmail-url')).toBe(true);
    expect(categories.has('private-keep-url')).toBe(true);
    expect(categories.has('private-waiver-uuid')).toBe(true);
  });

  it('allows public traveler surnames and VAULT_PIN=change-me while flagging real VAULT_PIN= assignments', () => {
    const dir = createTempDir();
    writeFileSync(
      join(dir, 'public-travelers.json'),
      JSON.stringify({
        travelers: ['Shengfu Wang', 'Polin Wang', 'Enyu Wang', 'PJ Wang'],
      }),
      'utf8',
    );
    writeFileSync(
      join(dir, '.env.example'),
      [
        'VAULT_PIN=change-me',
        'MASTER_DOC_ID=master-doc-id-from-env',
        'COMPANION_DOC_ID=companion-doc-id-from-env',
        'DRIVE_PREVIEW_FILE_ID=drive-preview-file-id-from-env',
      ].join('\n') + '\n',
      'utf8',
    );

    const cleanResult = scanForSecretLeaks([dir], SYNTHETIC_MANIFEST);
    expect(cleanResult.clean).toBe(true);
    expect(cleanResult.findings).toEqual([]);

    writeFileSync(join(dir, 'leaked-env.txt'), 'VAULT_PIN=synth-passcode\n', 'utf8');
    const leakedResult = scanForSecretLeaks([dir], SYNTHETIC_MANIFEST);
    expect(leakedResult.clean).toBe(false);
    expect(leakedResult.findings.map((f) => f.category)).toEqual(['vault-pin-assignment']);
  });

  it('detects Google Doc URLs, non-placeholder Doc/Drive ID env assignments, and Gmail email addresses without literal substrings in test source', () => {
    const dir = createTempDir();
    const leakedDocUrl = [
      'https://docs.google.com',
      'document',
      'd',
      '1SyntheticAnyoneWithLinkDocIdToken9876543210',
      'edit',
    ].join('/');
    const leakedEmail = ['family.member', '@', 'gmail', '.', 'com'].join('');
    writeFileSync(
      join(dir, 'leaked-doc-and-email.md'),
      `Doc: ${leakedDocUrl}\nContact: ${leakedEmail}\nMASTER_DOC_ID=1SyntheticEnvAssignedDocIdToken9876543210\nDRIVE_PREVIEW_FILE_ID=1SyntheticDriveHtmlPreviewIdToken98765\n`,
      'utf8',
    );

    const result = scanForSecretLeaks([dir]);
    expect(result.clean).toBe(false);
    const categories = new Set(result.findings.map((f) => f.category));
    expect(categories.has('google-doc-id')).toBe(true);
    expect(categories.has('family-email-address')).toBe(true);

    const driveOnlyDir = createTempDir();
    writeFileSync(
      join(driveOnlyDir, 'leaked-drive-env.txt'),
      'DRIVE_PREVIEW_FILE_ID=1SyntheticDriveHtmlPreviewIdToken98765\n',
      'utf8',
    );
    const driveOnlyScan = scanForSecretLeaks([driveOnlyDir]);
    expect(driveOnlyScan.clean).toBe(false);
    expect(driveOnlyScan.findings.map((f) => f.category)).toEqual(['google-doc-id']);
  });
});

