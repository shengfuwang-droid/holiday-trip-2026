import type { BookingVaultEnvelope, BookingVaultPayload } from '../types/index.ts';
import { isBookingVaultPayload } from '../validation/type-guards.ts';
import { aes256GcmDecryptFallback, pbkdf2Sha256Fallback } from './pure-crypto-fallback.ts';

export const MIN_PBKDF2_ITERATIONS = 210_000;
export const SALT_BYTE_LENGTH = 16;
export const IV_BYTE_LENGTH = 12;
export const GCM_TAG_BIT_LENGTH = 128;

export class VaultAuthError extends Error {
  constructor(message = 'Invalid passcode or booking vault authentication tag mismatch.') {
    super(message);
    this.name = 'VaultAuthError';
  }
}

export class VaultEnvelopeError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'VaultEnvelopeError';
  }
}

export interface EncryptVaultOptions {
  readonly iterations?: number;
}

function getWebCrypto(): Crypto {
  const webCrypto = globalThis.crypto;
  if (!webCrypto || !webCrypto.subtle) {
    throw new VaultEnvelopeError('Web Crypto API (crypto.subtle) is unavailable in this environment.');
  }
  return webCrypto;
}

function tryGetSubtleCrypto(): SubtleCrypto | null {
  try {
    const webCrypto = globalThis.crypto;
    if (webCrypto && webCrypto.subtle) {
      return webCrypto.subtle;
    }
  } catch {
    // Ignore SecurityError when accessing crypto in restricted sandbox contexts
  }
  return null;
}

function normalizePasscode(pin: string): string {
  const normalized = pin.trim().normalize('NFKC');
  if (normalized.length === 0) {
    throw new VaultAuthError('Passcode cannot be empty.');
  }
  return normalized;
}

function bytesToBase64(bytes: Uint8Array): string {
  let binary = '';
  for (const byte of bytes) {
    binary += String.fromCharCode(byte);
  }
  return btoa(binary);
}

function base64ToBytes(b64: string, fieldName: string): Uint8Array<ArrayBuffer> {
  let binary: string;
  try {
    binary = atob(b64);
  } catch {
    throw new VaultEnvelopeError(`Invalid base64 encoding in ${fieldName}.`);
  }
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

async function deriveAesGcmKey(
  passcode: string,
  salt: Uint8Array<ArrayBuffer>,
  iterations: number,
  usage: 'encrypt' | 'decrypt',
): Promise<CryptoKey> {
  const webCrypto = getWebCrypto();
  const encoder = new TextEncoder();
  const rawPasscode = encoder.encode(passcode);
  const passcodeBytes = new Uint8Array(rawPasscode.byteLength);
  passcodeBytes.set(rawPasscode);

  const keyMaterial = await webCrypto.subtle.importKey(
    'raw',
    passcodeBytes,
    'PBKDF2',
    false,
    ['deriveKey'],
  );

  return webCrypto.subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt,
      iterations,
      hash: 'SHA-256',
    },
    keyMaterial,
    {
      name: 'AES-GCM',
      length: 256,
    },
    false,
    [usage],
  );
}

export async function encryptVault(
  payload: BookingVaultPayload,
  pin: string,
  options?: EncryptVaultOptions,
): Promise<BookingVaultEnvelope> {
  const normalizedPin = normalizePasscode(pin);
  const iterations = options?.iterations ?? MIN_PBKDF2_ITERATIONS;
  if (!Number.isInteger(iterations) || iterations < MIN_PBKDF2_ITERATIONS) {
    throw new VaultEnvelopeError(
      `PBKDF2 iterations must be an integer >= ${MIN_PBKDF2_ITERATIONS} (received ${String(iterations)}).`,
    );
  }

  const webCrypto = getWebCrypto();
  const salt = new Uint8Array(SALT_BYTE_LENGTH);
  const iv = new Uint8Array(IV_BYTE_LENGTH);
  webCrypto.getRandomValues(salt);
  webCrypto.getRandomValues(iv);

  const key = await deriveAesGcmKey(normalizedPin, salt, iterations, 'encrypt');
  const encoder = new TextEncoder();
  const encodedJson = encoder.encode(JSON.stringify(payload));
  const plaintext = new Uint8Array(encodedJson.byteLength);
  plaintext.set(encodedJson);

  const ciphertextBuffer = await webCrypto.subtle.encrypt(
    {
      name: 'AES-GCM',
      iv,
      tagLength: GCM_TAG_BIT_LENGTH,
    },
    key,
    plaintext,
  );

  return {
    version: 1,
    kdf: {
      algorithm: 'PBKDF2',
      hash: 'SHA-256',
      iterations,
      saltBase64: bytesToBase64(new Uint8Array(salt)),
    },
    cipher: {
      algorithm: 'AES-256-GCM',
      ivBase64: bytesToBase64(new Uint8Array(iv)),
      ciphertextBase64: bytesToBase64(new Uint8Array(ciphertextBuffer)),
    },
  };
}

