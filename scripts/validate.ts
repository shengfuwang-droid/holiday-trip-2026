import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import {
  ZION_TRAIL_MAP_DATA,
  encryptedVaultEnvelope,
  places,
  syncStateBaseline,
  tripDataset,
} from '../src/data/index.ts';
import {
  COMPANION_SMOKE_FREE_DOC_ID_SHA256,
  MASTER_DOC_ID_SHA256,
  hashSyncDocId,
} from '../src/sync/index.ts';
import { UI_LABELS } from '../src/utils/index.ts';
import {
  type SecretsManifest,
  extractSecretsManifestFromVault,
  parseBookingVaultPayload,
  scanForSecretLeaks,
  validateDataset,
  validateStaticTextContent,
} from '../src/validation/index.ts';
import { MIN_PBKDF2_ITERATIONS, unlockVault } from '../src/vault/index.ts';
import {
  REPO_ROOT,
  loadCompanionDocIdFromEnv,
  loadMasterDocIdFromEnv,
  loadVaultPinFromEnv,
} from './env-loader.ts';

export interface ValidateCliOptions {
  readonly requireDist: boolean;
  readonly requirePreview: boolean;
}

export function parseValidateCliArgs(argv: readonly string[]): ValidateCliOptions {
  let requireDist = false;
  let requirePreview = false;

  for (const arg of argv) {
    if (arg === '--require-dist') {
      requireDist = true;
    } else if (arg === '--require-preview') {
      requirePreview = true;
    }
  }

  return {
    requireDist,
    requirePreview,
  };
}

