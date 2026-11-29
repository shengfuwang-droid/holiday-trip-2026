import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { buildEncryptedVaultFile } from './build-vault.ts';
import { REPO_ROOT } from './env-loader.ts';

async function main(): Promise<void> {
  const newPin = process.argv[2]?.trim();
  if (!newPin || newPin.length < 4 || newPin === 'change-me') {
    console.error(
      'Usage: npm run set-pin -- <new-passcode>\nPasscode must be at least 4 characters (alphanumeric or numeric) and not "change-me".',
    );
    process.exit(1);
  }

  const envPath = resolve(REPO_ROOT, '.env');
  const existingLines = existsSync(envPath)
    ? readFileSync(envPath, 'utf8').split(/\r?\n/)
    : [];

  let updated = false;
  const nextLines = existingLines.map((line) => {
    if (line.trim().startsWith('VAULT_PIN=')) {
      updated = true;
      return `VAULT_PIN=${newPin}`;
    }
    return line;
  });

  if (!updated) {
    nextLines.push(`VAULT_PIN=${newPin}`);
  }

  const normalizedContent = `${nextLines.filter((l, idx, arr) => !(idx === arr.length - 1 && l === '')).join('\n')}\n`;
  writeFileSync(envPath, normalizedContent, 'utf8');

  const result = await buildEncryptedVaultFile(newPin);
  console.log(
    `[set-pin] Updated gitignored .env and re-encrypted ${result.recordCount} BookingVault records (${result.iterations} PBKDF2 iterations).`,
  );
}

main().catch((err: unknown) => {
  const message = err instanceof Error ? err.message : String(err);
  console.error(`[set-pin] ERROR: ${message}`);
  process.exit(1);
});
