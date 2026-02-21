import { Langs, Snippet, SnippetsStorage } from "@/shared/types";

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
    for (const id of Object.keys(storage.data)) {
        const snippet = storage.data[id];
        if (snippet.name === undefined) {
            storage.data[id] = { ...snippet, name: "" };
        }
    }
    return storage;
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
        lang: "ru",
    };
}

export async function updateStorage(storage: SnippetsStorage) {
    const isSuccess = await updateSyncStorage(storage);
    if (isSuccess) {
        const date = Date.now();
        storage.meta.lastUpdAt = date;
        storage.meta.lastSyncAt = date;
    } else {
        // todo: failed??? No internet? Retry?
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