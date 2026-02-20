import { SnippetsStorage } from "@/shared/types";
import {
    getDeepActiveElement, replaceTextAndSetCursor, replaceTextInContentEditable,
    replaceTextInInput, useTextChangeObserver,
} from "./utils";
import { isHTMLElement } from "@/shared/types/guards";

export class ContentController {
    private storage: SnippetsStorage | null = null;
    private cmdMap: Record<string, string> = {};
    private isRecording = false;
    private cmd = "";
    private isInitialized = false;
    private observer: MutationObserver | null = null;
    private lastMutatedNode: Text | null = null;

    constructor() {
        this.handleKeydown = this.handleKeydown.bind(this);
    }

    private startObserving(el: HTMLElement): void {
        this.lastMutatedNode = null;
        this.observer = useTextChangeObserver((node: Text) => {
            this.lastMutatedNode = node;
        });
        this.observer.observe(el, { subtree: true, characterData: true, childList: true });
    }

    private stopObserving(): void {
        this.observer?.disconnect();
        this.observer = null;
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
            if (this.isRecording) {
                const activeEl = getDeepActiveElement(document);
                if (isHTMLElement(activeEl)) {
                    this.startObserving(activeEl);
                }
            }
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
            this.stopObserving();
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
                            replaceTextInInput(activeEl, snippetContent, this.cmd);
                        }
                        break;
                    case "DIV": {
                        const div = activeEl as HTMLDivElement;
                        if (!div.isContentEditable) {
                            break;
                        }

                        if (this.lastMutatedNode) {
                            const cmdWithSlash = `/${this.cmd}`;
                            const content = this.lastMutatedNode.textContent ?? "";
                            if (content.includes(cmdWithSlash)) {
                                replaceTextAndSetCursor(this.lastMutatedNode, {
                                    pattern: cmdWithSlash,
                                    text: snippetContent,
                                });
                            }
                        } else {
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
            this.stopObserving();
        }
    }

    private getSnippetContent(cmdName: string): string | undefined {
        return this.cmdMap[cmdName];
    }
}
