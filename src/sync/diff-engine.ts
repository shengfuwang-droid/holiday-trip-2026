import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import type { Place, SyncState } from '../types/index.ts';
import type {
  SecretLeakCategory,
  SecretsManifest,
} from '../validation/secret-leak-scanner.ts';
import { isPlainObject } from '../validation/type-guards.ts';
import {
  type SyncCadenceOptions,
  type SyncCadenceReport,
  evaluateSyncCadence,
} from './cadence.ts';
import {
  detectSensitiveVaultCategories,
  redactSensitiveSyncText,
} from './redactor.ts';
import type {
  UpstreamCommentRecord,
  UpstreamMetadataSnapshot,
  WorkspaceSyncClient,
} from './workspace-client.ts';

export type SyncCheckStatus = 'UNCHANGED' | 'CHANGED';

export type CommentDiffChangeType = 'added' | 'resolved' | 'reopened' | 'replied' | 'updated';

export interface SyncCommentDiff {
  readonly commentId: string;
  readonly changeType: CommentDiffChangeType;
  readonly tabId: string;
  readonly quotedText: string;
  readonly author: string;
  readonly previousRepliesCount: number;
  readonly currentRepliesCount: number;
  readonly resolved: boolean;
  readonly latestReplySummary?: string;
}

export interface SyncSectionDiff {
  readonly heading: string;
  readonly changeType: 'added' | 'modified' | 'removed';
  readonly addedLineCount: number;
  readonly removedLineCount: number;
  readonly previewLines: readonly string[];
}

export interface SyncTabDiff {
  readonly tabId: string;
  readonly title: string;
  readonly changeType: 'added' | 'modified' | 'removed' | 'unchanged';
  readonly contentSha256: string;
  readonly snapshotPath?: string;
  readonly modifiedSections: readonly SyncSectionDiff[];
}

export interface CandidateVenueFinding {
  readonly name: string;
  readonly tabId: string;
  readonly sectionHeading: string;
  readonly hasGoogleMapsUrlInDoc: boolean;
  readonly appleMapsHazardDetected: boolean;
  readonly extractedGoogleMapsUrl?: string;
  readonly linePreview?: string;
}

export interface VaultCandidateFinding {
  readonly tabId: string;
  readonly sectionHeading: string;
  readonly categories: readonly SecretLeakCategory[];
  readonly redactedPreview: string;
}

export interface ActionAlertCandidateFinding {
  readonly reason: string;
  readonly tabId: string;
  readonly detail: string;
}

export interface CompanionDocDiff {
  readonly docId: string;
  readonly title: string;
  readonly previousHeadRevisionId: string;
  readonly currentHeadRevisionId: string;
  readonly previousModifiedTime: string;
  readonly currentModifiedTime: string;
  readonly previousShared: boolean;
  readonly currentShared: boolean;
}

export interface UpstreamSyncReport {
  readonly status: SyncCheckStatus;
  readonly hasChanges: boolean;
  readonly checkedAt: string;
  readonly redacted: boolean;
  readonly dryRun: boolean;
  readonly updatedSyncStateTimestamp: boolean;
  readonly baselineHeadRevisionId: string;
  readonly liveHeadRevisionId: string;
  readonly baselineModifiedTime: string;
  readonly liveModifiedTime: string;
  readonly driftReasons: readonly string[];
  readonly cadence: SyncCadenceReport;
  readonly tabDiffs: readonly SyncTabDiff[];
  readonly commentDiffs: readonly SyncCommentDiff[];
  readonly companionDocDiffs: readonly CompanionDocDiff[];
  readonly candidateNewVenues: readonly CandidateVenueFinding[];
  readonly vaultCandidates: readonly VaultCandidateFinding[];
  readonly actionAlertCandidates: readonly ActionAlertCandidateFinding[];
  readonly snapshotFilesWritten: readonly string[];
}

export interface RunUpstreamSyncCheckOptions {
  readonly baseline: SyncState;
  readonly client: WorkspaceSyncClient;
  readonly syncStatePath?: string;
  readonly cacheDir?: string;
  readonly previousTabMarkdown?: Readonly<Record<string, string>>;
  readonly knownPlaces?: readonly Place[];
  readonly secretsManifest?: SecretsManifest;
  readonly dryRun?: boolean;
  readonly updateTimestamp?: boolean;
  readonly redact?: boolean;
  readonly now?: Date | string;
  readonly cadenceOptions?: SyncCadenceOptions;
}

const SHA256_HEX_REGEX = /^[a-f0-9]{64}$/i;

function sha256Hex(content: string): string {
  return createHash('sha256').update(content, 'utf8').digest('hex');
}

function maybeRedact(
  text: string,
  redact: boolean,
  secretsManifest?: SecretsManifest,
): string {
  if (!redact) {
    return text;
  }
  return redactSensitiveSyncText(text, { secretsManifest });
}

function sanitizeTabId(tabId: string): string {
  return tabId.replace(/[^a-zA-Z0-9._-]/g, '_');
}

function getSnapshotMarkdownPath(cacheDir: string, revId: string, tabId: string): string {
  return join(cacheDir, 'snapshots', `rev-${revId}`, `${sanitizeTabId(tabId)}.md`);
}

function getSnapshotDigestPath(cacheDir: string, revId: string, tabId: string): string {
  return join(cacheDir, 'snapshots', `rev-${revId}`, `${sanitizeTabId(tabId)}.digests.json`);
}

