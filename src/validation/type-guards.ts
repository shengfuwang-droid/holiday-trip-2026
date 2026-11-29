import type {
  BookingVaultEnvelope,
  BookingVaultPayload,
  LocalizedText,
  SyncCommentSnapshot,
  SyncCompanionDocMeta,
  SyncState,
  SyncTabSnapshotMeta,
  VaultField,
  VaultPrivateLink,
  VaultRecord,
  VaultRecordCategory,
} from '../types/index.ts';

export function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isStringArray(value: unknown): value is readonly string[] {
  return Array.isArray(value) && value.every((item) => typeof item === 'string');
}

function isLocalizedTextValue(value: unknown): value is LocalizedText {
  return (
    isPlainObject(value) &&
    typeof value['en'] === 'string' &&
    typeof value['zh-TW'] === 'string'
  );
}

const VALID_TAB_IDS = new Set(['t.0', 't.il0qhttz33gs']);

function isSyncTabSnapshotMeta(value: unknown): value is SyncTabSnapshotMeta {
  return (
    isPlainObject(value) &&
    typeof value['tabId'] === 'string' &&
    VALID_TAB_IDS.has(value['tabId']) &&
    typeof value['index'] === 'number' &&
    typeof value['title'] === 'string' &&
    typeof value['headingTitle'] === 'string' &&
    (typeof value['contentSha256'] === 'string' || value['contentSha256'] === null)
  );
}

function isSyncCommentSnapshot(value: unknown): value is SyncCommentSnapshot {
  return (
    isPlainObject(value) &&
    typeof value['id'] === 'string' &&
    typeof value['anchorId'] === 'string' &&
    typeof value['tabId'] === 'string' &&
    VALID_TAB_IDS.has(value['tabId']) &&
    typeof value['quotedText'] === 'string' &&
    typeof value['author'] === 'string' &&
    typeof value['createdTime'] === 'string' &&
    typeof value['resolved'] === 'boolean' &&
    typeof value['repliesCount'] === 'number'
  );
}

function isSyncCompanionDocMeta(value: unknown): value is SyncCompanionDocMeta {
  return (
    isPlainObject(value) &&
    typeof value['docId'] === 'string' &&
    typeof value['title'] === 'string' &&
    typeof value['headRevisionId'] === 'string' &&
    typeof value['modifiedTime'] === 'string' &&
    typeof value['shared'] === 'boolean'
  );
}

export function isSyncState(value: unknown): value is SyncState {
  return (
    isPlainObject(value) &&
    value['schemaVersion'] === 1 &&
    typeof value['docId'] === 'string' &&
    typeof value['title'] === 'string' &&
    typeof value['headRevisionId'] === 'string' &&
    typeof value['docsApiRevisionId'] === 'string' &&
    typeof value['modifiedTime'] === 'string' &&
    typeof value['headContentRevisionModifiedTime'] === 'string' &&
    Array.isArray(value['tabs']) &&
    value['tabs'].every(isSyncTabSnapshotMeta) &&
    Array.isArray(value['unresolvedComments']) &&
    value['unresolvedComments'].every(isSyncCommentSnapshot) &&
    Array.isArray(value['companionDocs']) &&
    value['companionDocs'].every(isSyncCompanionDocMeta) &&
    typeof value['syncActiveUntil'] === 'string' &&
    typeof value['lastCheckedAt'] === 'string' &&
    typeof value['contentSha256'] === 'string'
  );
}

export function parseSyncState(value: unknown, sourceName = 'SyncState JSON'): SyncState {
  if (!isSyncState(value)) {
    throw new Error(`Invalid SyncState schema in ${sourceName}.`);
  }
  return value;
}

