import { SnippetsStorage } from "@/shared/types";
import { MessageType } from "@/shared/types/messages";

export function getStorage(): Promise<SnippetsStorage> {
    return new Promise((resolve, reject) => {
        chrome.runtime.sendMessage({ type: MessageType.GET_STORAGE }, (response) => {
            if (chrome.runtime.lastError) {
                reject("Failed to get storage: " + chrome.runtime.lastError.message);
                return;
            }
            if (response && response.success) {
                resolve(response.payload);
            } else {
                reject("Failed to get storage: " + response.error);
            }
        });
    });
}