function computeCombinedContentSha256(
  tabs: readonly { readonly tabId: string }[],
  tabHashes: ReadonlyMap<string, string>,
): string {
  return sha256Hex(tabs.map((t) => `${t.tabId}:${tabHashes.get(t.tabId) ?? ''}`).join('\n'));
}

interface ParsedMarkdownSection {
  readonly heading: string;
  readonly lines: readonly string[];
}

interface CachedLineDigest {
  readonly rawSha256: string;
  readonly redactedLine: string;
}

interface CachedSectionDigest {
  readonly headingSha256: string;
  readonly redactedHeading: string;
  readonly lines: readonly CachedLineDigest[];
}

interface CachedTabDigest {
  readonly schemaVersion: 1;
  readonly tabId: string;
  readonly headRevisionId: string;
  readonly contentSha256: string;
  readonly sections: readonly CachedSectionDigest[];
}

function parseMarkdownIntoSections(markdown: string): readonly ParsedMarkdownSection[] {
  const rawLines = markdown.replace(/\r\n/g, '\n').split('\n');
  const sections: { heading: string; lines: string[] }[] = [];
  let current: { heading: string; lines: string[] } = {
    heading: '(Document Preamble)',
    lines: [],
  };

  for (const line of rawLines) {
    const headingMatch = /^(#{1,3})\s+(.+?)\s*$/.exec(line);
    if (headingMatch && headingMatch[2]) {
      if (current.lines.length > 0 || current.heading !== '(Document Preamble)') {
        sections.push(current);
      }
      current = {
        heading: headingMatch[2].trim(),
        lines: [line],
      };
    } else {
      current.lines.push(line);
    }
  }
  if (current.lines.length > 0 || sections.length === 0) {
    sections.push(current);
  }
  return sections;
}

function normalizeNonEmptyLines(lines: readonly string[]): string[] {
  return lines.map((l) => l.trimEnd()).filter((l) => l.trim().length > 0);
}

function buildTabDigest(
  tabId: string,
  headRevisionId: string,
  rawMd: string,
  secretsManifest?: SecretsManifest,
): CachedTabDigest {
  const sections = parseMarkdownIntoSections(rawMd).map((sec): CachedSectionDigest => {
    const nonEmpty = normalizeNonEmptyLines(sec.lines);
    return {
      headingSha256: `sha256:${sha256Hex(sec.heading)}`,
      redactedHeading: redactSensitiveSyncText(sec.heading, { secretsManifest }),
      lines: nonEmpty.map((rawLine) => ({
        rawSha256: `sha256:${sha256Hex(rawLine)}`,
        redactedLine: redactSensitiveSyncText(rawLine, { secretsManifest }),
      })),
    };
  });

  return {
    schemaVersion: 1,
    tabId,
    headRevisionId,
    contentSha256: sha256Hex(rawMd),
    sections,
  };
}

function isCachedLineDigest(value: unknown): value is CachedLineDigest {
  return (
    isPlainObject(value) &&
    typeof value['rawSha256'] === 'string' &&
    typeof value['redactedLine'] === 'string'
  );
}

function isCachedSectionDigest(value: unknown): value is CachedSectionDigest {
  return (
    isPlainObject(value) &&
    typeof value['headingSha256'] === 'string' &&
    typeof value['redactedHeading'] === 'string' &&
    Array.isArray(value['lines']) &&
    value['lines'].every(isCachedLineDigest)
  );
}

function readCachedTabDigest(filePath: string): CachedTabDigest | undefined {
  if (!existsSync(filePath)) {
    return undefined;
  }
  try {
    const parsed: unknown = JSON.parse(readFileSync(filePath, 'utf8'));
    if (
      isPlainObject(parsed) &&
      parsed['schemaVersion'] === 1 &&
      typeof parsed['tabId'] === 'string' &&
      typeof parsed['headRevisionId'] === 'string' &&
      typeof parsed['contentSha256'] === 'string' &&
      Array.isArray(parsed['sections']) &&
      parsed['sections'].every(isCachedSectionDigest)
    ) {
      return {
        schemaVersion: 1,
        tabId: parsed['tabId'],
        headRevisionId: parsed['headRevisionId'],
        contentSha256: parsed['contentSha256'],
        sections: parsed['sections'],
      };
    }
  } catch {
    // Ignore malformed scratch digest files
  }
  return undefined;
}

function writeTabSnapshotToCache(
  cacheDir: string,
  revId: string,
  tabId: string,
  rawMd: string,
  redact: boolean,
  secretsManifest?: SecretsManifest,
): string {
  const mdPath = getSnapshotMarkdownPath(cacheDir, revId, tabId);
  const digestPath = getSnapshotDigestPath(cacheDir, revId, tabId);
  mkdirSync(dirname(mdPath), { recursive: true });
  writeFileSync(mdPath, maybeRedact(rawMd, redact, secretsManifest), 'utf8');
  // Digest sidecar always stores redacted strings + SHA-256 digests so .sync-cache stays 100% secret-free
  const digest = buildTabDigest(tabId, revId, rawMd, secretsManifest);
  writeFileSync(digestPath, `${JSON.stringify(digest, null, 2)}\n`, 'utf8');
  return mdPath;
}

function computeLineDiff(
  beforeLines: readonly string[],
  afterLines: readonly string[],
): { readonly added: readonly string[]; readonly removed: readonly string[] } {
  const prev = normalizeNonEmptyLines(beforeLines);
  const next = normalizeNonEmptyLines(afterLines);

  const prevCounts = new Map<string, number>();
  for (const line of prev) {
    prevCounts.set(line, (prevCounts.get(line) ?? 0) + 1);
  }

  const nextCounts = new Map<string, number>();
  for (const line of next) {
    nextCounts.set(line, (nextCounts.get(line) ?? 0) + 1);
  }

  const added: string[] = [];
  const usedAdded = new Map<string, number>();
  for (const line of next) {
    const prevCount = prevCounts.get(line) ?? 0;
    const seen = (usedAdded.get(line) ?? 0) + 1;
    usedAdded.set(line, seen);
    if (seen > prevCount) {
      added.push(line);
    }
  }

  const removed: string[] = [];
  const usedRemoved = new Map<string, number>();
  for (const line of prev) {
    const nextCount = nextCounts.get(line) ?? 0;
    const seen = (usedRemoved.get(line) ?? 0) + 1;
    usedRemoved.set(line, seen);
    if (seen > nextCount) {
      removed.push(line);
    }
  }

  return { added, removed };
}

function computeDigestLineDiff(
  priorDigests: readonly CachedLineDigest[],
  liveRawLines: readonly string[],
): {
  readonly addedRawLines: readonly string[];
  readonly removedRedactedLines: readonly string[];
} {
  const normalizedLive = normalizeNonEmptyLines(liveRawLines);
  const liveEntries = normalizedLive.map((rawLine) => ({
    rawLine,
    rawSha256: `sha256:${sha256Hex(rawLine)}`,
  }));

  const priorCounts = new Map<string, number>();
  for (const d of priorDigests) {
    priorCounts.set(d.rawSha256, (priorCounts.get(d.rawSha256) ?? 0) + 1);
  }

  const liveCounts = new Map<string, number>();
  for (const e of liveEntries) {
    liveCounts.set(e.rawSha256, (liveCounts.get(e.rawSha256) ?? 0) + 1);
  }

  const addedRawLines: string[] = [];
  const usedAdded = new Map<string, number>();
  for (const e of liveEntries) {
    const prevCount = priorCounts.get(e.rawSha256) ?? 0;
    const seen = (usedAdded.get(e.rawSha256) ?? 0) + 1;
    usedAdded.set(e.rawSha256, seen);
    if (seen > prevCount) {
      addedRawLines.push(e.rawLine);
    }
  }

  const removedRedactedLines: string[] = [];
  const usedRemoved = new Map<string, number>();
  for (const d of priorDigests) {
    const nextCount = liveCounts.get(d.rawSha256) ?? 0;
    const seen = (usedRemoved.get(d.rawSha256) ?? 0) + 1;
    usedRemoved.set(d.rawSha256, seen);
    if (seen > nextCount) {
      removedRedactedLines.push(d.redactedLine);
    }
  }

  return { addedRawLines, removedRedactedLines };
}

const CANDIDATE_SENSITIVE_SPAN_REGEX =
  /^[\\#$€£¥+-]|[$€£¥]\s*\d|\\?#[A-Z0-9][A-Z0-9-]{3,}\b|\b(?:conf(?:irmation)?|pnr|booking|reservation|locator|eticket|voucher)\b/i;

function extractCandidateVenuesFromAddedLines(
  addedLines: readonly string[],
  tabId: string,
  sectionHeading: string,
  knownPlaceNamesLower: ReadonlySet<string>,
  options?: {
    readonly redact?: boolean;
    readonly secretsManifest?: SecretsManifest;
  },
): readonly CandidateVenueFinding[] {
  const redact = options?.redact ?? true;
  const secretsManifest = options?.secretsManifest;
  const safeSectionHeading = maybeRedact(sectionHeading, redact, secretsManifest);
  const findings: CandidateVenueFinding[] = [];
  const seenNames = new Set<string>();

  const genericBoldIgnore = new Set([
    'dates',
    'travelers',
    'companion guide',
    'note',
    'important',
    'warning',
    'time',
    'status',
    'location',
    'address',
    'hours',
    'summary',
    'confirmation',
    'booking',
    'action',
    'why go',
    'best for',
  ]);

  for (const line of addedLines) {
    if (/^#{1,6}\s/.test(line) || /^\|[\s:-]+\|/.test(line)) {
      continue;
    }

    const googleMapsMatch =
      /https:\/\/(?:www\.google\.com\/maps|maps\.google\.com)\/[^\s)"'<>]*/i.exec(line);
    const appleMapsHazardDetected = /https?:\/\/maps\.apple\.com\b/i.test(line);

    const candidatesInLine: string[] = [];

    for (const linkMatch of line.matchAll(/\[([^[\]]{3,70})\]\((https?:\/\/[^)\s]+)\)/g)) {
      const label = linkMatch[1]?.trim();
      if (label && !/^https?:\/\//i.test(label) && !/google maps|map|link|website|menu/i.test(label)) {
        candidatesInLine.push(label);
      }
    }

    for (const boldMatch of line.matchAll(/\*\*([^*:]{3,70})\*\*/g)) {
      const label = boldMatch[1]?.trim();
      if (label) {
        candidatesInLine.push(label);
      }
    }

    for (const rawName of candidatesInLine) {
      if (
        CANDIDATE_SENSITIVE_SPAN_REGEX.test(rawName) ||
        detectSensitiveVaultCategories(rawName, { secretsManifest }).length > 0
      ) {
        continue;
      }

      const cleaned = rawName.replace(/\s*\([^)]*\)\s*$/, '').trim();
      const lower = cleaned.toLowerCase();
      if (
        cleaned.length < 3 ||
        genericBoldIgnore.has(lower) ||
        seenNames.has(lower) ||
        knownPlaceNamesLower.has(lower) ||
        /^\d/.test(cleaned) ||
        CANDIDATE_SENSITIVE_SPAN_REGEX.test(cleaned) ||
        detectSensitiveVaultCategories(cleaned, { secretsManifest }).length > 0
      ) {
        continue;
      }

      const safeName = maybeRedact(cleaned, redact, secretsManifest);
      if (redact && safeName.includes('[REDACTED:')) {
        continue;
      }

      let matchedSubstringOfKnown = false;
      for (const known of knownPlaceNamesLower) {
        if (known.includes(lower) || lower.includes(known)) {
          matchedSubstringOfKnown = true;
          break;
        }
      }
      if (matchedSubstringOfKnown) {
        continue;
      }

      seenNames.add(lower);
      findings.push({
        name: safeName,
        tabId,
        sectionHeading: safeSectionHeading,
        hasGoogleMapsUrlInDoc: Boolean(googleMapsMatch),
        appleMapsHazardDetected,
        ...(googleMapsMatch ? { extractedGoogleMapsUrl: googleMapsMatch[0] } : {}),
        linePreview: maybeRedact(line.trim(), redact, secretsManifest),
      });
    }
  }

  return findings;
}