export function isBookingVaultEnvelope(value: unknown): value is BookingVaultEnvelope {
  if (!isPlainObject(value) || value['version'] !== 1) {
    return false;
  }
  const kdf = value['kdf'];
  const cipher = value['cipher'];
  return (
    isPlainObject(kdf) &&
    kdf['algorithm'] === 'PBKDF2' &&
    kdf['hash'] === 'SHA-256' &&
    typeof kdf['iterations'] === 'number' &&
    Number.isInteger(kdf['iterations']) &&
    typeof kdf['saltBase64'] === 'string' &&
    isPlainObject(cipher) &&
    cipher['algorithm'] === 'AES-256-GCM' &&
    typeof cipher['ivBase64'] === 'string' &&
    typeof cipher['ciphertextBase64'] === 'string'
  );
}

export function parseBookingVaultEnvelope(
  value: unknown,
  sourceName = 'BookingVaultEnvelope JSON',
): BookingVaultEnvelope {
  if (!isBookingVaultEnvelope(value)) {
    throw new Error(`Invalid BookingVaultEnvelope schema in ${sourceName}.`);
  }
  return value;
}

const VALID_VAULT_CATEGORIES: ReadonlySet<string> = new Set<VaultRecordCategory>([
  'flight',
  'hotel',
  'rental-car',
  'dining',
  'show',
  'tour',
  'note',
]);

const VALID_LINK_KINDS = new Set(['email', 'manage', 'waiver', 'keep', 'calendar', 'gdoc']);

function isVaultField(value: unknown): value is VaultField {
  return (
    isPlainObject(value) &&
    isLocalizedTextValue(value['label']) &&
    typeof value['value'] === 'string' &&
    (value['copyable'] === undefined || typeof value['copyable'] === 'boolean')
  );
}

function isVaultPrivateLink(value: unknown): value is VaultPrivateLink {
  return (
    isPlainObject(value) &&
    isLocalizedTextValue(value['label']) &&
    typeof value['url'] === 'string' &&
    typeof value['kind'] === 'string' &&
    VALID_LINK_KINDS.has(value['kind'])
  );
}

function isVaultRecord(value: unknown): value is VaultRecord {
  if (!isPlainObject(value)) {
    return false;
  }
  return (
    typeof value['id'] === 'string' &&
    typeof value['category'] === 'string' &&
    VALID_VAULT_CATEGORIES.has(value['category']) &&
    isLocalizedTextValue(value['title']) &&
    typeof value['dateLabel'] === 'string' &&
    (value['placeId'] === undefined || typeof value['placeId'] === 'string') &&
    isStringArray(value['confirmationCodes']) &&
    (value['eTickets'] === undefined || isStringArray(value['eTickets'])) &&
    (value['bookedUnder'] === undefined || typeof value['bookedUnder'] === 'string') &&
    (value['assignedGuests'] === undefined || isStringArray(value['assignedGuests'])) &&
    (value['totalCost'] === undefined || typeof value['totalCost'] === 'string') &&
    (value['rateSummary'] === undefined || isLocalizedTextValue(value['rateSummary'])) &&
    (value['feeBreakdown'] === undefined ||
      (Array.isArray(value['feeBreakdown']) && value['feeBreakdown'].every(isVaultField))) &&
    (value['corporateIdNote'] === undefined || isLocalizedTextValue(value['corporateIdNote'])) &&
    (value['notes'] === undefined || isLocalizedTextValue(value['notes'])) &&
    (value['privateLinks'] === undefined ||
      (Array.isArray(value['privateLinks']) && value['privateLinks'].every(isVaultPrivateLink)))
  );
}

export function isBookingVaultPayload(value: unknown): value is BookingVaultPayload {
  if (
    !isPlainObject(value) ||
    value['schemaVersion'] !== 1 ||
    typeof value['generatedAt'] !== 'string' ||
    !isPlainObject(value['records'])
  ) {
    return false;
  }
  return Object.values(value['records']).every(isVaultRecord);
}

export function parseBookingVaultPayload(
  value: unknown,
  sourceName = 'BookingVaultPayload JSON',
): BookingVaultPayload {
  if (!isBookingVaultPayload(value)) {
    throw new Error(`Invalid BookingVaultPayload schema in ${sourceName}.`);
  }
  return value;
}
