import { Langs } from "@/shared/types";
import { MessageType } from "@/shared/types/messages";

export function setLanguage(lang: Langs): Promise<void> {
    return new Promise((resolve, reject) => {
        const msg = {
            type: MessageType.CHANGE_LANGUAGE,
            payload: lang,
        };

        chrome.runtime.sendMessage(msg, (response) => {
            if (chrome.runtime.lastError) {
                reject(chrome.runtime.lastError);
            }
            if (response && response.success) {
                resolve();
            }
            reject(response?.error || new Error("Failed to change language")); // todo translate error message
        });
    });
}