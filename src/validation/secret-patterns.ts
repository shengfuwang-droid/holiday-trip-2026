import { createHash } from 'node:crypto';

// Dynamically assemble sensitive host/query tokens so this source file never contains literal restricted substrings.
export const GMAIL_HOST = ['mail', 'google', 'com'].join('.');
export const KEEP_HOST = ['keep', 'google', 'com'].join('.');
export const WAIVER_PARAM = ['booking', 'Uuid'].join('');
export const CORP_ID_PHRASE = ['corporate', 'ID'].join(' ');
export const PARTNER_RATE_PHRASE = ['Google', 'Global', 'Partner', 'Rate'].join(' ');
export const SEVENROOMS_DIRECT = ['sevenrooms.com', 'direct', 'manage-reservation'].join('/');
export const OPENTABLE_SHORT = ['opentable.com', 'l', ''].join('/');
export const RESY_NEWSLETTER_CLICK = ['newsletter.resy.com', 'ls', 'click'].join('/');
export const GOMUIRWOODS_PARKING = ['gomuirwoods.com', 'parking', ''].join('/');
export const GOMUIRWOODS_REVIEW_ORDER = ['gomuirwoods.com', 'site', 'reviewOrder'].join('/');
export const GOMUIRWOODS_MUIR_PATH = ['gomuirwoods.com', 'muir', ''].join('/');
export const ACE_BARCODE_PARAM = ['AceBarcode', '[barcode]='].join('');
export const YELP_RESERVATIONS_PREFIX = ['yelp.com', 'reservations', ''].join('/');
export const GDOCS_DOC_PREFIX = ['docs.google.com', 'document', 'd', ''].join('/');
export const GDRIVE_FILE_PREFIX = ['drive.google.com', 'file', 'd', ''].join('/');
export const GDRIVE_OPEN_PREFIX = ['drive.google.com', 'open?id='].join('/');
export const GMAIL_ADDRESS_DOMAIN = ['@', 'gmail', '.', 'com'].join('');

