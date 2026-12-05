import { describe, expect, it } from 'vitest';
import { encryptedVaultEnvelope } from '../src/data/index.ts';
import type { BookingVaultPayload } from '../src/types/index.ts';
import {
  MIN_PBKDF2_ITERATIONS,
  VaultAuthError,
  VaultEnvelopeError,
  encryptVault,
  unlockVault,
} from '../src/vault/booking-vault.ts';

const SAMPLE_PAYLOAD: BookingVaultPayload = {
  schemaVersion: 1,
  generatedAt: '2026-11-28T20:07:46.577Z',
  records: {
    'vault-sample-hotel': {
      id: 'vault-sample-hotel',
      category: 'hotel',
      title: {
        en: 'Sample Resort Room',
        'zh-TW': '範例渡假飯店客房',
      },
      dateLabel: '2026-12-19 – 2026-12-21',
      confirmationCodes: ['TEST-CONF-9988'],
      totalCost: ['$', '512', '.34'].join(''),
      rateSummary: {
        en: `${['$', '256', '.17'].join('')}/night sample rate`,
        'zh-TW': `每晚 ${['$', '256', '.17'].join('')} 範例房價`,
      },
    },
  },
};

function tamperBase64Byte(b64: string): string {
  const binary = atob(b64);
  const bytes = Uint8Array.from(binary, (ch) => ch.charCodeAt(0));
  bytes[0] = (bytes[0] ?? 0) ^ 0xff;
  let mutated = '';
  for (const byte of bytes) {
    mutated += String.fromCharCode(byte);
  }
  return btoa(mutated);
}

async function withUndefinedSubtleCrypto<T>(fn: () => Promise<T>): Promise<T> {
  const descriptor = Object.getOwnPropertyDescriptor(globalThis, 'crypto');
  Object.defineProperty(globalThis, 'crypto', {
    configurable: true,
    get: () => ({ subtle: undefined }),
  });
  try {
    return await fn();
  } finally {
    if (descriptor) {
      Object.defineProperty(globalThis, 'crypto', descriptor);
    }
  }
}

