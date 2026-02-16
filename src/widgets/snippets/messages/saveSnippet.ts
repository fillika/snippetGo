import { Snippet } from "@/shared/types";
import { MessageType } from "@/shared/types/messages";

export function saveSnippetToStorage(snippet: Snippet): Promise<void> {
    return new Promise((resolve, reject) => {
        const msg = {
            type: MessageType.SAVE_SNIPPET,
            payload: snippet,
        };

        chrome.runtime.sendMessage(msg, (response) => {
            if (chrome.runtime.lastError) {
                reject(chrome.runtime.lastError);
                return;
            }
            if (response && response.success) {
                resolve();
            } else {
                reject(response.error || new Error("Failed to save snippet"));
            }
        });
    });
}