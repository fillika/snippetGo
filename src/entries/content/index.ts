import { MessageType } from "@/shared/types/messages";
import { getDeepActiveElement, replaceTextInInput } from "./utils";
import { SnippetsStorage } from "@/shared/types";
import { getStorage } from "./messages/getStorage";

let cmd = "";
let isRecording = false;
let storage: SnippetsStorage | null = null;
let cmdMap: Record<string, string> = {};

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
        const snippetContent = getSnippetContent(cmd.trim());
        if (snippetContent !== undefined) {
            const activeEl = getDeepActiveElement(document);
            if (!activeEl) {
                return;
            }

            event.preventDefault();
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

getStorage()
    .then((storage) => {
        updateStorage(storage);
    })
    .catch((error) => {
        console.error("Failed to get storage:", error);
    });

chrome.runtime.onMessage.addListener((message: { type: MessageType, payload: any }) => {
    switch (message.type) {
        case MessageType.STORAGE_UPDATED: {
            updateStorage(message.payload);
            break;
        }
    }
});

function updateStorage(newStorage: SnippetsStorage) {
    storage = newStorage;
    cmdMap = {};
    generateCmdMapFromStorage(storage);
}

function getSnippetContent(cmdName: string): string | undefined {
    return cmdMap[cmdName];
}

function generateCmdMapFromStorage(storage: SnippetsStorage) {
    for (const snippet of Object.values(storage.data)) {
        cmdMap[snippet.name] = snippet.content;
    }
}