export async function runValidation(cliOptions?: ValidateCliOptions): Promise<void> {
  const opts = cliOptions ?? parseValidateCliArgs(process.argv.slice(2));
  const failures: string[] = [];

  // 1. Verify BookingVault envelope & optional local secrets round-trip
  if (encryptedVaultEnvelope.kdf.iterations < MIN_PBKDF2_ITERATIONS) {
    failures.push(
      `BookingVault iterations (${encryptedVaultEnvelope.kdf.iterations}) below minimum ${MIN_PBKDF2_ITERATIONS}.`,
    );
  }

  let knownVaultItemIds: ReadonlySet<string> | undefined;
  let secretsManifest: SecretsManifest | undefined;
  let vaultRecordsForLocaleAudit: Record<string, unknown> | undefined;

  const localSecretsPath = resolve(REPO_ROOT, 'data/vault.secrets.local.json');
  const pin = loadVaultPinFromEnv();

  if (existsSync(localSecretsPath)) {
    const localPayload = parseBookingVaultPayload(
      JSON.parse(readFileSync(localSecretsPath, 'utf8')),
      'data/vault.secrets.local.json',
    );
    secretsManifest = extractSecretsManifestFromVault(localPayload);
    knownVaultItemIds = new Set(Object.keys(localPayload.records));
    vaultRecordsForLocaleAudit = localPayload.records;

    if (pin && pin !== 'change-me') {
      const decrypted = await unlockVault(encryptedVaultEnvelope, pin);
      if (JSON.stringify(decrypted) !== JSON.stringify(localPayload)) {
        failures.push(
          'src/data/encrypted-vault.json is out of sync with data/vault.secrets.local.json. Run npm run build:vault.',
        );
      }
    }
  } else if (pin && pin !== 'change-me') {
    const decrypted = await unlockVault(encryptedVaultEnvelope, pin);
    secretsManifest = extractSecretsManifestFromVault(decrypted);
    knownVaultItemIds = new Set(Object.keys(decrypted.records));
    vaultRecordsForLocaleAudit = decrypted.records;
  }

  // 2. Validate dataset, 100% HTTPS Google Maps coverage, referential integrity & zh-TW standards
  const zionDict: Record<string, unknown> = { zionTrailMap: ZION_TRAIL_MAP_DATA };
  const datasetResult = validateDataset(tripDataset, places, {
    expectedPlaceCount: 134,
    knownVaultItemIds,
    enforceFullTripInvariants: true,
    additionalLocalizedDictionaries: vaultRecordsForLocaleAudit
      ? [UI_LABELS, zionDict, vaultRecordsForLocaleAudit]
      : [UI_LABELS, zionDict],
  });

  if (!datasetResult.valid) {
    failures.push(...datasetResult.errors);
  }

  // 2a. Verify 100% HTTPS Google Maps coverage across Zion Trail Map trails, shuttle stops & clinics
  for (const trail of ZION_TRAIL_MAP_DATA.trails) {
    if (!trail.googleMapsUrl.startsWith('https://www.google.com/maps/')) {
      failures.push(
        `ZionTrail("${trail.id}") lacks a verified HTTPS Google Maps URL: "${trail.googleMapsUrl}".`,
      );
    }
  }
  for (const stop of [
    ...ZION_TRAIL_MAP_DATA.canyonStops,
    ...ZION_TRAIL_MAP_DATA.springdaleStops,
    ZION_TRAIL_MAP_DATA.familyHotelsMarker,
  ]) {
    if (!stop.googleMapsUrl.startsWith('https://www.google.com/maps/')) {
      failures.push(
        `ZionShuttleStop("${stop.id}") lacks a verified HTTPS Google Maps URL: "${stop.googleMapsUrl}".`,
      );
    }
  }
  for (const contact of ZION_TRAIL_MAP_DATA.emergencyContacts) {
    if (
      contact.googleMapsUrl !== undefined &&
      !contact.googleMapsUrl.startsWith('https://www.google.com/maps/')
    ) {
      failures.push(
        `ZionEmergencyContact("${contact.id}") lacks a verified HTTPS Google Maps URL: "${contact.googleMapsUrl}".`,
      );
    }
  }

  // 2b. Validate static PWA files (index.html + public/manifest.webmanifest) for Simplified Hanzi, banned zh-TW terms & Apple Maps
  for (const staticRelPath of ['index.html', 'public/manifest.webmanifest']) {
    const absStaticPath = resolve(REPO_ROOT, staticRelPath);
    if (!existsSync(absStaticPath)) {
      failures.push(`Required static PWA file "${staticRelPath}" is missing.`);
    } else {
      const staticContent = readFileSync(absStaticPath, 'utf8');
      failures.push(...validateStaticTextContent(staticContent, staticRelPath));
    }
  }

  // 3. Validate SyncState baseline invariants (SHA-256 digests so public files never expose raw Drive IDs)
  if (
    syncStateBaseline.docId !== MASTER_DOC_ID_SHA256 ||
    syncStateBaseline.companionDocs[0]?.docId !== COMPANION_SMOKE_FREE_DOC_ID_SHA256 ||
    !syncStateBaseline.headRevisionId ||
    !syncStateBaseline.modifiedTime
  ) {
    failures.push(
      'data/sync-state.json is missing required Master/Companion SHA-256 Google Doc baseline fields.',
    );
  }

  const envMasterDocId = loadMasterDocIdFromEnv();
  if (envMasterDocId && hashSyncDocId(envMasterDocId) !== MASTER_DOC_ID_SHA256) {
    failures.push('MASTER_DOC_ID in .env does not match pinned SyncState SHA-256 digest.');
  }
  const envCompanionDocId = loadCompanionDocIdFromEnv();
  if (
    envCompanionDocId &&
    hashSyncDocId(envCompanionDocId) !== COMPANION_SMOKE_FREE_DOC_ID_SHA256
  ) {
    failures.push('COMPANION_DOC_ID in .env does not match pinned Companion Doc SHA-256 digest.');
  }

  // 3b. Enforce --require-dist and --require-preview build output presence when requested
  if (opts.requireDist) {
    for (const requiredBuiltRel of ['dist/index.html', 'dist/manifest.webmanifest', 'dist/sw.js']) {
      if (!existsSync(resolve(REPO_ROOT, requiredBuiltRel))) {
        failures.push(
          `Missing required built PWA artifact "${requiredBuiltRel}" (--require-dist). Run "npm run build" before validate.`,
        );
      }
    }
  }

  if (opts.requirePreview) {
    const previewFile = 'dist-single/holiday-trip-preview.html';
    if (!existsSync(resolve(REPO_ROOT, previewFile))) {
      failures.push(
        `Missing required standalone preview "${previewFile}" (--require-preview). Run "npm run build:preview" before validate.`,
      );
    }
  }

  // 4. Scan all git-tracked files + public source/data + build outputs for plaintext secrets
  const trackedRaw = execFileSync('git', ['ls-files'], {
    cwd: REPO_ROOT,
    encoding: 'utf8',
  });
  const trackedFiles = trackedRaw
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0)
    .map((rel) => resolve(REPO_ROOT, rel));

  // Ensure gitignored local secret files are never tracked by git
  for (const rel of trackedRaw.split(/\r?\n/)) {
    const trimmed = rel.trim();
    if (trimmed === '.env' || trimmed.endsWith('vault.secrets.local.json')) {
      failures.push(`CRITICAL: Secret file "${trimmed}" must NEVER be git-tracked!`);
    }
  }

  const scanTargets: string[] = [
    ...trackedFiles,
    resolve(REPO_ROOT, 'src'),
    resolve(REPO_ROOT, 'data/sync-state.json'),
  ];

  for (const optionalDir of ['public', 'dist', 'dist-single']) {
    const candidate = resolve(REPO_ROOT, optionalDir);
    if (existsSync(candidate)) {
      scanTargets.push(candidate);
    }
  }

  const leakScan = scanForSecretLeaks(scanTargets, secretsManifest, {
    repoRoot: REPO_ROOT,
  });
  if (!leakScan.clean) {
    for (const finding of leakScan.findings) {
      failures.push(
        `[SECRET LEAK · ${finding.category}] ${finding.filePath}: ${finding.description}`,
      );
    }
  }

  if (failures.length > 0) {
    console.error(`[validate] FAILED with ${failures.length} error(s):`);
    for (const failure of failures) {
      console.error(`  - ${failure}`);
    }
    process.exit(1);
  }

  console.log(
    [
      '[validate] PASSED 100%',
      `  • Places verified (HTTPS Google Maps, 0 Apple Maps): ${datasetResult.stats.placeCount}/134`,
      `  • Trip structure: ${datasetResult.stats.legCount} Legs, ${datasetResult.stats.dayPlanCount} DayPlans, ${datasetResult.stats.timelineItemCount} TimelineItems, ${datasetResult.stats.guideEntryCount} GuideEntries, ${datasetResult.stats.actionAlertCount} ActionAlerts`,
      `  • Bilingual en + zh-TW fields + static PWA files verified: ${datasetResult.stats.localizedFieldCount}`,
      `  • SyncState baseline: rev ${syncStateBaseline.headRevisionId} (${syncStateBaseline.modifiedTime})`,
      `  • Secret-leak audit: 0 findings across ${leakScan.scannedFileCount} files`,
    ].join('\n'),
  );
}

const isDirectExecution =
  process.argv[1] !== undefined && resolve(process.argv[1]) === resolve(import.meta.filename);

if (isDirectExecution) {
  runValidation().catch((err: unknown) => {
    const message = err instanceof Error ? err.message : String(err);
    console.error(`[validate] Unexpected error: ${message}`);
    process.exit(1);
  });
}
