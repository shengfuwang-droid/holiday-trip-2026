export interface SyncTabSnapshotMeta {
  readonly tabId: 't.0' | 't.il0qhttz33gs';
  readonly index: number;
  readonly title: string;
  readonly headingTitle: string;
  readonly contentSha256: string | null;
}

export interface SyncCommentSnapshot {
  readonly id: string;
  readonly anchorId: string;
  readonly tabId: 't.0' | 't.il0qhttz33gs';
  readonly quotedText: string;
  readonly author: string;
  readonly createdTime: string;
  readonly resolved: boolean;
  readonly repliesCount: number;
}

export interface SyncCompanionDocMeta {
  readonly docId: string;
  readonly title: string;
  readonly headRevisionId: string;
  readonly modifiedTime: string;
  readonly shared: boolean;
}

export interface SyncState {
  readonly schemaVersion: 1;
  readonly docId: string;
  readonly title: string;
  readonly headRevisionId: string;
  readonly docsApiRevisionId: string;
  readonly modifiedTime: string;
  readonly headContentRevisionModifiedTime: string;
  readonly tabs: readonly SyncTabSnapshotMeta[];
  readonly unresolvedComments: readonly SyncCommentSnapshot[];
  readonly companionDocs: readonly SyncCompanionDocMeta[];
  readonly syncActiveUntil: string;
  readonly lastCheckedAt: string;
  readonly contentSha256: string;
}
