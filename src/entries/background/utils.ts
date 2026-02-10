import { SnippetsStorage } from "@/shared/types";
import { MessageType } from "@/shared/types/messages";

export async function broadcastStorageUpdated(storage: SnippetsStorage) {
    const tabs = await chrome.tabs.query({});

    for (const tab of tabs) {
        if (tab.id) {
            chrome.tabs.sendMessage(tab.id, {
                type: MessageType.STORAGE_UPDATED,
                payload: storage,
            });
        }
    }

    chrome.runtime.sendMessage({
        type: MessageType.STORAGE_UPDATED,
        payload: storage,
    });
}
