import {
  COMPANION_SMOKE_FREE_DOC_ID,
  MASTER_DOC_ID,
  MASTER_DOC_ID_SHA256,
  type WorkspaceCommandExecutor,
  defaultWorkspaceCommandExecutor,
  executeReadOnlyWorkspaceCommand,
  resolveSyncDocId,
  toSyncDocDigest,
} from './read-only-guard.ts';

export interface UpstreamReplyRecord {
  readonly id: string;
  readonly author: string;
  readonly content: string;
  readonly createdTime: string;
  readonly action?: string;
}

export interface UpstreamCommentRecord {
  readonly id: string;
  readonly anchorId: string;
  readonly tabIdGuess?: string;
  readonly quotedText: string;
  readonly author: string;
  readonly content: string;
  readonly createdTime: string;
  readonly modifiedTime: string;
  readonly resolved: boolean;
  readonly replies: readonly UpstreamReplyRecord[];
}

export interface UpstreamTabMeta {
  readonly tabId: string;
  readonly index: number;
  readonly title: string;
}

export interface UpstreamCompanionDocSnapshot {
  readonly docId: string;
  readonly title: string;
  readonly headRevisionId: string;
  readonly modifiedTime: string;
  readonly shared: boolean;
}

export interface UpstreamMetadataSnapshot {
  readonly docId: string;
  readonly title: string;
  readonly headRevisionId: string;
  readonly docsApiRevisionId: string;
  readonly modifiedTime: string;
  readonly headContentRevisionModifiedTime: string;
  readonly tabs: readonly UpstreamTabMeta[];
  readonly comments: readonly UpstreamCommentRecord[];
  readonly companionDocs: readonly UpstreamCompanionDocSnapshot[];
}

