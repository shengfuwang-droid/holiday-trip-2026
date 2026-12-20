import { createHash } from 'node:crypto';
import type {
  SecretLeakCategory,
  SecretsManifest,
} from '../validation/secret-leak-scanner.ts';
import {
  ACE_BARCODE_PARAM,
  CORP_ID_PHRASE,
  DOLLAR_CENTS_REGEX,
  DOLLAR_UNIT_RATE_REGEX,
  ETICKET_13_DIGIT_REGEX,
  ETICKET_HYPHENATED_REGEX,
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
  PRIVATE_BOOKING_URL_REGEX,
  RESTRICTED_DOC_ID_SHA256_SET,
  RESY_NEWSLETTER_CLICK,
  SEVENROOMS_DIRECT,
  WAIVER_PARAM,
  WAIVER_URL_REGEX,
  YELP_PRIVATE_RESERVATION_REGEX,
  classifyPrivateUrlCategory,
  escapeRegExp,
  hasRestrictedGoogleDocId,
} from '../validation/secret-patterns.ts';

export interface RedactSyncOptions {
  readonly secretsManifest?: SecretsManifest;
}

const GMAIL_URL_GLOBAL = new RegExp(GMAIL_URL_REGEX.source, 'gi');
const KEEP_URL_GLOBAL = new RegExp(KEEP_URL_REGEX.source, 'gi');
const WAIVER_URL_GLOBAL = new RegExp(WAIVER_URL_REGEX.source, 'gi');
const WAIVER_PARAM_GLOBAL = new RegExp(`${escapeRegExp(WAIVER_PARAM)}(?:=[A-Za-z0-9-]+)?`, 'gi');
const PRIVATE_BOOKING_URL_GLOBAL = new RegExp(PRIVATE_BOOKING_URL_REGEX.source, 'gi');
const GOOGLE_DOC_URL_GLOBAL = new RegExp(GOOGLE_DOC_URL_REGEX.source, 'gi');
const GMAIL_MENTION_OR_EMAIL_GLOBAL = new RegExp(`@?${GMAIL_EMAIL_REGEX.source}`, 'gi');
const BARE_GMAIL_DOMAIN_GLOBAL = new RegExp(escapeRegExp(GMAIL_ADDRESS_DOMAIN), 'gi');
const CANDIDATE_DRIVE_ID_GLOBAL = /\b1[A-Za-z0-9_-]{40,46}\b/g;

const BARE_GMAIL_HOST_GLOBAL = new RegExp(escapeRegExp(GMAIL_HOST), 'gi');
const BARE_KEEP_HOST_GLOBAL = new RegExp(escapeRegExp(KEEP_HOST), 'gi');
const BARE_SEVENROOMS_GLOBAL = new RegExp(escapeRegExp(SEVENROOMS_DIRECT), 'gi');
const BARE_OPENTABLE_GLOBAL = new RegExp(escapeRegExp(OPENTABLE_SHORT), 'gi');
const BARE_RESY_NEWSLETTER_GLOBAL = new RegExp(escapeRegExp(RESY_NEWSLETTER_CLICK), 'gi');
const BARE_GOMUIRWOODS_PARKING_GLOBAL = new RegExp(escapeRegExp(GOMUIRWOODS_PARKING), 'gi');
const BARE_GOMUIRWOODS_REVIEW_GLOBAL = new RegExp(escapeRegExp(GOMUIRWOODS_REVIEW_ORDER), 'gi');
const BARE_GOMUIRWOODS_MUIR_GLOBAL = new RegExp(escapeRegExp(GOMUIRWOODS_MUIR_PATH), 'gi');
const BARE_ACE_BARCODE_GLOBAL = new RegExp(
  `${escapeRegExp(ACE_BARCODE_PARAM)}[A-Za-z0-9_-]*`,
  'gi',
);
const BARE_YELP_RESERVATION_GLOBAL = new RegExp(YELP_PRIVATE_RESERVATION_REGEX.source, 'gi');

const PARTNER_RATE_GLOBAL = new RegExp(escapeRegExp(PARTNER_RATE_PHRASE), 'gi');
const CORP_ID_GLOBAL = new RegExp(escapeRegExp(CORP_ID_PHRASE), 'gi');

const ETICKET_13_DIGIT_GLOBAL = new RegExp(ETICKET_13_DIGIT_REGEX.source, 'g');
const ETICKET_HYPHENATED_GLOBAL = new RegExp(ETICKET_HYPHENATED_REGEX.source, 'g');

