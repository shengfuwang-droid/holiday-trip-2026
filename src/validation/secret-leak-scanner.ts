import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { extname, join, relative, resolve } from 'node:path';
import type { BookingVaultPayload } from '../types/index.ts';
import {
  ACE_BARCODE_PARAM,
  CORP_ID_PHRASE,
  DOC_ID_ASSIGNMENT_REGEX,
  DOLLAR_CENTS_REGEX,
  DOLLAR_UNIT_RATE_REGEX,
  ETICKET_13_DIGIT_REGEX,
  GMAIL_ADDRESS_DOMAIN,
  GMAIL_EMAIL_REGEX,
  GMAIL_HOST,
  GMAIL_URL_REGEX,
  GOMUIRWOODS_MUIR_PATH,
  GOMUIRWOODS_PARKING,
  GOMUIRWOODS_REVIEW_ORDER,
  GOOGLE_DOC_URL_REGEX,
  KEEP_HOST,
  KEEP_URL_REGEX,
  OPENTABLE_SHORT,
  PARTNER_RATE_PHRASE,
  RESY_NEWSLETTER_CLICK,
  SEVENROOMS_DIRECT,
  VAULT_PIN_ASSIGNMENT_REGEX,
  WAIVER_PARAM,
  WAIVER_UUID_VALUE_REGEX,
  YELP_PRIVATE_RESERVATION_REGEX,
  classifyPrivateUrlCategory,
  escapeRegExp,
  hasRestrictedGoogleDocId,
} from './secret-patterns.ts';
import { isPlainObject } from './type-guards.ts';

export type SecretLeakCategory =
  | 'confirmation-code'
  | 'eticket-13-digit'
  | 'hotel-dollar-rate'
  | 'corporate-id-note'
  | 'private-gmail-url'
  | 'private-keep-url'
  | 'private-waiver-uuid'
  | 'private-booking-url'
  | 'vault-pin-assignment'
  | 'google-doc-id'
  | 'family-email-address';

export interface SecretLeakFinding {
  readonly filePath: string;
  readonly category: SecretLeakCategory;
  readonly description: string;
}

export interface SecretsManifest {
  readonly confirmationCodes: readonly string[];
  readonly eTickets: readonly string[];
  readonly dollarAmounts: readonly string[];
  readonly corporateIdNotes: readonly string[];
  readonly privateUrls: readonly string[];
  readonly docIds?: readonly string[];
}

export interface SecretLeakScanResult {
  readonly clean: boolean;
  readonly scannedFileCount: number;
  readonly findings: readonly SecretLeakFinding[];
}

export interface SecretLeakScanOptions {
  readonly repoRoot?: string;
}

const BINARY_EXTENSIONS = new Set([
  '.png',
  '.jpg',
  '.jpeg',
  '.gif',
  '.webp',
  '.ico',
  '.woff',
  '.woff2',
  '.ttf',
  '.otf',
  '.pdf',
  '.zip',
]);

function isRepoDocumentationProseFile(filePath: string, repoRoot?: string): boolean {
  const normalized = repoRoot ? relative(repoRoot, filePath).replace(/\\/g, '/') : filePath.replace(/\\/g, '/');
  return (
    normalized === 'AGENTS.md' ||
    normalized === 'CODING_STANDARDS.md' ||
    normalized === 'GLOSSARY.md' ||
    normalized.startsWith('docs/') ||
    normalized.startsWith('wiki/') ||
    normalized.startsWith('.scratch/')
  );
}

function isEncryptedEnvelopeJson(content: string): boolean {
  try {
    const parsed: unknown = JSON.parse(content);
    if (!isPlainObject(parsed)) {
      return false;
    }
    const keys = Object.keys(parsed).sort();
    return (
      keys.length === 3 &&
      keys[0] === 'cipher' &&
      keys[1] === 'kdf' &&
      keys[2] === 'version' &&
      parsed['version'] === 1
    );
  } catch {
    return false;
  }
}

