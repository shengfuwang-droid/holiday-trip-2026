import type { SyncCadenceReport } from './cadence.ts';
import type { UpstreamSyncReport } from './diff-engine.ts';

export interface VerificationGateSummary {
  readonly executed: boolean;
  readonly validatePassed: boolean;
  readonly buildPassed: boolean;
}

export function formatCadenceBrief(cadence: SyncCadenceReport): string {
  return [
    `[sync:cadence] ${cadence.status}`,
    `  • Should sync now: ${String(cadence.shouldSyncNow)}`,
    `  • Last checked: ${cadence.lastCheckedAt} (${cadence.ageHours}h ago; threshold ${cadence.maxAgeHours}h)`,
    `  • Evaluated at: ${cadence.evaluatedAt} (crossed Pacific calendar day: ${String(cadence.crossedPacificCalendarDay)})`,
    `  • Active window until: ${cadence.syncActiveUntil}`,
    `  • Note: ${cadence.summary}`,
  ].join('\n');
}

export function formatChiefOfStaffSyncBrief(
  report: UpstreamSyncReport,
  gates?: VerificationGateSummary,
): string {
  const lines: string[] = [
    `# Daily Google Doc Sync Brief — ${report.status}`,
    '',
    '- **Master Itinerary Doc:** Holiday Itinerary: Las Vegas & Zion National Park (`MASTER_DOC_ID` in `.env`)',
    `- **Checked At:** ${report.checkedAt}${report.dryRun ? ' (`--dry-run`)' : ''}`,
    `- **Revision:** baseline \`${report.baselineHeadRevisionId}\` → live \`${report.liveHeadRevisionId}\``,
    `- **Modified Time:** baseline \`${report.baselineModifiedTime}\` → live \`${report.liveModifiedTime}\``,
    `- **Cadence Status:** \`${report.cadence.status}\` (${report.cadence.ageHours}h since prior check; window until \`${report.cadence.syncActiveUntil}\`)`,
    `- **Secret Redaction:** \`${report.redacted ? 'ACTIVE (default)' : 'DISABLED (--no-redact)'}\``,
  ];

  if (!report.hasChanges) {
    lines.push(
      '',
      '## Summary',
      `- Upstream Master Google Doc and companion smoke-free route guide match \`data/sync-state.json\` at revision \`${report.liveHeadRevisionId}\` with identical open comments.`,
      `- \`data/sync-state.json\` timestamp updated: \`${String(report.updatedSyncStateTimestamp)}\`.`,
      '- Standing dual-target parity checks: run `npm run verify:drive` and `npm run verify:pages` (or commit `data/sync-state.json` + any dataset/vault updates first, then run `npm run ship`).',
    );
    return lines.join('\n');
  }

  lines.push('', '## Drift Summary');
  for (const reason of report.driftReasons) {
    lines.push(`- ${reason}`);
  }

  if (report.tabDiffs.length > 0) {
    lines.push('', '## Modified Sections by Tab');
    for (const tab of report.tabDiffs) {
      lines.push(
        `### \`${tab.tabId}\` — ${tab.title} (\`${tab.changeType}\`, sha256 \`${tab.contentSha256.slice(0, 12)}\`)`,
      );
      if (tab.snapshotPath) {
        lines.push(`- Snapshot saved: \`${tab.snapshotPath}\``);
      }
      if (tab.modifiedSections.length === 0) {
        lines.push('- No section-level text diffs detected.');
      } else {
        for (const sec of tab.modifiedSections) {
          lines.push(
            `- **${sec.heading}** (\`${sec.changeType}\`, +${sec.addedLineCount} / -${sec.removedLineCount} lines)`,
          );
          for (const preview of sec.previewLines) {
            lines.push(`  \`${preview}\``);
          }
        }
      }
    }
  }

  if (report.commentDiffs.length > 0) {
    lines.push('', '## Collaborative Comment Diffs');
    for (const c of report.commentDiffs) {
      lines.push(
        `- \`${c.commentId}\` (\`${c.changeType}\` in \`${c.tabId}\`, resolved=\`${String(c.resolved)}\`, replies \`${c.previousRepliesCount} → ${c.currentRepliesCount}\`) on "${c.quotedText}"${c.latestReplySummary ? ` — ${c.latestReplySummary}` : ''}`,
      );
    }
  }

  if (report.companionDocDiffs.length > 0) {
    lines.push('', '## Companion Document Diffs');
    for (const comp of report.companionDocDiffs) {
      lines.push(
        `- **${comp.title}** (\`rev ${comp.previousHeadRevisionId} → ${comp.currentHeadRevisionId}\`, \`shared: ${String(comp.previousShared)} → ${String(comp.currentShared)}\`)`,
      );
    }
  }

  lines.push('', '## Candidate New Venues Needing Verified Google Maps Links');
  if (report.candidateNewVenues.length === 0) {
    lines.push('- None detected outside existing 115 verified `Place` records.');
  } else {
    for (const venue of report.candidateNewVenues) {
      const mapsStatus = venue.hasGoogleMapsUrlInDoc
        ? `has upstream Google Maps URL (${venue.extractedGoogleMapsUrl})`
        : 'NEEDS verified HTTPS Google Maps URL + bilingual en/zh-TW Place entry';
      const hazard = venue.appleMapsHazardDetected
        ? ' [WARNING: APPLE MAPS LINK DETECTED — REPLACE WITH GOOGLE MAPS]'
        : '';
      lines.push(`- **${venue.name}** (\`${venue.tabId}\` · ${venue.sectionHeading}): ${mapsStatus}${hazard}`);
    }
  }

  lines.push('', '## Candidate `BookingVault` Updates (Redacted)');
  if (report.vaultCandidates.length === 0) {
    lines.push('- None detected.');
  } else {
    for (const v of report.vaultCandidates) {
      lines.push(
        `- \`${v.tabId}\` · **${v.sectionHeading}** [${v.categories.join(', ')}]: \`${v.redactedPreview}\``,
      );
    }
  }

  lines.push('', '## Candidate `ActionAlert` & Schedule Impacts');
  if (report.actionAlertCandidates.length === 0) {
    lines.push('- None detected.');
  } else {
    for (const a of report.actionAlertCandidates) {
      lines.push(`- \`${a.tabId}\` · ${a.reason}: ${a.detail}`);
    }
  }

  if (gates?.executed) {
    lines.push(
      '',
      '## Verification Gates (`npm run validate` + `npm run build`)',
      `- \`npm run validate\`: ${gates.validatePassed ? 'PASSED' : 'FAILED'}`,
      `- \`npm run build\`: ${gates.buildPassed ? 'PASSED' : 'FAILED'}`,
    );
  }

  lines.push(
    '',
    '## Required Delivery Gate (`npm run ship`)',
    '- After ingesting and committing upstream changes across `src/data/`, `BookingVault`, `data/sync-state.json`, and `wiki/sync-log.md`, finish with `npm run ship` (`npm run check` → `npm run publish:drive` → `git push origin main` → `npm run verify:pages`) and update the `Holiday_Trip_Companion.html` chat preview artifact.',
  );

  return lines.join('\n');
}
