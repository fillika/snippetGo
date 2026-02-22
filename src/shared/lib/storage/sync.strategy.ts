import { SnippetsStorage, Snippet } from "@/shared/types";
import { getVersion } from "./version";

export enum SyncStrategy {
    LAST_WRITE_WINS = "last_write_wins",
    MERGE_LOCAL_PRIORITY = "merge_local_priority",
    MANUAL = "manual",
}

export interface SyncComparison {
    hasLocalChanges: boolean;
    hasRemoteChanges: boolean;
    hasConflict: boolean;
    newer: 'local' | 'remote' | 'same';
    timeDiff: number;
}

export interface MergeResult {
    merged: SnippetsStorage;
    conflicts: string[];
}

export function compareStorages(
    local: SnippetsStorage | null,
    remote: SnippetsStorage | null
): SyncComparison {
    if (!local && !remote) {
        return {
            hasLocalChanges: false,
            hasRemoteChanges: false,
            hasConflict: false,
            newer: 'same',
            timeDiff: 0,
        };
    }

    if (!local) {
        return {
            hasLocalChanges: false,
            hasRemoteChanges: true,
            hasConflict: false,
            newer: 'remote',
            timeDiff: remote?.meta.lastUpdAt || 0,
        };
    }

    if (!remote) {
        return {
            hasLocalChanges: true,
            hasRemoteChanges: false,
            hasConflict: false,
            newer: 'local',
            timeDiff: local.meta.lastUpdAt || 0,
        };
    }

    const localLastEffective = Math.max(local.meta.lastSyncAt, local.meta.lastUpdAt);
    const remoteLastEffective = Math.max(remote.meta.lastSyncAt, remote.meta.lastUpdAt);

    const hasLocalChanges = local.meta.lastUpdAt > local.meta.lastSyncAt;
    const hasRemoteChanges = remote.meta.lastUpdAt > local.meta.lastSyncAt;
    const hasConflict = hasLocalChanges && hasRemoteChanges;

    const timeDiff = remoteLastEffective - localLastEffective;
    const newer: 'local' | 'remote' | 'same' =
        timeDiff > 0 ? 'remote' : timeDiff < 0 ? 'local' : 'same';

    return {
        hasLocalChanges,
        hasRemoteChanges,
        hasConflict,
        newer,
        timeDiff: Math.abs(timeDiff),
    };
}

export function mergeStorages(
    local: SnippetsStorage,
    remote: SnippetsStorage
): MergeResult {
    const conflicts: string[] = [];
    const mergedData: Record<string, Snippet> = { ...remote.data };

    for (const [id, localSnippet] of Object.entries(local.data)) {
        const remoteSnippet = remote.data[id];

        if (!remoteSnippet) {
            mergedData[id] = localSnippet;
        } else {
            if (local.meta.lastUpdAt > local.meta.lastSyncAt) {
                mergedData[id] = localSnippet;
                conflicts.push(id);
            }
        }
    }

    for (const id of Object.keys(local.data)) {
        if (!remote.data[id] && local.meta.lastUpdAt <= local.meta.lastSyncAt) {
            delete mergedData[id];
        }
    }

    const merged: SnippetsStorage = {
        ...local,
        data: mergedData,
        order: Object.keys(mergedData),
        ver: getVersion(),
        meta: {
            lastSyncAt: Date.now(),
            lastUpdAt: Date.now(),
        },
    };

    return { merged, conflicts };
}

export function shouldPushToRemote(local: SnippetsStorage): boolean {
    return local.meta.lastUpdAt > local.meta.lastSyncAt;
}

export function shouldPullFromRemote(
    local: SnippetsStorage,
    remote: SnippetsStorage
): boolean {
    if (local.meta.lastUpdAt <= local.meta.lastSyncAt) {
        return remote.meta.lastUpdAt > local.meta.lastSyncAt;
    }

    return remote.meta.lastUpdAt > local.meta.lastUpdAt;
}
