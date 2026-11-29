import rawSyncState from '../../data/sync-state.json' with { type: 'json' };
import type { SyncState } from '../types/index.ts';
import { parseSyncState } from '../validation/type-guards.ts';

export const syncStateBaseline: SyncState = parseSyncState(rawSyncState, 'data/sync-state.json');

