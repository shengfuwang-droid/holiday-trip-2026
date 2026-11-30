import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

export const REPO_ROOT = resolve(import.meta.dirname, '..');

export function loadEnvValue(key: string): string | null {
  const fromProcess = process.env[key];
  if (fromProcess && fromProcess.trim().length > 0) {
    return fromProcess.trim();
  }

  const envPath = resolve(REPO_ROOT, '.env');
  if (!existsSync(envPath)) {
    return null;
  }

  const prefix = `${key}=`;
  const lines = readFileSync(envPath, 'utf8').split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (trimmed.length === 0 || trimmed.startsWith('#')) {
      continue;
    }
    if (trimmed.startsWith(prefix)) {
      const value = trimmed.slice(prefix.length).trim();
      return value.replace(/^['"]|['"]$/g, '');
    }
  }
  return null;
}

export function loadVaultPinFromEnv(): string | null {
  return loadEnvValue('VAULT_PIN');
}

export function loadMasterDocIdFromEnv(): string | null {
  const val = loadEnvValue('MASTER_DOC_ID');
  return val && val !== 'master-doc-id-from-env' ? val : null;
}

export function loadCompanionDocIdFromEnv(): string | null {
  const val = loadEnvValue('COMPANION_DOC_ID');
  return val && val !== 'companion-doc-id-from-env' ? val : null;
}

export function loadDrivePreviewFileIdFromEnv(): string | null {
  const val = loadEnvValue('DRIVE_PREVIEW_FILE_ID');
  return val && val !== 'drive-preview-file-id-from-env' ? val : null;
}

