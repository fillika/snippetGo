import { Snippet, SnippetsStorage } from "@/shared/types";

export const SNIPPETS_STORAGE_KEY = "snippets";

export async function initializeStorage(): Promise<SnippetsStorage> {
    try {
        const storage = await getStorageFromSync();
        await saveStorageToLocal(storage);
        return storage;
    } catch (error) {
        console.warn("Failed to load snippets from sync storage, initializing with default storage. Error:", error);
    }

    try {
        const localData = await getStorageFromLocal();
        if (localData) {
            return localData;
        }
    } catch (error) {
        console.warn("Local storage is unavailable", error);
    }

    const defaultStorage = createDefaultStorage();
    await saveStorageToLocal(defaultStorage);
    return defaultStorage;
}

export async function getStorageFromSync(): Promise<SnippetsStorage> {
    return new Promise((resolve, reject) => {
        chrome.storage.sync.get([SNIPPETS_STORAGE_KEY], (result) => {
            if (chrome.runtime.lastError) {
                reject(chrome.runtime.lastError);
                return;
            }
            const data = result[SNIPPETS_STORAGE_KEY] as SnippetsStorage | undefined;
            resolve(data || createDefaultStorage());
        });
    });
};

export async function saveSnippet(data: Snippet): Promise<SnippetsStorage> {
    let storage: SnippetsStorage;
    try {
        storage = (await getStorageFromLocal()) || createDefaultStorage();
    } catch (error) {
        console.error("Failed to get local storage. Using default.", error);
        storage = createDefaultStorage();
    }

    storage = createDefaultStorage();
    storage.data[data.name] = data.content;
    if (!storage.order.includes(data.name)) {
        storage.order.push(data.name);
    }
    storage.meta.lastUpdAt = Date.now();
    await saveStorageToLocal(storage);

    console.debug("[INFO]:Snippet saved to local storage. Attempting to sync...", storage);

    const isSuccess = await updateSyncStorage(storage);
    if (isSuccess) {
        const date = Date.now();
        storage.meta.lastUpdAt = date;
        storage.meta.lastSyncAt = date;
        await saveStorageToLocal(storage);
    } else {
        // todo: ???
    }

    return storage;
}

export async function updateSyncStorage(data: SnippetsStorage): Promise<boolean> {
    try {
        await chrome.storage.sync.set({ [SNIPPETS_STORAGE_KEY]: data });
        await chrome.storage.local.set({ pendingSync: false });
        return true;
    } catch (error) {
        console.error("Failed to update sync storage. Error:", error);
        await chrome.storage.local.set({ pendingSync: true });
        return false;
    }
}

export async function saveStorageToLocal(data: SnippetsStorage): Promise<void> {
    await chrome.storage.local.set({ [SNIPPETS_STORAGE_KEY]: data });
    console.debug("[SUCCESS]:Saved snippets storage to local");
}

export async function getStorageFromLocal(): Promise<SnippetsStorage | undefined> {
    const local = await chrome.storage.local.get([SNIPPETS_STORAGE_KEY]);
    const localData = local[SNIPPETS_STORAGE_KEY] as SnippetsStorage | undefined;
    return localData;
}

export function createDefaultStorage(): SnippetsStorage {
    return {
        ver: 1,
        order: [],
        data: {},
        meta: {
            lastSyncAt: 0,
            lastUpdAt: 0,
        },
    };
}