function computeCommentDiffs(
  baseline: SyncState,
  liveComments: readonly UpstreamCommentRecord[],
  redact: boolean,
  secretsManifest?: SecretsManifest,
): readonly SyncCommentDiff[] {
  const diffs: SyncCommentDiff[] = [];
  const baselineById = new Map(baseline.unresolvedComments.map((c) => [c.id, c]));
  const liveById = new Map(liveComments.map((c) => [c.id, c]));

  for (const [id, baseComment] of baselineById.entries()) {
    const live = liveById.get(id);
    if (!live) {
      // Disappeared from open comments -> resolved or deleted upstream
      diffs.push({
        commentId: id,
        changeType: 'resolved',
        tabId: baseComment.tabId,
        quotedText: maybeRedact(baseComment.quotedText, redact, secretsManifest),
        author: maybeRedact(baseComment.author, redact, secretsManifest),
        previousRepliesCount: baseComment.repliesCount,
        currentRepliesCount: baseComment.repliesCount,
        resolved: true,
      });
      continue;
    }

    const tabId = live.tabIdGuess ?? baseComment.tabId;
    const latestReply = live.replies[live.replies.length - 1];
    const latestReplySummary = latestReply
      ? `${maybeRedact(latestReply.author, redact, secretsManifest)}: ${maybeRedact(latestReply.content || latestReply.action || '(status update)', redact, secretsManifest)}`
      : undefined;

    if (!baseComment.resolved && live.resolved) {
      diffs.push({
        commentId: id,
        changeType: 'resolved',
        tabId,
        quotedText: maybeRedact(live.quotedText || baseComment.quotedText, redact, secretsManifest),
        author: maybeRedact(live.author || baseComment.author, redact, secretsManifest),
        previousRepliesCount: baseComment.repliesCount,
        currentRepliesCount: live.replies.length,
        resolved: true,
        ...(latestReplySummary ? { latestReplySummary } : {}),
      });
    } else if (live.replies.length !== baseComment.repliesCount) {
      diffs.push({
        commentId: id,
        changeType: 'replied',
        tabId,
        quotedText: maybeRedact(live.quotedText || baseComment.quotedText, redact, secretsManifest),
        author: maybeRedact(live.author || baseComment.author, redact, secretsManifest),
        previousRepliesCount: baseComment.repliesCount,
        currentRepliesCount: live.replies.length,
        resolved: live.resolved,
        ...(latestReplySummary ? { latestReplySummary } : {}),
      });
    }
  }

  for (const live of liveComments) {
    if (baselineById.has(live.id)) {
      continue;
    }
    // Only surface newly added unresolved comments, or comments created after baseline modifiedTime
    if (!live.resolved || live.createdTime > baseline.modifiedTime) {
      const latestReply = live.replies[live.replies.length - 1];
      const latestReplySummary = latestReply
        ? `${maybeRedact(latestReply.author, redact, secretsManifest)}: ${maybeRedact(latestReply.content, redact, secretsManifest)}`
        : undefined;
      diffs.push({
        commentId: live.id,
        changeType: live.resolved ? 'resolved' : 'added',
        tabId: live.tabIdGuess ?? 't.0',
        quotedText: maybeRedact(live.quotedText, redact, secretsManifest),
        author: maybeRedact(live.author, redact, secretsManifest),
        previousRepliesCount: 0,
        currentRepliesCount: live.replies.length,
        resolved: live.resolved,
        ...(latestReplySummary ? { latestReplySummary } : {}),
      });
    }
  }

  return diffs;
}

