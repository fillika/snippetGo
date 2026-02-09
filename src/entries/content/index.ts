import { MessageType } from "@/shared/types/messages";
import { getDeepActiveElement, replaceTextInInput } from "./utils";
import { useSnippetsStore } from "@/widgets/snippets/model/snippetsStore";

let cmd = "";
let isRecording = false;
const store = useSnippetsStore();

document.addEventListener("keydown", (event) => {
    if (!isRecording) {
        isRecording = event.key === "/";
        cmd = "";
        return;
    }

    const activeEl = document.activeElement;
    if (!activeEl || !isRecording) {
        return;
    }

    if (event.key.length === 1 && event.key !== " ") {
        cmd += event.key;
        return;
    }

    if (event.key === "Backspace") {
        cmd = cmd.slice(0, -1);
        return;
    }

    if (event.key === "Escape" || event.key === "Delete") {
        isRecording = false;
        cmd = "";
        return;
    }

    if (event.key === " " || event.key === "Enter") {
        event.preventDefault();
        const snippetContent = getSnippetContent(cmd.trim());
        if (snippetContent !== undefined) {
            const activeEl = getDeepActiveElement(document);
            if (!activeEl) {
                return;
            }

            switch (activeEl.tagName) {
                case "TEXTAREA":
                case "INPUT":
                    if (activeEl instanceof HTMLInputElement || activeEl instanceof HTMLTextAreaElement) {
                        replaceTextInInput(activeEl, snippetContent, cmd.length + 1);
                    }
                    break;
                default:
                    activeEl.textContent += snippetContent;
            }
        }
        cmd = "";
        isRecording = false;
    }
});

chrome.runtime.sendMessage({
    type: MessageType.GET_STORAGE,
}, (response) => {
    if (chrome.runtime.lastError) {
        console.error("Failed to get storage:", chrome.runtime.lastError);
        return;
    }
    if (response && response.success) {
        console.debug("Storage retrieved successfully:", response.payload);
        store.setStorage(response.payload);
    } else {
        console.error("Failed to get storage:", response.error);
    }
});

chrome.runtime.onMessage.addListener((message: { type: MessageType, payload: any }) => {
    switch (message.type) {
        default:
        // todo: handle other messages
    }
});

function getSnippetContent(name: string): string | undefined {
    return store.storage.data[name];
}