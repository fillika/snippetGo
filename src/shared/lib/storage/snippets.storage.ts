import { Langs, Snippet, SnippetsStorage } from "@/shared/types";
import { compareStorages, mergeStorages, shouldPushToRemote, shouldPullFromRemote } from "./sync.strategy";
import { getVersion, parseVersion } from "./version";

export const SNIPPETS_STORAGE_KEY = "snippets";
export const PENDING_SYNC_KEY = "pendingSync";

export async function initializeStorage(): Promise<SnippetsStorage> {
    const [localData, remoteData] = await Promise.all([
        getStorageFromLocal().catch(() => null),
        getStorageFromSync().catch(() => null),
    ]);

    if (!localData && !remoteData) {
        const defaultStorage = createDefaultStorage();
        await saveStorageToLocal(defaultStorage);
        return defaultStorage;
    }

    if (!localData && remoteData) {
        await saveStorageToLocal(remoteData);
        return remoteData;
    }

    if (localData && !remoteData) {
        const pendingSync = await getPendingSyncFlag();
        if (pendingSync) {
            console.log("[Storage] Pending sync detected, will retry on next save");
        }
        return localData;
    }

    const comparison = compareStorages(localData!, remoteData!);

    if (shouldPullFromRemote(localData!, remoteData!)) {
        console.log("[Storage] Pulling from cloud (remote is newer)");
        await saveStorageToLocal(remoteData!);
        if (comparison.hasLocalChanges) {
            await setPendingSyncFlag(true);
        }
        return remoteData!;
    }

    if (shouldPushToRemote(localData!)) {
        console.log("[Storage] Local has changes, will sync when online");
        await setPendingSyncFlag(true);
        return localData!;
    }

    if (comparison.hasConflict) {
        console.log("[Storage] Conflict detected, merging with local priority");
        const { merged } = mergeStorages(localData!, remoteData!);
        await saveStorageToLocal(merged);
        await setPendingSyncFlag(true);
        return merged;
    }

    return localData!;
}

export async function getStorageFromSync(): Promise<SnippetsStorage> {
    return new Promise((resolve, reject) => {
        chrome.storage.sync.get([SNIPPETS_STORAGE_KEY], (result) => {
            if (chrome.runtime.lastError) {
                reject(chrome.runtime.lastError);
                return;
            }
            let data = result[SNIPPETS_STORAGE_KEY] as SnippetsStorage | undefined;
            if (data) {
                data = migrateStorage(data);
            }
            resolve(data || createDefaultStorage());
        });
    });
};

export async function saveSnippet(data: Snippet): Promise<SnippetsStorage> {
    const storage = await getStorage();

    const id = crypto.randomUUID();
    storage.data[id] = data;
    if (!storage.order.includes(id)) {
        storage.order.unshift(id);
    }

    return await updateStorage(storage);
}

export async function deleteSnippet(id: string) {
    const storage = await getStorage();

    delete storage.data[id];
    const idx = storage.order.findIndex(orderId => orderId === id);
    if (idx !== -1) {
        storage.order.splice(idx, 1);
    }

    return await updateStorage(storage);
}

export async function updateSnippet(id: string, data: Snippet): Promise<SnippetsStorage> {
    const storage = await getStorage();

    if (!storage.data[id]) {
        throw new Error("Snippet with id " + id + " does not exist");
    }

    storage.data[id] = data;
    return await updateStorage(storage);
}

export async function setLanguage(lang: Langs): Promise<SnippetsStorage> {
    const storage = await getStorage();
    storage.lang = lang;
    return await updateStorage(storage);
}

export async function updateSyncStorage(data: SnippetsStorage): Promise<boolean> {
    try {
        await chrome.storage.sync.set({ [SNIPPETS_STORAGE_KEY]: data });
        setPendingSyncFlag(false);
        return true;
    } catch (error) {
        console.error("Failed to update sync storage. Error:", error);
        setPendingSyncFlag(true);
        return false;
    }
}

export async function retryPendingSync(): Promise<{ success: boolean; reason?: string }> {
    const pendingSync = await getPendingSyncFlag();
    if (!pendingSync) {
        return { success: true, reason: "No pending sync" };
    }

    const localData = await getStorageFromLocal();
    if (!localData) {
        return { success: false, reason: "No local data" };
    }

    if (!shouldPushToRemote(localData)) {
        await setPendingSyncFlag(false);
        return { success: true, reason: "No changes to sync" };
    }

    const isSuccess = await updateSyncStorage(localData);
    if (isSuccess) {
        localData.meta.lastSyncAt = Date.now();
        await saveStorageToLocal(localData);
        return { success: true };
    }

    return { success: false, reason: "Sync still failing (offline or quota exceeded)" };
}

async function getPendingSyncFlag(): Promise<boolean> {
    return new Promise((resolve) => {
        chrome.storage.local.get([PENDING_SYNC_KEY], (result) => {
            resolve(result[PENDING_SYNC_KEY] === true);
        });
    });
}

async function setPendingSyncFlag(value: boolean): Promise<void> {
    await chrome.storage.local.set({ [PENDING_SYNC_KEY]: value });
}

export async function saveStorageToLocal(data: SnippetsStorage): Promise<void> {
    await chrome.storage.local.set({ [SNIPPETS_STORAGE_KEY]: data });
}

export async function getStorageFromLocal(): Promise<SnippetsStorage | undefined> {
    const local = await chrome.storage.local.get([SNIPPETS_STORAGE_KEY]);
    let localData = local[SNIPPETS_STORAGE_KEY] as SnippetsStorage | undefined;
    if (localData) {
        localData = migrateStorage(localData);
    }
    return localData;
}

function migrateStorage(storage: SnippetsStorage): SnippetsStorage {
    const storageVer = parseVersion(storage.ver);
    
    if (storageVer < 40) {
        for (const id of Object.keys(storage.data)) {
            const snippet = storage.data[id];
            if (snippet.name === undefined) {
                storage.data[id] = { ...snippet, name: "" };
            }
        }
    }
    storage.ver = getVersion();
    return storage;
}

export function createDefaultStorage(): SnippetsStorage {
    return {
        ver: getVersion(),
        order: [],
        data: {},
        meta: {
            lastSyncAt: 0,
            lastUpdAt: 0,
        },
        lang: "ru",
    };
}

export async function updateStorage(storage: SnippetsStorage) {
    const date = Date.now();
    storage.meta.lastUpdAt = date;

    const isSuccess = await updateSyncStorage(storage);
    if (isSuccess) {
        storage.meta.lastSyncAt = date;
        await setPendingSyncFlag(false);
    } else {
        console.warn("[Storage] Sync failed, data saved locally with pendingSync=true");
    }

    await saveStorageToLocal(storage);
    return storage;
}

async function getStorage() {
    let storage: SnippetsStorage;
    try {
        storage = (await getStorageFromLocal()) || createDefaultStorage();
    } catch (error) {
        storage = createDefaultStorage();
    }
    return storage;
}