import { getStorageFromLocal, initializeStorage, saveSnippet } from "@/shared/lib/storage/snippets.storage";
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
                    console.error("Failed to get storage:", error);
                    sendResponse({ success: false, error: error.message || "Failed to get storage" });
                });
        }
        case MessageType.SAVE_SNIPPET: {
            const snippet = message.payload;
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
    }
    return true;
});

async function init() {
    await initializeStorage();
};