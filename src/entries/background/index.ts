import {
    getStorageFromLocal, initializeStorage, saveSnippet,
    deleteSnippet, updateSnippet, updateStorage, setLanguage,
    retryPendingSync,
} from "@/shared/lib/storage/snippets.storage";
import { MessageType } from "@/shared/types/messages";
import { broadcastStorageUpdated, injectContentScriptToFrame } from "./utils";
import { Langs, Snippet, SnippetsStorage } from "@/shared/types";

chrome.runtime.onInstalled.addListener(() => {
    init();
});
init();

chrome.runtime.onConnect.addListener((port) => {
    if (port.name === "connection-check") {
        port.onDisconnect.addListener(() => {
            retryPendingSync().then((result) => {
                if (result.success) {
                    console.log("[Background] Sync retry completed:", result.reason || "OK");
                }
            });
        });
    }
});

chrome.runtime.onMessage.addListener((message: { type: MessageType, payload: any }, sender, sendResponse) => {
    switch (message.type) {
        case MessageType.GET_STORAGE: {
            getStorageFromLocal()
                .then((storage) => {
                    sendResponse({ success: true, payload: storage });
                })
                .catch((error) => {
                    sendResponse({ success: false, error: error.message || "Failed to get storage" });
                });
            break;
        }
        case MessageType.SAVE_SNIPPET: {
            const snippet = message.payload;
            if (!snippet || !snippet.key) {
                sendResponse({
                    success: false,
                    error: "Invalid snippet data", // todo translate
                });
                return;
            }

            saveSnippet(snippet)
                .then(async (storage) => {
                    sendResponse({ success: true });
                    await broadcastStorageUpdated(storage);
                })
                .catch((error) => {
                    sendResponse({
                        success: false,
                        error: error.message || "Failed to save snippet", // todo: translate
                    });
                });
            break;
        }
        case MessageType.DELETE_SNIPPET: {
            const id = message.payload;
            deleteSnippet(id)
                .then(async (storage) => {
                    sendResponse({ success: true });
                    await broadcastStorageUpdated(storage);
                })
                .catch(error => {
                    sendResponse({
                        success: false,
                        error: error.message || "Failed to delete snippet",
                    })
                });
            break;
        }
        case MessageType.UPDATE_SNIPPET: {
            const { id, ...data } = message.payload as { id: string } & Snippet;
            updateSnippet(id, data)
                .then(async (storage) => {
                    sendResponse({ success: true });
                    await broadcastStorageUpdated(storage);
                })
                .catch(error => {
                    sendResponse({
                        success: false,
                        error: error.message || "Failed to update snippet",
                    })
                });
            break;
        }
        case MessageType.UPDATE_STORAGE: {
            const newStorage = message.payload as SnippetsStorage;
            updateStorage(newStorage)
                .then(async () => {
                    sendResponse({ success: true });
                    await broadcastStorageUpdated(newStorage);
                })
                .catch(error => {
                    sendResponse({
                        success: false,
                        error: error.message || "Failed to update storage",
                    })
                });
            break;
        }
        case MessageType.CHANGE_LANGUAGE: {
            const newLang = message.payload as Langs;
            setLanguage(newLang)
                .then(async (storage) => {
                    sendResponse({ success: true });
                    await broadcastStorageUpdated(storage);
                })
                .catch(error => {
                    sendResponse({
                        success: false,
                        error: error.message || "Failed to change language",
                    })
                });
            break;
        }
    }
    return true;
});

const injectedFrames = new Map<number, Set<number>>(); // tabId -> Set<frameId>

chrome.webNavigation.onCommitted.addListener((details) => {
    injectContentScriptToFrame({
        tabId: details.tabId,
        frameId: details.frameId,
        injectedFrames,
    });
});

chrome.tabs.onUpdated.addListener((tabId, changeInfo) => {
    if (changeInfo.status === 'loading') {
        injectedFrames.delete(tabId);
    }
});

chrome.tabs.onRemoved.addListener((tabId) => {
    injectedFrames.delete(tabId);
});

async function init() {
    await initializeStorage();
};