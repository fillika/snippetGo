import { SnippetsStorage } from "@/shared/types";
import { getDeepActiveElement, replaceTextInContentEditable, replaceTextInInput } from "./utils";

export class ContentController {
    private storage: SnippetsStorage | null = null;
    private cmdMap: Record<string, string> = {};
    private isRecording = false;
    private cmd = "";
    private isInitialized = false;

    constructor() {
        this.handleKeydown = this.handleKeydown.bind(this);
    }

    initialize(storage: SnippetsStorage): void {
        this.updateStorage(storage);
        this.isInitialized = true;
    }

    updateStorage(newStorage: SnippetsStorage): void {
        this.storage = newStorage;
        this.cmdMap = {};
        for (const snippet of Object.values(this.storage.data)) {
            this.cmdMap[snippet.name] = snippet.content;
        }
    }

    handleKeydown(event: KeyboardEvent): void {
        if (!this.isInitialized) {
            return;
        }

        if (!this.isRecording) {
            this.isRecording = event.key === "/";
            this.cmd = "";
            return;
        }

        const activeEl = document.activeElement;
        if (!activeEl || !this.isRecording) {
            return;
        }

        if (event.key.length === 1 && event.key !== " ") {
            this.cmd += event.key;
            return;
        }

        if (event.key === "Backspace") {
            this.cmd = this.cmd.slice(0, -1);
            return;
        }

        if (event.key === "Escape" || event.key === "Delete") {
            this.isRecording = false;
            this.cmd = "";
            return;
        }

        if (event.key === " " || event.key === "Enter") {
            const snippetContent = this.getSnippetContent(this.cmd.trim());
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
                            replaceTextInInput(activeEl, snippetContent, this.cmd.length + 1);
                        }
                        break;
                    case "DIV": {
                        const div = activeEl as HTMLDivElement;
                        if (div.isContentEditable) {
                            console.debug("Inserting snippet into contenteditable div:", div);
                            replaceTextInContentEditable(div, snippetContent, this.cmd);
                        }
                        break;
                    }
                    default:
                        console.warn("Unsupported element for snippet insertion:", activeEl);
                }
            }
            this.cmd = "";
            this.isRecording = false;
        }
    }

    private getSnippetContent(cmdName: string): string | undefined {
        return this.cmdMap[cmdName];
    }
}
