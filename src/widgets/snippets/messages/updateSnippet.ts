import { Snippet } from "@/shared/types";
import { MessageType } from "@/shared/types/messages";

type SnippetWithId = Snippet & { id: string };
export function updateSnippetInStorage(snippet: SnippetWithId): Promise<void> {
    return new Promise((resolve, reject) => {
        const msg = {
            type: MessageType.UPDATE_SNIPPET,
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
                reject(response.error || new Error("Failed to update snippet"));
            }
        });
    });
}