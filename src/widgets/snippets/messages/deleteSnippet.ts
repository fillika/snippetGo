import { MessageType } from "@/shared/types/messages";

export function deleteSnippet(id: string): Promise<void> {
    return new Promise((resolve, reject) => {
        const msg = {
            type: MessageType.DELETE_SNIPPET,
            payload: id,
        };

        chrome.runtime.sendMessage(msg, (response) => {
            if (chrome.runtime.lastError) {
                reject(chrome.runtime.lastError);
            }
            if (response && response.success) {
                resolve();
            }
            reject(response?.error || new Error("Failed to delete snippet"));
        });
    });
}