export interface WorkspaceSyncClient {
  fetchMetadataSnapshot(companionDocIds?: readonly string[]): Promise<UpstreamMetadataSnapshot>;
  fetchTabMarkdown(docId: string, tabId: string): Promise<string>;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function readString(obj: Record<string, unknown>, key: string, fallback = ''): string {
  const val = obj[key];
  return typeof val === 'string' ? val : fallback;
}

function readBoolean(obj: Record<string, unknown>, key: string, fallback = false): boolean {
  const val = obj[key];
  return typeof val === 'boolean' ? val : fallback;
}

function readNumber(obj: Record<string, unknown>, key: string, fallback = 0): number {
  const val = obj[key];
  return typeof val === 'number' && Number.isFinite(val) ? val : fallback;
}

function parseJsonUnknown(raw: string, context: string): unknown {
  try {
    return JSON.parse(raw);
  } catch (err) {
    const detail = err instanceof Error ? err.message : String(err);
    throw new Error(`Failed to parse JSON from ${context}: ${detail}`);
  }
}

function parseLatestRevision(
  rawJson: string,
  context: string,
): { readonly headRevisionId: string; readonly modifiedTime: string } {
  const parsed = parseJsonUnknown(rawJson, context);
  if (!Array.isArray(parsed) || parsed.length === 0) {
    throw new Error(`Expected non-empty revision list from ${context}.`);
  }

  let latestRecord: Record<string, unknown> | undefined;
  for (const item of parsed) {
    if (isRecord(item)) {
      latestRecord = item;
    }
  }
  if (!latestRecord) {
    throw new Error(`No valid revision entry found in ${context}.`);
  }

  const headRevisionId = readString(latestRecord, 'id');
  const modifiedTime = readString(latestRecord, 'modifiedTime');
  if (!headRevisionId) {
    throw new Error(`Missing revision id in ${context}.`);
  }
  return { headRevisionId, modifiedTime };
}

function extractPlainTextFromAstNode(node: unknown, chunks: string[]): void {
  if (!isRecord(node)) {
    return;
  }
  if (isRecord(node['textRun'])) {
    const text = readString(node['textRun'], 'content');
    if (text) {
      chunks.push(text);
    }
  }
  if (isRecord(node['paragraph']) && Array.isArray(node['paragraph']['elements'])) {
    for (const el of node['paragraph']['elements']) {
      extractPlainTextFromAstNode(el, chunks);
    }
  }
  if (isRecord(node['table']) && Array.isArray(node['table']['tableRows'])) {
    for (const row of node['table']['tableRows']) {
      if (isRecord(row) && Array.isArray(row['tableCells'])) {
        for (const cell of row['tableCells']) {
          if (isRecord(cell) && Array.isArray(cell['content'])) {
            for (const child of cell['content']) {
              extractPlainTextFromAstNode(child, chunks);
            }
          }
        }
      }
    }
  }
}

function extractTabPlainTextsFromReadJson(docRoot: Record<string, unknown>): Map<string, string> {
  const result = new Map<string, string>();
  const tabs = docRoot['tabs'];
  if (!Array.isArray(tabs)) {
    return result;
  }
  for (const tabEntry of tabs) {
    if (!isRecord(tabEntry) || !isRecord(tabEntry['tabProperties'])) {
      continue;
    }
    const tabId = readString(tabEntry['tabProperties'], 'tabId');
    if (!tabId) {
      continue;
    }
    const chunks: string[] = [];
    if (
      isRecord(tabEntry['documentTab']) &&
      isRecord(tabEntry['documentTab']['body']) &&
      Array.isArray(tabEntry['documentTab']['body']['content'])
    ) {
      for (const node of tabEntry['documentTab']['body']['content']) {
        extractPlainTextFromAstNode(node, chunks);
      }
    }
    if (chunks.length > 0) {
      result.set(tabId, chunks.join(''));
    }
  }
  return result;
}

function parseComments(
  rawJson: string,
  tabTextsById: ReadonlyMap<string, string>,
): readonly UpstreamCommentRecord[] {
  const parsed = parseJsonUnknown(rawJson, 'gdrive readonly list-comments');
  if (parsed === null) {
    return [];
  }
  if (!Array.isArray(parsed)) {
    throw new Error('Expected JSON array from gdrive readonly list-comments.');
  }

  const comments: UpstreamCommentRecord[] = [];
  for (const item of parsed) {
    if (!isRecord(item) || readBoolean(item, 'deleted', false)) {
      continue;
    }

    const id = readString(item, 'id');
    if (!id) {
      continue;
    }
    const anchorId = readString(item, 'anchor');
    const authorObj = isRecord(item['author']) ? item['author'] : undefined;
    const author = authorObj ? readString(authorObj, 'displayName') : readString(item, 'author');
    const quotedObj = isRecord(item['quotedFileContent']) ? item['quotedFileContent'] : undefined;
    const quotedText = quotedObj
      ? readString(quotedObj, 'value')
      : readString(item, 'quote');
    const content = readString(item, 'content');
    const createdTime = readString(item, 'createdTime');
    const modifiedTime = readString(item, 'modifiedTime', createdTime);
    const resolved = readBoolean(item, 'resolved', false);

    const replies: UpstreamReplyRecord[] = [];
    if (Array.isArray(item['replies'])) {
      for (const rawReply of item['replies']) {
        if (!isRecord(rawReply) || readBoolean(rawReply, 'deleted', false)) {
          continue;
        }
        const replyAuthorObj = isRecord(rawReply['author']) ? rawReply['author'] : undefined;
        const replyAuthor = replyAuthorObj
          ? readString(replyAuthorObj, 'displayName')
          : readString(rawReply, 'author');
        const action = readString(rawReply, 'action');
        replies.push({
          id: readString(rawReply, 'id'),
          author: replyAuthor,
          content: readString(rawReply, 'content'),
          createdTime: readString(rawReply, 'createdTime'),
          ...(action ? { action } : {}),
        });
      }
    }

    let tabIdGuess: string | undefined;
    if (quotedText.length > 0) {
      for (const [tabId, tabText] of tabTextsById.entries()) {
        if (tabText.includes(quotedText)) {
          tabIdGuess = tabId;
          break;
        }
      }
    }

    comments.push({
      id,
      anchorId,
      ...(tabIdGuess ? { tabIdGuess } : {}),
      quotedText,
      author,
      content,
      createdTime,
      modifiedTime,
      resolved,
      replies,
    });
  }

  return comments;
}

export function createCliWorkspaceSyncClient(
  executor: WorkspaceCommandExecutor = defaultWorkspaceCommandExecutor,
): WorkspaceSyncClient {
  return {
    async fetchMetadataSnapshot(
      companionDocIds: readonly string[] = [COMPANION_SMOKE_FREE_DOC_ID],
    ): Promise<UpstreamMetadataSnapshot> {
      const [
        masterInfoRaw,
        masterRevisionsRaw,
        masterCommentsRaw,
        masterTabsRaw,
        masterReadJsonRaw,
      ] = await Promise.all([
        executeReadOnlyWorkspaceCommand('gdrive', ['readonly', 'info', MASTER_DOC_ID, '--json'], executor),
        executeReadOnlyWorkspaceCommand('gdrive', ['readonly', 'revisions', MASTER_DOC_ID, '--json'], executor),
        executeReadOnlyWorkspaceCommand('gdrive', ['readonly', 'list-comments', MASTER_DOC_ID, '--json'], executor),
        executeReadOnlyWorkspaceCommand('gdocs', ['readonly', 'list-tabs', MASTER_DOC_ID, '--json'], executor),
        executeReadOnlyWorkspaceCommand('gdocs', ['readonly', 'read', MASTER_DOC_ID, '--json'], executor),
      ]);

      const masterInfo = parseJsonUnknown(masterInfoRaw, 'gdrive readonly info (master)');
      if (!isRecord(masterInfo)) {
        throw new Error('Expected JSON object from gdrive readonly info (master).');
      }

      const masterRev = parseLatestRevision(masterRevisionsRaw, 'gdrive readonly revisions (master)');
      const masterRead = parseJsonUnknown(masterReadJsonRaw, 'gdocs readonly read --json (master)');
      if (!isRecord(masterRead)) {
        throw new Error('Expected JSON object from gdocs readonly read --json (master).');
      }

      const tabTextsById = extractTabPlainTextsFromReadJson(masterRead);
      const parsedTabsRaw = parseJsonUnknown(masterTabsRaw, 'gdocs readonly list-tabs');
      if (!Array.isArray(parsedTabsRaw)) {
        throw new Error('Expected JSON array from gdocs readonly list-tabs.');
      }

      const tabs: UpstreamTabMeta[] = [];
      for (let idx = 0; idx < parsedTabsRaw.length; idx += 1) {
        const entry = parsedTabsRaw[idx];
        if (!isRecord(entry)) {
          continue;
        }
        const tabId = readString(entry, 'tabId');
        if (!tabId) {
          continue;
        }
        tabs.push({
          tabId,
          index: readNumber(entry, 'index', idx),
          title: readString(entry, 'title'),
        });
      }

      const comments = parseComments(masterCommentsRaw, tabTextsById);

      const companionDocs: UpstreamCompanionDocSnapshot[] = [];
      for (const companionIdOrDigest of companionDocIds) {
        const resolvedCompanionId = resolveSyncDocId(companionIdOrDigest);
        const companionDigest = toSyncDocDigest(companionIdOrDigest);
        const [compInfoRaw, compRevisionsRaw] = await Promise.all([
          executeReadOnlyWorkspaceCommand('gdrive', ['readonly', 'info', resolvedCompanionId, '--json'], executor),
          executeReadOnlyWorkspaceCommand('gdrive', ['readonly', 'revisions', resolvedCompanionId, '--json'], executor),
        ]);
        const compInfo = parseJsonUnknown(compInfoRaw, `gdrive readonly info (${companionDigest})`);
        if (!isRecord(compInfo)) {
          throw new Error(`Expected JSON object from gdrive readonly info (${companionDigest}).`);
        }
        const compRev = parseLatestRevision(compRevisionsRaw, `gdrive readonly revisions (${companionDigest})`);
        companionDocs.push({
          docId: companionDigest,
          title: readString(compInfo, 'name'),
          headRevisionId: compRev.headRevisionId,
          modifiedTime: readString(compInfo, 'modifiedTime', compRev.modifiedTime),
          shared: readBoolean(compInfo, 'shared', false),
        });
      }

      return {
        docId: MASTER_DOC_ID_SHA256,
        title: readString(masterInfo, 'name', readString(masterRead, 'title')),
        headRevisionId: masterRev.headRevisionId,
        docsApiRevisionId: readString(masterRead, 'revisionId'),
        modifiedTime: readString(masterInfo, 'modifiedTime'),
        headContentRevisionModifiedTime: masterRev.modifiedTime,
        tabs,
        comments,
        companionDocs,
      };
    },

    async fetchTabMarkdown(docId: string, tabId: string): Promise<string> {
      const resolvedDocId = resolveSyncDocId(docId);
      return executeReadOnlyWorkspaceCommand(
        'gdocs',
        ['readonly', 'read', resolvedDocId, '--tab', tabId, '--comments=false'],
        executor,
      );
    },
  };
}
