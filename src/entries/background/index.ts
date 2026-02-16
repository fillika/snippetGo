import { getStorageFromLocal, initializeStorage, saveSnippet, deleteSnippet } from "@/shared/lib/storage/snippets.storage";
import { MessageType } from "@/shared/types/messages";
import { broadcastStorageUpdated } from "./utils";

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
    }
    return true;
});

async function init() {
    await initializeStorage();
};