const ALERT_KEYWORD_REGEX =
  /\[[xX ]\]|Blossom|Din Tai Fung|Antelope Canyon|Zion Canyon Hot Springs|Park MGM|Kabuto|Avis/i;

export async function runUpstreamSyncCheck(
  options: RunUpstreamSyncCheckOptions,
): Promise<UpstreamSyncReport> {
  const {
    baseline,
    client,
    syncStatePath,
    cacheDir,
    previousTabMarkdown,
    knownPlaces = [],
    secretsManifest,
    dryRun = false,
    updateTimestamp = true,
    redact = true,
    now = new Date(),
    cadenceOptions,
  } = options;

  const nowDate = typeof now === 'string' ? new Date(now) : now;
  const checkedAt = nowDate.toISOString();
  const cadence = evaluateSyncCadence(baseline, nowDate, cadenceOptions);

  const companionIds = baseline.companionDocs.map((c) => c.docId);
  const liveMeta: UpstreamMetadataSnapshot = await client.fetchMetadataSnapshot(companionIds);

  const driftReasons: string[] = [];

  if (liveMeta.headRevisionId !== baseline.headRevisionId) {
    driftReasons.push(
      `Master Doc headRevisionId changed (${baseline.headRevisionId} -> ${liveMeta.headRevisionId})`,
    );
  }
  if (
    baseline.docsApiRevisionId &&
    liveMeta.docsApiRevisionId &&
    liveMeta.docsApiRevisionId !== baseline.docsApiRevisionId
  ) {
    driftReasons.push('Master Doc docsApiRevisionId changed');
  }
  if (liveMeta.modifiedTime !== baseline.modifiedTime) {
    driftReasons.push(
      `Master Doc modifiedTime changed (${baseline.modifiedTime} -> ${liveMeta.modifiedTime})`,
    );
  }
  if (
    baseline.headContentRevisionModifiedTime &&
    liveMeta.headContentRevisionModifiedTime &&
    liveMeta.headContentRevisionModifiedTime !== baseline.headContentRevisionModifiedTime
  ) {
    driftReasons.push(
      `Master Doc headContentRevisionModifiedTime changed (${baseline.headContentRevisionModifiedTime} -> ${liveMeta.headContentRevisionModifiedTime})`,
    );
  }

  // Tab structure check
  const baselineTabIds = baseline.tabs.map((t) => `${t.tabId}:${t.title}`).join('|');
  const liveTabIds = liveMeta.tabs.map((t) => `${t.tabId}:${t.title}`).join('|');
  if (baselineTabIds !== liveTabIds) {
    const safeBaselineTabIds = baseline.tabs
      .map((t) => `${t.tabId}:${maybeRedact(t.title, redact, secretsManifest)}`)
      .join('|');
    const safeLiveTabIds = liveMeta.tabs
      .map((t) => `${t.tabId}:${maybeRedact(t.title, redact, secretsManifest)}`)
      .join('|');
    driftReasons.push(
      `Master Doc tab list/titles changed (${safeBaselineTabIds} -> ${safeLiveTabIds})`,
    );
  }

  // Comment diff check
  const commentDiffs = computeCommentDiffs(baseline, liveMeta.comments, redact, secretsManifest);
  if (commentDiffs.length > 0) {
    driftReasons.push(
      `Upstream comments changed (${commentDiffs.map((c) => `${c.commentId}:${c.changeType}`).join(', ')})`,
    );
  }

  // Companion doc check
  const companionDocDiffs: CompanionDocDiff[] = [];
  for (const baseComp of baseline.companionDocs) {
    const liveComp = liveMeta.companionDocs.find((c) => c.docId === baseComp.docId);
    if (!liveComp) {
      continue;
    }
    if (
      liveComp.headRevisionId !== baseComp.headRevisionId ||
      liveComp.modifiedTime !== baseComp.modifiedTime ||
      liveComp.shared !== baseComp.shared
    ) {
      companionDocDiffs.push({
        docId: baseComp.docId,
        title: maybeRedact(liveComp.title || baseComp.title, redact, secretsManifest),
        previousHeadRevisionId: baseComp.headRevisionId,
        currentHeadRevisionId: liveComp.headRevisionId,
        previousModifiedTime: baseComp.modifiedTime,
        currentModifiedTime: liveComp.modifiedTime,
        previousShared: baseComp.shared,
        currentShared: liveComp.shared,
      });
      driftReasons.push(
        `Companion Doc ${baseComp.docId} changed (rev ${baseComp.headRevisionId} -> ${liveComp.headRevisionId}, shared ${String(baseComp.shared)} -> ${String(liveComp.shared)})`,
      );
    }
  }

  const missingRealSha256 =
    !SHA256_HEX_REGEX.test(baseline.contentSha256) ||
    baseline.tabs.some((t) => !t.contentSha256 || !SHA256_HEX_REGEX.test(t.contentSha256));

  const missingBaselineCache = Boolean(
    cacheDir &&
      !dryRun &&
      liveMeta.tabs.some(
        (t) =>
          !existsSync(getSnapshotMarkdownPath(cacheDir, baseline.headRevisionId, t.tabId)) ||
          !existsSync(getSnapshotDigestPath(cacheDir, baseline.headRevisionId, t.tabId)),
      ),
  );

  const fetchedTabMarkdownById = new Map<string, string>();
  const liveTabHashes = new Map<string, string>();

  if (driftReasons.length > 0 || (missingRealSha256 && !dryRun) || missingBaselineCache) {
    for (const tab of liveMeta.tabs) {
      const md = await client.fetchTabMarkdown(liveMeta.docId, tab.tabId);
      fetchedTabMarkdownById.set(tab.tabId, md);
      liveTabHashes.set(tab.tabId, sha256Hex(md));
    }
    for (const baseTab of baseline.tabs) {
      if (baseTab.contentSha256 && SHA256_HEX_REGEX.test(baseTab.contentSha256)) {
        const liveHash = liveTabHashes.get(baseTab.tabId);
        if (liveHash && liveHash !== baseTab.contentSha256) {
          driftReasons.push(`Tab ${baseTab.tabId} contentSha256 changed`);
        }
      }
    }
  }

  if (driftReasons.length === 0) {
    const seededSnapshots: string[] = [];
    if (cacheDir && !dryRun && missingBaselineCache) {
      for (const tab of liveMeta.tabs) {
        const rawMd = fetchedTabMarkdownById.get(tab.tabId) ?? '';
        seededSnapshots.push(
          writeTabSnapshotToCache(
            cacheDir,
            baseline.headRevisionId,
            tab.tabId,
            rawMd,
            redact,
            secretsManifest,
          ),
        );
      }
    }

    let updatedSyncStateTimestamp = false;
    if (!dryRun && updateTimestamp && syncStatePath) {
      const updatedTabs =
        liveTabHashes.size > 0
          ? baseline.tabs.map((tab) => ({
              ...tab,
              contentSha256: liveTabHashes.get(tab.tabId) ?? tab.contentSha256,
            }))
          : baseline.tabs;

      const effectiveTabHashes = new Map<string, string>();
      for (const tab of updatedTabs) {
        if (tab.contentSha256 && SHA256_HEX_REGEX.test(tab.contentSha256)) {
          effectiveTabHashes.set(tab.tabId, tab.contentSha256);
        }
      }
      const recomputedCombinedSha256 =
        updatedTabs.length > 0 && effectiveTabHashes.size === updatedTabs.length
          ? computeCombinedContentSha256(updatedTabs, effectiveTabHashes)
          : baseline.contentSha256;

      const updatedContentSha256 =
        recomputedCombinedSha256 !== baseline.contentSha256
          ? recomputedCombinedSha256
          : baseline.contentSha256;

      const updatedState: SyncState = {
        ...baseline,
        tabs: updatedTabs,
        lastCheckedAt: checkedAt,
        contentSha256: updatedContentSha256,
      };
      mkdirSync(dirname(syncStatePath), { recursive: true });
      writeFileSync(syncStatePath, `${JSON.stringify(updatedState, null, 2)}\n`, 'utf8');
      updatedSyncStateTimestamp = true;
    }

    return {
      status: 'UNCHANGED',
      hasChanges: false,
      checkedAt,
      redacted: redact,
      dryRun,
      updatedSyncStateTimestamp,
      baselineHeadRevisionId: baseline.headRevisionId,
      liveHeadRevisionId: liveMeta.headRevisionId,
      baselineModifiedTime: baseline.modifiedTime,
      liveModifiedTime: liveMeta.modifiedTime,
      driftReasons: [],
      cadence,
      tabDiffs: [],
      commentDiffs: [],
      companionDocDiffs: [],
      candidateNewVenues: [],
      vaultCandidates: [],
      actionAlertCandidates: [],
      snapshotFilesWritten: seededSnapshots,
    };
  }

  // Upstream CHANGED -> compute snapshots, section/line diffs, candidate venues, vault & alert impacts
  const knownPlaceNamesLower = new Set<string>();
  for (const place of knownPlaces) {
    knownPlaceNamesLower.add(place.name.en.toLowerCase());
    knownPlaceNamesLower.add(place.name['zh-TW'].toLowerCase());
  }

  const snapshotFilesWritten: string[] = [];
  const tabDiffs: SyncTabDiff[] = [];
  const candidateNewVenues: CandidateVenueFinding[] = [];
  const vaultCandidates: VaultCandidateFinding[] = [];
  const actionAlertCandidates: ActionAlertCandidateFinding[] = [];

  for (const commentDiff of commentDiffs) {
    actionAlertCandidates.push({
      reason: `Comment ${commentDiff.commentId} ${commentDiff.changeType}`,
      tabId: commentDiff.tabId,
      detail: `Anchor "${commentDiff.quotedText}" by ${commentDiff.author} (replies: ${commentDiff.previousRepliesCount} -> ${commentDiff.currentRepliesCount}, resolved: ${String(commentDiff.resolved)})${commentDiff.latestReplySummary ? ` — ${commentDiff.latestReplySummary}` : ''}`,
    });
  }

  const inspectRawAddedLines = (
    rawLines: readonly string[],
    tabId: string,
    rawSectionHeading: string,
  ): void => {
    candidateNewVenues.push(
      ...extractCandidateVenuesFromAddedLines(
        rawLines,
        tabId,
        rawSectionHeading,
        knownPlaceNamesLower,
        { redact, secretsManifest },
      ),
    );
    for (const rawLine of rawLines) {
      const secretCats = detectSensitiveVaultCategories(rawLine, { secretsManifest });
      if (secretCats.length > 0) {
        vaultCandidates.push({
          tabId,
          sectionHeading: maybeRedact(rawSectionHeading, redact, secretsManifest),
          categories: secretCats,
          redactedPreview: redactSensitiveSyncText(rawLine, { secretsManifest }),
        });
      }
      if (ALERT_KEYWORD_REGEX.test(rawLine)) {
        actionAlertCandidates.push({
          reason: 'Schedule / ActionAlert keyword modified in upstream tab',
          tabId,
          detail: maybeRedact(rawLine, redact, secretsManifest),
        });
      }
    }
  };

  for (const liveTab of liveMeta.tabs) {
    const liveMd =
      fetchedTabMarkdownById.get(liveTab.tabId) ??
      (await client.fetchTabMarkdown(liveMeta.docId, liveTab.tabId));
    const tabHash = liveTabHashes.get(liveTab.tabId) ?? sha256Hex(liveMd);

    const priorInMemoryMd = previousTabMarkdown?.[liveTab.tabId];
    const cachedPriorDigest =
      priorInMemoryMd === undefined && cacheDir
        ? readCachedTabDigest(
            getSnapshotDigestPath(cacheDir, baseline.headRevisionId, liveTab.tabId),
          )
        : undefined;
    const cachedPriorMdPath =
      priorInMemoryMd === undefined && cachedPriorDigest === undefined && cacheDir
        ? getSnapshotMarkdownPath(cacheDir, baseline.headRevisionId, liveTab.tabId)
        : undefined;
    const cachedPriorRedactedMd =
      cachedPriorMdPath && existsSync(cachedPriorMdPath)
        ? readFileSync(cachedPriorMdPath, 'utf8')
        : undefined;

    let snapshotPath: string | undefined;
    if (cacheDir && !dryRun) {
      snapshotPath = writeTabSnapshotToCache(
        cacheDir,
        liveMeta.headRevisionId,
        liveTab.tabId,
        liveMd,
        redact,
        secretsManifest,
      );
      snapshotFilesWritten.push(snapshotPath);
    }

    const baseTabExists = baseline.tabs.some((t) => t.tabId === liveTab.tabId);
    const liveSections = parseMarkdownIntoSections(liveMd);
    const modifiedSections: SyncSectionDiff[] = [];

    if (priorInMemoryMd !== undefined) {
      // Exact raw-to-raw comparison in memory before redacting emitted report
      const priorSections = parseMarkdownIntoSections(priorInMemoryMd);
      const priorByHeading = new Map(priorSections.map((s) => [s.heading, s]));
      const liveByHeading = new Map(liveSections.map((s) => [s.heading, s]));

      for (const liveSec of liveSections) {
        const priorSec = priorByHeading.get(liveSec.heading);
        if (!priorSec) {
          const addedLines = normalizeNonEmptyLines(liveSec.lines);
          modifiedSections.push({
            heading: maybeRedact(liveSec.heading, redact, secretsManifest),
            changeType: 'added',
            addedLineCount: addedLines.length,
            removedLineCount: 0,
            previewLines: addedLines
              .slice(0, 8)
              .map((l) => `+ ${maybeRedact(l, redact, secretsManifest)}`),
          });
          inspectRawAddedLines(addedLines, liveTab.tabId, liveSec.heading);
          continue;
        }

        const { added, removed } = computeLineDiff(priorSec.lines, liveSec.lines);
        if (added.length > 0 || removed.length > 0) {
          modifiedSections.push({
            heading: maybeRedact(liveSec.heading, redact, secretsManifest),
            changeType: 'modified',
            addedLineCount: added.length,
            removedLineCount: removed.length,
            previewLines: [
              ...removed.slice(0, 5).map((l) => `- ${maybeRedact(l, redact, secretsManifest)}`),
              ...added.slice(0, 5).map((l) => `+ ${maybeRedact(l, redact, secretsManifest)}`),
            ],
          });
          inspectRawAddedLines(added, liveTab.tabId, liveSec.heading);
        }
      }

      for (const priorSec of priorSections) {
        if (!liveByHeading.has(priorSec.heading)) {
          const removedLines = normalizeNonEmptyLines(priorSec.lines);
          modifiedSections.push({
            heading: maybeRedact(priorSec.heading, redact, secretsManifest),
            changeType: 'removed',
            addedLineCount: 0,
            removedLineCount: removedLines.length,
            previewLines: removedLines
              .slice(0, 5)
              .map((l) => `- ${maybeRedact(l, redact, secretsManifest)}`),
          });
        }
      }
    } else if (cachedPriorDigest !== undefined) {
      // Exact raw-SHA256 comparison against .sync-cache digest sidecar (zero false-positive secret diffs)
      const priorByHeadingHash = new Map(
        cachedPriorDigest.sections.map((s) => [s.headingSha256, s]),
      );
      const liveHeadingHashes = new Set<string>();

      for (const liveSec of liveSections) {
        const headingHash = `sha256:${sha256Hex(liveSec.heading)}`;
        liveHeadingHashes.add(headingHash);
        const priorSec = priorByHeadingHash.get(headingHash);

        if (!priorSec) {
          const addedLines = normalizeNonEmptyLines(liveSec.lines);
          modifiedSections.push({
            heading: maybeRedact(liveSec.heading, redact, secretsManifest),
            changeType: 'added',
            addedLineCount: addedLines.length,
            removedLineCount: 0,
            previewLines: addedLines
              .slice(0, 8)
              .map((l) => `+ ${maybeRedact(l, redact, secretsManifest)}`),
          });
          inspectRawAddedLines(addedLines, liveTab.tabId, liveSec.heading);
          continue;
        }

        const { addedRawLines, removedRedactedLines } = computeDigestLineDiff(
          priorSec.lines,
          liveSec.lines,
        );
        if (addedRawLines.length > 0 || removedRedactedLines.length > 0) {
          modifiedSections.push({
            heading: maybeRedact(liveSec.heading, redact, secretsManifest),
            changeType: 'modified',
            addedLineCount: addedRawLines.length,
            removedLineCount: removedRedactedLines.length,
            previewLines: [
              ...removedRedactedLines.slice(0, 5).map((l) => `- ${l}`),
              ...addedRawLines
                .slice(0, 5)
                .map((l) => `+ ${maybeRedact(l, redact, secretsManifest)}`),
            ],
          });
          inspectRawAddedLines(addedRawLines, liveTab.tabId, liveSec.heading);
        }
      }

      for (const priorSec of cachedPriorDigest.sections) {
        if (!liveHeadingHashes.has(priorSec.headingSha256)) {
          modifiedSections.push({
            heading: priorSec.redactedHeading,
            changeType: 'removed',
            addedLineCount: 0,
            removedLineCount: priorSec.lines.length,
            previewLines: priorSec.lines.slice(0, 5).map((d) => `- ${d.redactedLine}`),
          });
        }
      }
    } else if (cachedPriorRedactedMd !== undefined) {
      // Consistently redacted fallback comparison when only .md exists in .sync-cache,
      // while mapping added redacted lines back to raw live lines for secret/venue detection
      const priorSections = parseMarkdownIntoSections(
        maybeRedact(cachedPriorRedactedMd, redact, secretsManifest),
      );
      const priorByHeading = new Map(priorSections.map((s) => [s.heading, s]));
      const liveRedactedHeadings = new Set<string>();

      for (const liveSec of liveSections) {
        const redactedHeading = maybeRedact(liveSec.heading, redact, secretsManifest);
        liveRedactedHeadings.add(redactedHeading);
        const rawNonEmpty = normalizeNonEmptyLines(liveSec.lines);
        const redactedLiveLines = rawNonEmpty.map((l) => maybeRedact(l, redact, secretsManifest));
        const priorSec = priorByHeading.get(redactedHeading);

        if (!priorSec) {
          modifiedSections.push({
            heading: redactedHeading,
            changeType: 'added',
            addedLineCount: rawNonEmpty.length,
            removedLineCount: 0,
            previewLines: redactedLiveLines.slice(0, 8).map((l) => `+ ${l}`),
          });
          inspectRawAddedLines(rawNonEmpty, liveTab.tabId, liveSec.heading);
          continue;
        }

        const { added, removed } = computeLineDiff(priorSec.lines, redactedLiveLines);
        if (added.length > 0 || removed.length > 0) {
          modifiedSections.push({
            heading: redactedHeading,
            changeType: 'modified',
            addedLineCount: added.length,
            removedLineCount: removed.length,
            previewLines: [
              ...removed.slice(0, 5).map((l) => `- ${l}`),
              ...added.slice(0, 5).map((l) => `+ ${l}`),
            ],
          });

          const addedSet = new Set(added);
          const matchingRawAdded = rawNonEmpty.filter((rawLine) =>
            addedSet.has(maybeRedact(rawLine, redact, secretsManifest)),
          );
          inspectRawAddedLines(matchingRawAdded, liveTab.tabId, liveSec.heading);
        }
      }

      for (const priorSec of priorSections) {
        if (!liveRedactedHeadings.has(priorSec.heading)) {
          const removedLines = normalizeNonEmptyLines(priorSec.lines);
          modifiedSections.push({
            heading: priorSec.heading,
            changeType: 'removed',
            addedLineCount: 0,
            removedLineCount: removedLines.length,
            previewLines: removedLines.slice(0, 5).map((l) => `- ${l}`),
          });
        }
      }
    } else {
      // No cached prior markdown available yet -> scan raw live sections before redacting
      for (const liveSec of liveSections) {
        const nonEmptyLines = normalizeNonEmptyLines(liveSec.lines);
        inspectRawAddedLines(nonEmptyLines, liveTab.tabId, liveSec.heading);
        modifiedSections.push({
          heading: maybeRedact(liveSec.heading, redact, secretsManifest),
          changeType: baseTabExists ? 'modified' : 'added',
          addedLineCount: nonEmptyLines.length,
          removedLineCount: 0,
          previewLines: nonEmptyLines
            .slice(0, 3)
            .map((l) => `~ ${maybeRedact(l, redact, secretsManifest)}`),
        });
      }
    }

    const changeType: SyncTabDiff['changeType'] = !baseTabExists
      ? 'added'
      : modifiedSections.length > 0
        ? 'modified'
        : 'unchanged';

    tabDiffs.push({
      tabId: liveTab.tabId,
      title: maybeRedact(liveTab.title, redact, secretsManifest),
      changeType,
      contentSha256: tabHash,
      ...(snapshotPath ? { snapshotPath } : {}),
      modifiedSections,
    });
  }

  return {
    status: 'CHANGED',
    hasChanges: true,
    checkedAt,
    redacted: redact,
    dryRun,
    updatedSyncStateTimestamp: false,
    baselineHeadRevisionId: baseline.headRevisionId,
    liveHeadRevisionId: liveMeta.headRevisionId,
    baselineModifiedTime: baseline.modifiedTime,
    liveModifiedTime: liveMeta.modifiedTime,
    driftReasons,
    cadence,
    tabDiffs,
    commentDiffs,
    companionDocDiffs,
    candidateNewVenues,
    vaultCandidates,
    actionAlertCandidates,
    snapshotFilesWritten,
  };
}