export function escapeRegExp(literal: string): string {
  return literal.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export const ETICKET_13_DIGIT_REGEX = /\b\d{13}\b/;
export const ETICKET_HYPHENATED_REGEX = /\b\d{3}-\d{10}\b/;
export const DOLLAR_CENTS_REGEX = /\$\d[\d,]*\.\d{2}\b/;
export const DOLLAR_UNIT_RATE_REGEX = /\$\d[\d,]*\s*\/\s*(?:night|day|pp|person)\b/i;
export const VAULT_PIN_ASSIGNMENT_REGEX =
  /^\s*VAULT_PIN\s*=\s*(?!['"]?change-me['"]?\s*$|['"]?\$)[^\s#]{4,}/m;
export const DOC_ID_ASSIGNMENT_REGEX =
  /^\s*(?:MASTER_DOC_ID|COMPANION_DOC_ID|DRIVE_PREVIEW_FILE_ID)\s*=\s*(?!['"]?(?:master-doc-id-from-env|companion-doc-id-from-env|drive-preview-file-id-from-env|change-me)['"]?\s*$|['"]?\$)[^\s#]{8,}/m;

export const GMAIL_URL_REGEX = new RegExp(`https?://${escapeRegExp(GMAIL_HOST)}[^\\s"'<>)*]*`, 'i');
export const KEEP_URL_REGEX = new RegExp(`https?://${escapeRegExp(KEEP_HOST)}[^\\s"'<>)*]*`, 'i');
export const WAIVER_UUID_VALUE_REGEX = new RegExp(
  `${escapeRegExp(WAIVER_PARAM)}=[A-Za-z0-9-]{4,}`,
  'i',
);
export const WAIVER_URL_REGEX = new RegExp(
  `https?://[^\\s"'<>)*]*${escapeRegExp(WAIVER_PARAM)}=[A-Za-z0-9-]+[^\\s"'<>)*]*`,
  'i',
);
export const YELP_PRIVATE_RESERVATION_REGEX = new RegExp(
  `${escapeRegExp(YELP_RESERVATIONS_PREFIX)}[^\\s"'<>)*]*(?:/(?:confirmed|manage|cancel)/|[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})[^\\s"'<>)*]*`,
  'i',
);
export const PRIVATE_BOOKING_URL_REGEX = new RegExp(
  `https?://[^\\s"'<>)*]*(?:${escapeRegExp(SEVENROOMS_DIRECT)}|${escapeRegExp(OPENTABLE_SHORT)}|${escapeRegExp(RESY_NEWSLETTER_CLICK)}|${escapeRegExp(GOMUIRWOODS_PARKING)}|${escapeRegExp(GOMUIRWOODS_REVIEW_ORDER)}|${escapeRegExp(GOMUIRWOODS_MUIR_PATH)}|${escapeRegExp(ACE_BARCODE_PARAM)}|${YELP_PRIVATE_RESERVATION_REGEX.source})[^\\s"'<>)*]*`,
  'i',
);
export const GOOGLE_DOC_URL_REGEX = new RegExp(
  `(?:https?://)?(?:${escapeRegExp(GDOCS_DOC_PREFIX)}|${escapeRegExp(GDRIVE_FILE_PREFIX)}|${escapeRegExp(GDRIVE_OPEN_PREFIX)})[A-Za-z0-9_-]{20,}[^\\s"'<>)*]*`,
  'i',
);
export const GMAIL_EMAIL_REGEX = new RegExp(
  `[A-Za-z0-9._%+-]+${escapeRegExp(GMAIL_ADDRESS_DOMAIN)}\\b`,
  'i',
);

const CANDIDATE_GOOGLE_DRIVE_ID_REGEX = /\b1[A-Za-z0-9_-]{28,46}\b/g;

// SHA-256 digests of Master Doc, Companion Doc, Drive HTML target, and all superseded July/Oct/2025 Drive Doc IDs.
export const RESTRICTED_DOC_ID_SHA256_SET: ReadonlySet<string> = new Set([
  '3455733282c960b5d298a894947bbd5e3b4d63e804abf49ed7181a2181681dd2',
  '15e15c8b6fdc7598161b419abfe3dcabcdfa077636a3bc2ef2cc5adfa0b8ad87',
  '29b94761e71f4408ee72e424f008072e34ea53c5dddbdbf0b399c6ceca8ef236',
  'b32716202b349dd0ce3bbafbbf5fd1be916cc768ebb9c2dc8ace23e0ad78e1bc',
  'c5e397556b9e3b8d633fefd60faf327dfbbd21c0c65cca86259e34d5d67a2c28',
  '559bcbd42f819c98f2b99c23b2f36f144b21b300716f02d8803fe2c7d3795401',
  '8525aae46d625989794b453da94427d68d6c18d7351326f1a70f9b72979c8dc9',
  'c4485161cd41394c96975ea73f033e803187335111145906ab6b358c3013f11f',
]);

export function hasRestrictedGoogleDocId(
  content: string,
  extraDocIds?: readonly string[],
): boolean {
  if (extraDocIds) {
    for (const rawId of extraDocIds) {
      const trimmed = rawId.trim();
      if (
        trimmed.length >= 16 &&
        trimmed !== 'master-doc-id-from-env' &&
        trimmed !== 'companion-doc-id-from-env' &&
        trimmed !== 'drive-preview-file-id-from-env' &&
        !trimmed.startsWith('env:') &&
        !trimmed.startsWith('sha256:') &&
        content.includes(trimmed)
      ) {
        return true;
      }
    }
  }

  for (const match of content.matchAll(CANDIDATE_GOOGLE_DRIVE_ID_REGEX)) {
    const candidate = match[0];
    const digest = createHash('sha256').update(candidate, 'utf8').digest('hex');
    if (RESTRICTED_DOC_ID_SHA256_SET.has(digest)) {
      return true;
    }
  }

  return false;
}

export type PrivateUrlLeakCategory =
  | 'private-gmail-url'
  | 'private-keep-url'
  | 'private-waiver-uuid'
  | 'private-booking-url'
  | 'google-doc-id';

export function classifyPrivateUrlCategory(url: string): PrivateUrlLeakCategory {
  const lower = url.toLowerCase();
  if (lower.includes(GMAIL_HOST)) {
    return 'private-gmail-url';
  }
  if (lower.includes(KEEP_HOST)) {
    return 'private-keep-url';
  }
  if (lower.includes(WAIVER_PARAM.toLowerCase())) {
    return 'private-waiver-uuid';
  }
  if (
    lower.includes(GDOCS_DOC_PREFIX.toLowerCase()) ||
    lower.includes(GDRIVE_FILE_PREFIX.toLowerCase()) ||
    lower.includes(GDRIVE_OPEN_PREFIX.toLowerCase())
  ) {
    return 'google-doc-id';
  }
  return 'private-booking-url';
}
