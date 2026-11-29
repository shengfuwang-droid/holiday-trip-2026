import rawEnvelope from './encrypted-vault.json' with { type: 'json' };
import type { BookingVaultEnvelope } from '../types/index.ts';
import { parseBookingVaultEnvelope } from '../validation/type-guards.ts';

export const encryptedVaultEnvelope: BookingVaultEnvelope = parseBookingVaultEnvelope(
  rawEnvelope,
  'src/data/encrypted-vault.json',
);