const DOLLAR_CENTS_GLOBAL = new RegExp(DOLLAR_CENTS_REGEX.source, 'g');
const DOLLAR_UNIT_RATE_GLOBAL = new RegExp(DOLLAR_UNIT_RATE_REGEX.source, 'gi');
const DOLLAR_CREDIT_REGEX =
  /\$\d[\d,]*(?:\.\d{2})?(?=\s+(?:Bilt\b|(?:\w+\s+){0,2}(?:credit|breakfast)\b))/i;
const DOLLAR_CREDIT_GLOBAL = new RegExp(DOLLAR_CREDIT_REGEX.source, 'gi');
const LABELED_DOLLAR_GLOBAL =
  /(\b(?:Rate|Total|Fee|Cost|Deposit|房價|總計)\s*[:=]?\s*)\$\d[\d,]*(?:\.\d{2})?\b/gi;

const LABELED_CONFIRMATION_GLOBAL =
  /(\b(?:Ticket\s+Conf\.?|Confirmation|Conf\.?|Reservation|Booking|Record\s+Locator|Locator|PNR|Voucher|Barcode|訂位代號|訂房代號)(?:\s*(?:\\?#|No\.?|Number|Code|ID))?\s*[:#-]?\s*|\bOrder\s*(?:\\?#|No\.?|Number|Code|ID)\s*[:#-]?\s*)\\?#?(?:\*{1,2})?(?!(?:REDACTED|AS|WN|UA|AA|DL|JX)\b)[A-Z0-9][A-Z0-9-]{3,19}\b(?:\*{1,2})?/gi;

const HASH_PREF_CONFIRMATION_GLOBAL = /\\?#(?:\*{1,2})?[A-Z0-9][A-Z0-9-]{4,19}\b(?:\*{1,2})?/g;
const HASH_PREF_4DIGIT_CONFIRMATION_GLOBAL =
  /(?<!\b(?:AS|WN|UA|AA|DL|B6|JX|BR|CI|SQ|NH|JL|CX|Flight|Suite|Ste|Unit|Apt|Room|Rm|Bldg)\.?\s+)(?<!\\)\\?#(?:\*{1,2})?\d{4}\b(?:\*{1,2})?/gi;

const STANDALONE_PNR_GLOBAL = /(?<![+\-./=%])\b([A-Z0-9]{6})\b(?![+\-./=%])/g;
const FLIGHT_DESIGNATOR_REGEX = /^(?:AS|WN|UA|AA|DL|B6|JX|BR|CI|SQ|NH|JL|CX)\d{3,4}$/;

function isLikelySixCharPnr(token: string): boolean {
  if (!/[A-Z]/.test(token) || !/\d/.test(token)) {
    return false;
  }
  if (FLIGHT_DESIGNATOR_REGEX.test(token)) {
    return false;
  }
  return true;
}

export function detectSensitiveVaultCategories(
  input: string,
  options?: RedactSyncOptions,
): readonly SecretLeakCategory[] {
  const categories = new Set<SecretLeakCategory>();
  const manifest = options?.secretsManifest;

  if (manifest) {
    for (const code of manifest.confirmationCodes) {
      const pattern =
        /^[A-Z0-9]+$/i.test(code)
          ? new RegExp(`\\b${escapeRegExp(code)}\\b`, 'i')
          : new RegExp(escapeRegExp(code), 'i');
      if (pattern.test(input)) {
        categories.add('confirmation-code');
      }
    }
    for (const ticket of manifest.eTickets) {
      if (input.includes(ticket)) {
        categories.add('eticket-13-digit');
      }
    }
    for (const amount of manifest.dollarAmounts) {
      if (input.includes(amount)) {
        categories.add('hotel-dollar-rate');
      }
    }
    for (const note of manifest.corporateIdNotes) {
      if (input.toLowerCase().includes(note.toLowerCase())) {
        categories.add('corporate-id-note');
      }
    }
    for (const url of manifest.privateUrls) {
      if (input.includes(url)) {
        categories.add(classifyPrivateUrlCategory(url));
      }
    }
  }

  if (ETICKET_13_DIGIT_REGEX.test(input) || ETICKET_HYPHENATED_REGEX.test(input)) {
    categories.add('eticket-13-digit');
  }
  if (
    DOLLAR_CENTS_REGEX.test(input) ||
    DOLLAR_UNIT_RATE_REGEX.test(input) ||
    DOLLAR_CREDIT_REGEX.test(input)
  ) {
    categories.add('hotel-dollar-rate');
  }
  if (input.toLowerCase().includes(GMAIL_HOST)) {
    categories.add('private-gmail-url');
  }
  if (input.toLowerCase().includes(KEEP_HOST)) {
    categories.add('private-keep-url');
  }
  if (input.toLowerCase().includes(WAIVER_PARAM.toLowerCase())) {
    categories.add('private-waiver-uuid');
  }
  if (
    input.toLowerCase().includes(SEVENROOMS_DIRECT) ||
    input.toLowerCase().includes(OPENTABLE_SHORT) ||
    input.toLowerCase().includes(RESY_NEWSLETTER_CLICK) ||
    input.toLowerCase().includes(GOMUIRWOODS_PARKING) ||
    input.toLowerCase().includes(GOMUIRWOODS_REVIEW_ORDER.toLowerCase()) ||
    input.toLowerCase().includes(GOMUIRWOODS_MUIR_PATH) ||
    input.toLowerCase().includes(ACE_BARCODE_PARAM.toLowerCase()) ||
    YELP_PRIVATE_RESERVATION_REGEX.test(input)
  ) {
    categories.add('private-booking-url');
  }
  if (
    input.toLowerCase().includes(PARTNER_RATE_PHRASE.toLowerCase()) ||
    input.toLowerCase().includes(CORP_ID_PHRASE.toLowerCase())
  ) {
    categories.add('corporate-id-note');
  }
  if (GOOGLE_DOC_URL_REGEX.test(input) || hasRestrictedGoogleDocId(input, manifest?.docIds)) {
    categories.add('google-doc-id');
  }
  if (
    GMAIL_EMAIL_REGEX.test(input) ||
    input.toLowerCase().includes(GMAIL_ADDRESS_DOMAIN.toLowerCase())
  ) {
    categories.add('family-email-address');
  }
  if (
    new RegExp(LABELED_CONFIRMATION_GLOBAL.source, 'i').test(input) ||
    new RegExp(HASH_PREF_CONFIRMATION_GLOBAL.source).test(input) ||
    new RegExp(HASH_PREF_4DIGIT_CONFIRMATION_GLOBAL.source, 'i').test(input)
  ) {
    categories.add('confirmation-code');
  } else {
    const matches = input.matchAll(STANDALONE_PNR_GLOBAL);
    for (const match of matches) {
      const candidate = match[1];
      if (candidate && isLikelySixCharPnr(candidate)) {
        categories.add('confirmation-code');
        break;
      }
    }
  }

  return Array.from(categories);
}

export function redactSensitiveSyncText(
  input: string,
  options?: RedactSyncOptions,
): string {
  let out = input;
  const manifest = options?.secretsManifest;

  // 1. Redact exact manifest URLs first (longest first so query strings don't leave trailing tokens)
  if (manifest) {
    const sortedUrls = [...manifest.privateUrls].sort((a, b) => b.length - a.length);
    for (const url of sortedUrls) {
      if (url.length > 0 && out.includes(url)) {
        out = out.split(url).join('[REDACTED:PRIVATE_URL]');
      }
    }
  }

  // 2. Redact structural private URLs, Google Doc URLs/IDs, Gmail addresses, and bare restricted hosts/params
  out = out.replace(GOOGLE_DOC_URL_GLOBAL, '[REDACTED:GDOC_URL]');
  out = out.replace(GMAIL_URL_GLOBAL, '[REDACTED:PRIVATE_URL]');
  out = out.replace(KEEP_URL_GLOBAL, '[REDACTED:PRIVATE_URL]');
  out = out.replace(WAIVER_URL_GLOBAL, '[REDACTED:PRIVATE_URL]');
  out = out.replace(PRIVATE_BOOKING_URL_GLOBAL, '[REDACTED:PRIVATE_URL]');
  out = out.replace(WAIVER_PARAM_GLOBAL, '[REDACTED:PRIVATE_URL]');
  out = out.replace(BARE_GMAIL_HOST_GLOBAL, '[REDACTED:PRIVATE_URL]');
  out = out.replace(BARE_KEEP_HOST_GLOBAL, '[REDACTED:PRIVATE_URL]');
  out = out.replace(BARE_SEVENROOMS_GLOBAL, '[REDACTED:PRIVATE_URL]');
  out = out.replace(BARE_OPENTABLE_GLOBAL, '[REDACTED:PRIVATE_URL]');
  out = out.replace(BARE_RESY_NEWSLETTER_GLOBAL, '[REDACTED:PRIVATE_URL]');
  out = out.replace(BARE_GOMUIRWOODS_PARKING_GLOBAL, '[REDACTED:PRIVATE_URL]');
  out = out.replace(BARE_GOMUIRWOODS_REVIEW_GLOBAL, '[REDACTED:PRIVATE_URL]');
  out = out.replace(BARE_GOMUIRWOODS_MUIR_GLOBAL, '[REDACTED:PRIVATE_URL]');
  out = out.replace(BARE_ACE_BARCODE_GLOBAL, '[REDACTED:PRIVATE_URL]');
  out = out.replace(BARE_YELP_RESERVATION_GLOBAL, '[REDACTED:PRIVATE_URL]');
  out = out.replace(GMAIL_MENTION_OR_EMAIL_GLOBAL, '[REDACTED:EMAIL]');
  out = out.replace(BARE_GMAIL_DOMAIN_GLOBAL, '[REDACTED:EMAIL]');
  out = out.replace(CANDIDATE_DRIVE_ID_GLOBAL, (candidate) => {
    const digest = createHash('sha256').update(candidate, 'utf8').digest('hex');
    return RESTRICTED_DOC_ID_SHA256_SET.has(digest) ? '[REDACTED:GDOC_ID]' : candidate;
  });

  // 3. Redact exact manifest corporate notes, eTickets, dollar amounts, and confirmation codes
  if (manifest) {
    const sortedNotes = [...manifest.corporateIdNotes].sort((a, b) => b.length - a.length);
    for (const note of sortedNotes) {
      if (note.length > 0) {
        out = out.replace(new RegExp(escapeRegExp(note), 'gi'), '[REDACTED:CORP_NOTE]');
      }
    }
    for (const ticket of manifest.eTickets) {
      if (ticket.length > 0) {
        out = out.split(ticket).join('[REDACTED:ETICKET]');
      }
    }
    const sortedAmounts = [...manifest.dollarAmounts].sort((a, b) => b.length - a.length);
    for (const amount of sortedAmounts) {
      if (amount.length > 0) {
        out = out.split(amount).join('[REDACTED:RATE]');
      }
    }
    const sortedCodes = [...manifest.confirmationCodes].sort((a, b) => b.length - a.length);
    for (const code of sortedCodes) {
      if (code.length === 0) {
        continue;
      }
      const pattern =
        /^[A-Z0-9]+$/i.test(code)
          ? new RegExp(`\\b${escapeRegExp(code)}\\b`, 'gi')
          : new RegExp(escapeRegExp(code), 'gi');
      out = out.replace(pattern, '[REDACTED:CONFIRMATION]');
    }
  }

  // 4. Structural partner-badge phrases
  out = out.replace(PARTNER_RATE_GLOBAL, '[REDACTED:CORP_NOTE]');
  out = out.replace(CORP_ID_GLOBAL, '[REDACTED:CORP_NOTE]');

  // 5. Structural 13-digit airline eTickets
  out = out.replace(ETICKET_13_DIGIT_GLOBAL, '[REDACTED:ETICKET]');
  out = out.replace(ETICKET_HYPHENATED_GLOBAL, '[REDACTED:ETICKET]');

  // 6. Structural dollar rates, totals & integer Bilt/breakfast/spa credits
  out = out.replace(LABELED_DOLLAR_GLOBAL, (_full, prefix: string) => `${prefix}[REDACTED:RATE]`);
  out = out.replace(DOLLAR_CENTS_GLOBAL, '[REDACTED:RATE]');
  out = out.replace(DOLLAR_UNIT_RATE_GLOBAL, '[REDACTED:RATE]');
  out = out.replace(DOLLAR_CREDIT_GLOBAL, '[REDACTED:RATE]');

  // 7. Structural confirmation codes & standalone 6-char PNRs (preserving Plus Codes & flight designators)
  out = out.replace(
    LABELED_CONFIRMATION_GLOBAL,
    (_full, prefix: string) => `${prefix}[REDACTED:CONFIRMATION]`,
  );
  out = out.replace(HASH_PREF_CONFIRMATION_GLOBAL, '[REDACTED:CONFIRMATION]');
  out = out.replace(HASH_PREF_4DIGIT_CONFIRMATION_GLOBAL, '[REDACTED:CONFIRMATION]');
  out = out.replace(STANDALONE_PNR_GLOBAL, (full, token: string) =>
    isLikelySixCharPnr(token) ? '[REDACTED:CONFIRMATION]' : full,
  );

  return out;
}
