import { SnippetsStorage } from "@/shared/types";
import { MessageType } from "@/shared/types/messages";

export function updateStorage(newStorage: SnippetsStorage): Promise<void> {
    return new Promise((resolve, reject) => {
        const msg = {
            type: MessageType.UPDATE_STORAGE,
            payload: newStorage,
        };

        chrome.runtime.sendMessage(msg, (response) => {
            if (chrome.runtime.lastError) {
                reject(chrome.runtime.lastError);
            }
            if (response && response.success) {
                resolve();
            }
            reject(response?.error || new Error("Failed to save storage"));
        });
    });
}