import { getStorageFromLocal, initializeStorage, saveSnippet, deleteSnippet, updateSnippet } from "@/shared/lib/storage/snippets.storage";
import { MessageType } from "@/shared/types/messages";
import { broadcastStorageUpdated } from "./utils";
import { Snippet } from "@/shared/types";

chrome.runtime.onInstalled.addListener(() => {
    init();
});
init();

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
            if (!snippet || !snippet.name || !snippet.content) {
                sendResponse({
                    success: false,
                    error: "Invalid snippet data",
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
                        error: error.message || "Failed to save snippet",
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
    }
    return true;
});

async function init() {
    await initializeStorage();
};