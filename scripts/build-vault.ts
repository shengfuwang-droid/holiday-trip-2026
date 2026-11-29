import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { parseBookingVaultPayload } from '../src/validation/type-guards.ts';
import { encryptVault, unlockVault } from '../src/vault/index.ts';
import { REPO_ROOT, loadVaultPinFromEnv } from './env-loader.ts';

export async function buildEncryptedVaultFile(overridePin?: string): Promise<{
  readonly outputPath: string;
  readonly recordCount: number;
  readonly iterations: number;
}> {
  const secretsPath = resolve(REPO_ROOT, 'data/vault.secrets.local.json');
  if (!existsSync(secretsPath)) {
    throw new Error(
      'Missing gitignored data/vault.secrets.local.json. Cannot build BookingVault envelope.',
    );
  }

  const pin = overridePin ?? loadVaultPinFromEnv();
  if (!pin || pin === 'change-me') {
    throw new Error(
      'Missing or placeholder VAULT_PIN. Set VAULT_PIN in gitignored .env (or pass via environment) before running build:vault.',
    );
  }

  const payload = parseBookingVaultPayload(
    JSON.parse(readFileSync(secretsPath, 'utf8')),
    'data/vault.secrets.local.json',
  );
  const envelope = await encryptVault(payload, pin);

  // Verify round-trip decryption before writing output
  const verified = await unlockVault(envelope, pin);
  const recordCount = Object.keys(verified.records).length;

  const outputPath = resolve(REPO_ROOT, 'src/data/encrypted-vault.json');
  mkdirSync(dirname(outputPath), { recursive: true });
  writeFileSync(outputPath, `${JSON.stringify(envelope, null, 2)}\n`, 'utf8');

  return {
    outputPath,
    recordCount,
    iterations: envelope.kdf.iterations,
  };
}

const isDirectExecution =
  process.argv[1] !== undefined &&
  resolve(process.argv[1]) === resolve(import.meta.filename);

if (isDirectExecution) {
  buildEncryptedVaultFile()
    .then((res) => {
      console.log(
        `[build:vault] Encrypted ${res.recordCount} BookingVault records (${res.iterations} PBKDF2-SHA256 iterations + AES-256-GCM) -> ${res.outputPath}`,
      );
    })
    .catch((err: unknown) => {
      const message = err instanceof Error ? err.message : String(err);
      console.error(`[build:vault] ERROR: ${message}`);
      process.exit(1);
    });
}