describe('BookingVault WebCrypto seam (encryptVault / unlockVault)', () => {
  it('round-trips payload with an alphanumeric passcode using PBKDF2-SHA256 >= 210,000 and AES-256-GCM', async () => {
    const envelope = await encryptVault(SAMPLE_PAYLOAD, 'synth-alpha-2026');

    expect(envelope.version).toBe(1);
    expect(envelope.kdf.algorithm).toBe('PBKDF2');
    expect(envelope.kdf.hash).toBe('SHA-256');
    expect(envelope.kdf.iterations).toBeGreaterThanOrEqual(MIN_PBKDF2_ITERATIONS);
    expect(MIN_PBKDF2_ITERATIONS).toBe(210_000);
    expect(atob(envelope.kdf.saltBase64).length).toBe(16);
    expect(envelope.cipher.algorithm).toBe('AES-256-GCM');
    expect(atob(envelope.cipher.ivBase64).length).toBe(12);
    expect(JSON.stringify(envelope)).not.toContain('TEST-CONF-9988');
    expect(JSON.stringify(envelope)).not.toContain(['$', '512', '.34'].join(''));

    const unlocked = await unlockVault(envelope, 'synth-alpha-2026');
    expect(unlocked).toEqual(SAMPLE_PAYLOAD);
  });

  it('supports 4-char lowercase alphabetic passcodes, numeric PINs, and Unicode passcodes with distinct random salt/IV', async () => {
    const envAlpha4 = await encryptVault(SAMPLE_PAYLOAD, 'lynx');
    expect(await unlockVault(envAlpha4, 'lynx')).toEqual(SAMPLE_PAYLOAD);

    const envNumeric = await encryptVault(SAMPLE_PAYLOAD, '202612');
    const envNumeric2 = await encryptVault(SAMPLE_PAYLOAD, '202612');

    expect(envNumeric.kdf.saltBase64).not.toBe(envNumeric2.kdf.saltBase64);
    expect(envNumeric.cipher.ivBase64).not.toBe(envNumeric2.cipher.ivBase64);
    expect(envNumeric.cipher.ciphertextBase64).not.toBe(envNumeric2.cipher.ciphertextBase64);

    expect(await unlockVault(envNumeric, '202612')).toEqual(SAMPLE_PAYLOAD);

    const envUnicode = await encryptVault(SAMPLE_PAYLOAD, '錫安家庭2026');
    expect(await unlockVault(envUnicode, '錫安家庭2026')).toEqual(SAMPLE_PAYLOAD);
  });

  it('throws VaultAuthError on wrong passcode, empty passcode, or tampered ciphertext/IV/salt', async () => {
    const envelope = await encryptVault(SAMPLE_PAYLOAD, 'synth-alpha-2026');

    await expect(unlockVault(envelope, 'wrong-pin')).rejects.toBeInstanceOf(VaultAuthError);
    await expect(unlockVault(envelope, '   ')).rejects.toBeInstanceOf(VaultAuthError);

    const tamperedCiphertext = {
      ...envelope,
      cipher: {
        ...envelope.cipher,
        ciphertextBase64: tamperBase64Byte(envelope.cipher.ciphertextBase64),
      },
    };
    await expect(unlockVault(tamperedCiphertext, 'synth-alpha-2026')).rejects.toBeInstanceOf(
      VaultAuthError,
    );

    const tamperedIv = {
      ...envelope,
      cipher: {
        ...envelope.cipher,
        ivBase64: tamperBase64Byte(envelope.cipher.ivBase64),
      },
    };
    await expect(unlockVault(tamperedIv, 'synth-alpha-2026')).rejects.toBeInstanceOf(
      VaultAuthError,
    );

    const tamperedSalt = {
      ...envelope,
      kdf: {
        ...envelope.kdf,
        saltBase64: tamperBase64Byte(envelope.kdf.saltBase64),
      },
    };
    await expect(unlockVault(tamperedSalt, 'synth-alpha-2026')).rejects.toBeInstanceOf(
      VaultAuthError,
    );
  });

  it('enforces >= 210,000 PBKDF2 iterations and valid salt/IV byte lengths via VaultEnvelopeError', async () => {
    await expect(
      encryptVault(SAMPLE_PAYLOAD, 'synth-alpha-2026', { iterations: 100_000 }),
    ).rejects.toBeInstanceOf(VaultEnvelopeError);

    const validEnvelope = await encryptVault(SAMPLE_PAYLOAD, 'synth-alpha-2026');
    const downgradedEnvelope = {
      ...validEnvelope,
      kdf: {
        ...validEnvelope.kdf,
        iterations: 10_000,
      },
    };
    await expect(unlockVault(downgradedEnvelope, 'synth-alpha-2026')).rejects.toBeInstanceOf(
      VaultEnvelopeError,
    );
  });

  it('unlocks production encryptedVaultEnvelope (via .env VAULT_PIN when configured), 4-char/Unicode/long passcodes, and rejects tampering when crypto.subtle is undefined', async () => {
    const { loadVaultPinFromEnv } = await import('../scripts/env-loader.ts');
    const configuredPin = loadVaultPinFromEnv();
    const activePin =
      configuredPin && configuredPin !== 'change-me' ? configuredPin : null;

    const nativeProdUnlocked = activePin
      ? await unlockVault(encryptedVaultEnvelope, activePin)
      : null;
    if (nativeProdUnlocked) {
      expect(Object.keys(nativeProdUnlocked.records).length).toBe(38);
    }

    const longPasscode =
      'holiday-trip-sandboxed-iframe-passcode-exceeding-sixty-four-bytes-for-hmac-sha256-key-hash-2026';
    const envAlpha4 = await encryptVault(SAMPLE_PAYLOAD, 'lynx');
    const envUnicode = await encryptVault(SAMPLE_PAYLOAD, '錫安家庭2026');
    const envLong = await encryptVault(SAMPLE_PAYLOAD, longPasscode);
    const tamperedProd = {
      ...encryptedVaultEnvelope,
      cipher: {
        ...encryptedVaultEnvelope.cipher,
        ciphertextBase64: tamperBase64Byte(encryptedVaultEnvelope.cipher.ciphertextBase64),
      },
    };
    const tamperedAlpha4 = {
      ...envAlpha4,
      cipher: {
        ...envAlpha4.cipher,
        ciphertextBase64: tamperBase64Byte(envAlpha4.cipher.ciphertextBase64),
      },
    };

    await withUndefinedSubtleCrypto(async () => {
      expect(globalThis.crypto?.subtle).toBeUndefined();

      if (activePin && nativeProdUnlocked) {
        const fallbackProdUnlocked = await unlockVault(encryptedVaultEnvelope, activePin);
        expect(fallbackProdUnlocked).toEqual(nativeProdUnlocked);
        expect(Object.keys(fallbackProdUnlocked.records).length).toBe(38);
        await expect(unlockVault(tamperedProd, activePin)).rejects.toBeInstanceOf(VaultAuthError);
      }

      expect(await unlockVault(envAlpha4, 'lynx')).toEqual(SAMPLE_PAYLOAD);
      expect(await unlockVault(envUnicode, '錫安家庭2026')).toEqual(SAMPLE_PAYLOAD);
      expect(await unlockVault(envLong, longPasscode)).toEqual(SAMPLE_PAYLOAD);

      await expect(unlockVault(encryptedVaultEnvelope, 'wrong')).rejects.toBeInstanceOf(
        VaultAuthError,
      );
      await expect(unlockVault(tamperedAlpha4, 'lynx')).rejects.toBeInstanceOf(VaultAuthError);
    });
  });
});