export async function unlockVault(
  envelope: BookingVaultEnvelope,
  pin: string,
): Promise<BookingVaultPayload> {
  const normalizedPin = normalizePasscode(pin);

  if (envelope.version !== 1) {
    throw new VaultEnvelopeError(`Unsupported vault envelope version: ${String(envelope.version)}`);
  }
  if (envelope.kdf.algorithm !== 'PBKDF2' || envelope.kdf.hash !== 'SHA-256') {
    throw new VaultEnvelopeError('Unsupported vault KDF configuration.');
  }
  if (
    !Number.isInteger(envelope.kdf.iterations) ||
    envelope.kdf.iterations < MIN_PBKDF2_ITERATIONS
  ) {
    throw new VaultEnvelopeError(
      `Vault PBKDF2 iterations (${String(envelope.kdf.iterations)}) are below minimum ${MIN_PBKDF2_ITERATIONS}.`,
    );
  }
  if (envelope.cipher.algorithm !== 'AES-256-GCM') {
    throw new VaultEnvelopeError('Unsupported vault cipher algorithm.');
  }

  const salt = base64ToBytes(envelope.kdf.saltBase64, 'kdf.saltBase64');
  if (salt.byteLength !== SALT_BYTE_LENGTH) {
    throw new VaultEnvelopeError(
      `Expected ${SALT_BYTE_LENGTH}-byte salt, received ${salt.byteLength} bytes.`,
    );
  }

  const iv = base64ToBytes(envelope.cipher.ivBase64, 'cipher.ivBase64');
  if (iv.byteLength !== IV_BYTE_LENGTH) {
    throw new VaultEnvelopeError(
      `Expected ${IV_BYTE_LENGTH}-byte IV, received ${iv.byteLength} bytes.`,
    );
  }

  const ciphertext = base64ToBytes(envelope.cipher.ciphertextBase64, 'cipher.ciphertextBase64');
  if (ciphertext.byteLength <= GCM_TAG_BIT_LENGTH / 8) {
    throw new VaultEnvelopeError('Ciphertext is shorter than AES-GCM authentication tag.');
  }

  const subtle = tryGetSubtleCrypto();
  let decryptedBuffer: ArrayBuffer;

  if (subtle) {
    const key = await deriveAesGcmKey(normalizedPin, salt, envelope.kdf.iterations, 'decrypt');
    try {
      decryptedBuffer = await subtle.decrypt(
        {
          name: 'AES-GCM',
          iv,
          tagLength: GCM_TAG_BIT_LENGTH,
        },
        key,
        ciphertext,
      );
    } catch {
      throw new VaultAuthError();
    }
  } else {
    const derivedKey = pbkdf2Sha256Fallback(normalizedPin, salt, envelope.kdf.iterations);
    try {
      const plainBuf = aes256GcmDecryptFallback(derivedKey, iv, ciphertext);
      if (plainBuf === null) {
        throw new VaultAuthError();
      }
      decryptedBuffer = plainBuf;
    } finally {
      derivedKey.fill(0);
    }
  }

  const decoder = new TextDecoder('utf-8', { fatal: true });
  let parsed: unknown;
  try {
    const jsonText = decoder.decode(decryptedBuffer);
    parsed = JSON.parse(jsonText);
  } catch {
    throw new VaultEnvelopeError('Decrypted vault payload is not valid UTF-8 BookingVault JSON.');
  }

  if (!isBookingVaultPayload(parsed)) {
    throw new VaultEnvelopeError('Decrypted JSON does not match BookingVaultPayload schema.');
  }

  return parsed;
}