function collectFiles(targetPaths: readonly string[]): string[] {
  const files: string[] = [];

  const visit = (currentPath: string): void => {
    if (!existsSync(currentPath)) {
      return;
    }
    const stat = statSync(currentPath);
    if (stat.isDirectory()) {
      const entries = readdirSync(currentPath).sort();
      for (const entry of entries) {
        if (entry === '.git' || entry === 'node_modules') {
          continue;
        }
        visit(join(currentPath, entry));
      }
      return;
    }
    if (stat.isFile()) {
      const ext = extname(currentPath).toLowerCase();
      if (!BINARY_EXTENSIONS.has(ext)) {
        files.push(currentPath);
      }
    }
  };

  for (const target of targetPaths) {
    visit(target);
  }

  return Array.from(new Set(files));
}

export function extractSecretsManifestFromVault(payload: BookingVaultPayload): SecretsManifest {
  const confirmationCodes = new Set<string>();
  const eTickets = new Set<string>();
  const dollarAmounts = new Set<string>();
  const corporateIdNotes = new Set<string>([PARTNER_RATE_PHRASE]);
  const privateUrls = new Set<string>();

  const collectDollarMatches = (text: string | undefined): void => {
    if (!text) {
      return;
    }
    const zeroShort = ['$', '0'].join('');
    const zeroCents = ['$', '0.00'].join('');
    const matches = text.match(/\$\d[\d,]*(?:\.\d{2})?(?:\/(?:night|day|pp))?/gi) ?? [];
    for (const match of matches) {
      if (match !== zeroShort && match !== zeroCents) {
        dollarAmounts.add(match);
      }
    }
  };

  for (const record of Object.values(payload.records)) {
    for (const code of record.confirmationCodes) {
      const trimmed = code.trim();
      // Skip generic descriptive labels like "Resy — Sushi Bar" that aren't opaque codes;
      // keep alphanumeric codes and numeric IDs.
      if (trimmed.length > 0 && !trimmed.startsWith('Resy —')) {
        confirmationCodes.add(trimmed);
        if (trimmed.startsWith('#')) {
          confirmationCodes.add(trimmed.slice(1));
        }
      }
    }
    for (const ticket of record.eTickets ?? []) {
      if (ticket.trim().length > 0) {
        eTickets.add(ticket.trim());
      }
    }
    if (record.totalCost) {
      dollarAmounts.add(record.totalCost.trim());
      collectDollarMatches(record.totalCost);
    }
    if (record.rateSummary) {
      collectDollarMatches(record.rateSummary.en);
      collectDollarMatches(record.rateSummary['zh-TW']);
    }
    for (const field of record.feeBreakdown ?? []) {
      collectDollarMatches(field.value);
    }
    if (record.corporateIdNote) {
      corporateIdNotes.add(record.corporateIdNote.en);
      corporateIdNotes.add(record.corporateIdNote['zh-TW']);
    }
    for (const link of record.privateLinks ?? []) {
      privateUrls.add(link.url);
    }
  }

  return {
    confirmationCodes: Array.from(confirmationCodes),
    eTickets: Array.from(eTickets),
    dollarAmounts: Array.from(dollarAmounts),
    corporateIdNotes: Array.from(corporateIdNotes),
    privateUrls: Array.from(privateUrls),
  };
}

