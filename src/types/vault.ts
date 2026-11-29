import type { LocalizedText } from './common.ts';

export interface BookingVaultEnvelope {
  readonly version: 1;
  readonly kdf: {
    readonly algorithm: 'PBKDF2';
    readonly hash: 'SHA-256';
    readonly iterations: number;
    readonly saltBase64: string;
  };
  readonly cipher: {
    readonly algorithm: 'AES-256-GCM';
    readonly ivBase64: string;
    readonly ciphertextBase64: string;
  };
}

export type VaultRecordCategory =
  | 'flight'
  | 'hotel'
  | 'rental-car'
  | 'dining'
  | 'show'
  | 'tour'
  | 'note';

export interface VaultPrivateLink {
  readonly label: LocalizedText;
  readonly url: string;
  readonly kind: 'email' | 'manage' | 'waiver' | 'keep' | 'calendar' | 'gdoc';
}

export interface VaultField {
  readonly label: LocalizedText;
  readonly value: string;
  readonly copyable?: boolean;
}

export interface VaultRecord {
  readonly id: string;
  readonly category: VaultRecordCategory;
  readonly title: LocalizedText;
  readonly dateLabel: string;
  readonly placeId?: string;
  readonly confirmationCodes: readonly string[];
  readonly eTickets?: readonly string[];
  readonly bookedUnder?: string;
  readonly assignedGuests?: readonly string[];
  readonly totalCost?: string;
  readonly rateSummary?: LocalizedText;
  readonly feeBreakdown?: readonly VaultField[];
  readonly corporateIdNote?: LocalizedText;
  readonly notes?: LocalizedText;
  readonly privateLinks?: readonly VaultPrivateLink[];
}

export interface BookingVaultPayload {
  readonly schemaVersion: 1;
  readonly generatedAt: string;
  readonly records: Readonly<Record<string, VaultRecord>>;
}
