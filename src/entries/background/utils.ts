import { SnippetsStorage } from "@/shared/types";
import { MessageType } from "@/shared/types/messages";

export async function broadcastStorageUpdated(storage: SnippetsStorage) {
    const tabs = await chrome.tabs.query({
        url: ['http://*/*', 'https://*/*']
    });

    for (const tab of tabs) {
        if (tab.id) {
            chrome.tabs.sendMessage(tab.id, {
                type: MessageType.STORAGE_UPDATED,
                payload: storage,
            }).catch(() => {
                // Ingnore
            });
        }
    }

    chrome.runtime.sendMessage({
        type: MessageType.STORAGE_UPDATED,
        payload: storage,
    });
}