function loadConfiguredEnvDocIds(repoRoot?: string): readonly string[] {
  const collected = new Set<string>();
  const envKeys = ['MASTER_DOC_ID', 'COMPANION_DOC_ID', 'DRIVE_PREVIEW_FILE_ID'] as const;
  const placeholders = new Set([
    'master-doc-id-from-env',
    'companion-doc-id-from-env',
    'drive-preview-file-id-from-env',
  ]);

  for (const key of envKeys) {
    const val = process.env[key]?.trim();
    if (val && !placeholders.has(val) && !val.startsWith('env:')) {
      collected.add(val);
    }
  }

  const root = repoRoot ?? resolve(import.meta.dirname, '../..');
  const envPath = resolve(root, '.env');
  if (existsSync(envPath)) {
    for (const line of readFileSync(envPath, 'utf8').split(/\r?\n/)) {
      const trimmed = line.trim();
      if (trimmed.length === 0 || trimmed.startsWith('#')) {
        continue;
      }
      for (const key of envKeys) {
        const prefix = `${key}=`;
        if (trimmed.startsWith(prefix)) {
          const raw = trimmed.slice(prefix.length).trim().replace(/^['"]|['"]$/g, '');
          if (raw.length > 0 && !placeholders.has(raw) && !raw.startsWith('env:')) {
            collected.add(raw);
          }
        }
      }
    }
  }

  return Array.from(collected);
}

function loadConfiguredVaultPinLiteralPattern(repoRoot?: string): RegExp | null {
  let rawPin = process.env['VAULT_PIN']?.trim() ?? '';
  if (!rawPin) {
    const root = repoRoot ?? resolve(import.meta.dirname, '../..');
    const envPath = resolve(root, '.env');
    if (existsSync(envPath)) {
      for (const line of readFileSync(envPath, 'utf8').split(/\r?\n/)) {
        const trimmed = line.trim();
        if (trimmed.startsWith('VAULT_PIN=')) {
          rawPin = trimmed.slice('VAULT_PIN='.length).trim().replace(/^['"]|['"]$/g, '');
          break;
        }
      }
    }
  }
  if (!rawPin || rawPin === 'change-me' || rawPin.length < 4) {
    return null;
  }
  return new RegExp(`['"\`()]${escapeRegExp(rawPin)}['"\`()]`);
}

export function scanForSecretLeaks(
  paths: readonly string[],
  secretsManifest?: SecretsManifest,
  options?: SecretLeakScanOptions,
): SecretLeakScanResult {
  const files = collectFiles(paths);
  const findings: SecretLeakFinding[] = [];
  const extraDocIds = Array.from(
    new Set([...(secretsManifest?.docIds ?? []), ...loadConfiguredEnvDocIds(options?.repoRoot)]),
  );
  const quotedPinPattern = loadConfiguredVaultPinLiteralPattern(options?.repoRoot);

  for (const filePath of files) {
    const content = readFileSync(filePath, 'utf8');
    const isDocProse = isRepoDocumentationProseFile(filePath, options?.repoRoot);
    const isEnvelope = isEncryptedEnvelopeJson(content);

    // 1. Exact manifest checks
    if (secretsManifest) {
      for (const code of secretsManifest.confirmationCodes) {
        if (code.length < 6 && isEnvelope) {
          continue;
        }
        const pattern =
          /^\d+$/.test(code) || /^[A-Z0-9]+$/i.test(code)
            ? new RegExp(`\\b${escapeRegExp(code)}\\b`, 'i')
            : new RegExp(escapeRegExp(code), 'i');
        if (pattern.test(content)) {
          findings.push({
            filePath,
            category: 'confirmation-code',
            description: 'Matched restricted booking confirmation identifier.',
          });
        }
      }

      for (const ticket of secretsManifest.eTickets) {
        if (content.includes(ticket)) {
          findings.push({
            filePath,
            category: 'eticket-13-digit',
            description: 'Matched restricted 13-digit airline eTicket.',
          });
        }
      }

      for (const amount of secretsManifest.dollarAmounts) {
        if (content.includes(amount)) {
          findings.push({
            filePath,
            category: 'hotel-dollar-rate',
            description: 'Matched restricted booking dollar rate/total.',
          });
        }
      }

      for (const corpNote of secretsManifest.corporateIdNotes) {
        if (content.toLowerCase().includes(corpNote.toLowerCase())) {
          findings.push({
            filePath,
            category: 'corporate-id-note',
            description: 'Matched restricted partner-rate badge note.',
          });
        }
      }

      for (const url of secretsManifest.privateUrls) {
        if (content.includes(url)) {
          findings.push({
            filePath,
            category: classifyPrivateUrlCategory(url),
            description: 'Matched restricted private URL from vault manifest.',
          });
        }
      }
    }

    // 2. Universal structural detectors (active even without local vault manifest in CI)
    if (!isEnvelope && ETICKET_13_DIGIT_REGEX.test(content)) {
      findings.push({
        filePath,
        category: 'eticket-13-digit',
        description: 'Detected 13-digit numeric sequence matching airline eTicket pattern.',
      });
    }

    if (DOLLAR_CENTS_REGEX.test(content) || DOLLAR_UNIT_RATE_REGEX.test(content)) {
      findings.push({
        filePath,
        category: 'hotel-dollar-rate',
        description: 'Detected dollar rate or total pattern.',
      });
    }

    if (GMAIL_URL_REGEX.test(content) || (!isDocProse && content.toLowerCase().includes(GMAIL_HOST))) {
      findings.push({
        filePath,
        category: 'private-gmail-url',
        description: 'Detected private Gmail link or host.',
      });
    }

    if (KEEP_URL_REGEX.test(content) || (!isDocProse && content.toLowerCase().includes(KEEP_HOST))) {
      findings.push({
        filePath,
        category: 'private-keep-url',
        description: 'Detected private Google Keep link or host.',
      });
    }

    if (
      WAIVER_UUID_VALUE_REGEX.test(content) ||
      (!isDocProse && content.toLowerCase().includes(WAIVER_PARAM.toLowerCase()))
    ) {
      findings.push({
        filePath,
        category: 'private-waiver-uuid',
        description: 'Detected FareHarbor waiver booking UUID link.',
      });
    }

    if (
      content.toLowerCase().includes(PARTNER_RATE_PHRASE.toLowerCase()) ||
      (!isDocProse && content.toLowerCase().includes(CORP_ID_PHRASE.toLowerCase()))
    ) {
      findings.push({
        filePath,
        category: 'corporate-id-note',
        description: 'Detected partner-rate badge note in public/build asset.',
      });
    }

    if (
      !isDocProse &&
      (content.toLowerCase().includes(SEVENROOMS_DIRECT) ||
        content.toLowerCase().includes(OPENTABLE_SHORT) ||
        content.toLowerCase().includes(RESY_NEWSLETTER_CLICK) ||
        content.toLowerCase().includes(GOMUIRWOODS_PARKING) ||
        content.toLowerCase().includes(GOMUIRWOODS_REVIEW_ORDER.toLowerCase()) ||
        content.toLowerCase().includes(GOMUIRWOODS_MUIR_PATH) ||
        content.toLowerCase().includes(ACE_BARCODE_PARAM.toLowerCase()) ||
        YELP_PRIVATE_RESERVATION_REGEX.test(content))
    ) {
      findings.push({
        filePath,
        category: 'private-booking-url',
        description: 'Detected private reservation management link.',
      });
    }

    if (
      VAULT_PIN_ASSIGNMENT_REGEX.test(content) ||
      (!isEnvelope && quotedPinPattern !== null && quotedPinPattern.test(content))
    ) {
      findings.push({
        filePath,
        category: 'vault-pin-assignment',
        description: 'Detected non-placeholder VAULT_PIN assignment or quoted passcode literal.',
      });
    }

    if (
      GOOGLE_DOC_URL_REGEX.test(content) ||
      DOC_ID_ASSIGNMENT_REGEX.test(content) ||
      (!isEnvelope && hasRestrictedGoogleDocId(content, extraDocIds))
    ) {
      findings.push({
        filePath,
        category: 'google-doc-id',
        description: 'Detected restricted Google Doc URL or raw Google Drive document ID.',
      });
    }

    if (
      GMAIL_EMAIL_REGEX.test(content) ||
      content.toLowerCase().includes(GMAIL_ADDRESS_DOMAIN.toLowerCase())
    ) {
      findings.push({
        filePath,
        category: 'family-email-address',
        description: 'Detected restricted Gmail email address or domain.',
      });
    }
  }

  return {
    clean: findings.length === 0,
    scannedFileCount: files.length,
    findings,
  };
}
