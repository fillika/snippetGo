import { isTextNode } from "@/shared/types/guards";

export function getDeepActiveElement(doc: Document | ShadowRoot = document): Element | null {
    let active = doc.activeElement;
    while (active && (active.shadowRoot)) {
        active = active.shadowRoot.activeElement;
    }
    return active;
}

export function replaceTextInInput(el: HTMLInputElement | HTMLTextAreaElement, snippet: string, cmd: string): void {
    const start = el.selectionStart ?? 0;
    const end = el.selectionEnd ?? 0;
    const value = el.value;

    const cmdLength = `/${cmd}`.length;
    const cmdStart = start - cmdLength;
    if (cmdStart < 0) return;

    const newValue = value.slice(0, cmdStart) + snippet + value.slice(end);
    el.value = newValue;

    const newCursorPos = cmdStart + snippet.length;
    el.setSelectionRange(newCursorPos, newCursorPos);
}

export function setCursor(node: Node, offset: number): void {
    const selection = window.getSelection();
    if (!selection) return;

    const range = document.createRange();
    range.setStart(node, offset);
    range.setEnd(node, offset);
    selection.removeAllRanges();
    selection.addRange(range);
}

/**
 * Хук для наблюдения за изменениями текста в элементе.
 * Возвращает MutationObserver, который нужно запустить через .observe()
 * 
 * @example
 * const observer = useTextChangeObserver((node) => { console.log("Text changed:", node); });
 * observer.observe(el, { subtree: true, characterData: true, childList: true });
 */
export function useTextChangeObserver(onChangeHandler: (node: Text) => void): MutationObserver {
    return new MutationObserver((mutations: MutationRecord[]) => {
        for (const mutation of mutations) {
            const isTextChangedInExistingNode = mutation.type === "characterData" && isTextNode(mutation.target);
            if (isTextChangedInExistingNode) {
                onChangeHandler(mutation.target);
                continue;
            }

            const isTextNodeAdded = mutation.type === "childList" && mutation.addedNodes.length > 0;
            if (isTextNodeAdded) {
                for (const node of Array.from(mutation.addedNodes)) {
                    if (isTextNode(node)) {
                        onChangeHandler(node);
                    }
                }
            }
        }
    });
}

export function replaceTextInContentEditable(
    el: HTMLElement,
    snippet: string,
    cmd: string,
): void {
    const cmdWithSlash = `/${cmd}`;

    let targetNode: Text | null = null;
    if (!targetNode) {
        const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
        let node: Node | null = walker.nextNode();
        const targetNodes: Text[] = [];

        while (node) {
            const content = node.textContent ?? "";
            if (content.includes(cmdWithSlash)) {
                targetNodes.push(node as Text);
            }
            node = walker.nextNode();
        }

        if (targetNodes.length === 0) {
            return;
        } else if (targetNodes.length === 1) {
            targetNode = targetNodes[0];
        } else {
            // Фоллбэк: последний узел
            targetNode = targetNodes[targetNodes.length - 1];
        }
    }

    if (!targetNode || !targetNode.textContent) return;
    replaceTextAndSetCursor(targetNode, { pattern: cmdWithSlash, text: snippet });
}

export function replaceTextAndSetCursor(textNode: Text, { pattern, text }: { pattern: string, text: string }): void {
    const originalText = textNode.textContent ?? "";
    const patternPosition = originalText.lastIndexOf(pattern);

    if (patternPosition === -1) return;

    textNode.textContent = originalText.slice(0, patternPosition) + text + originalText.slice(patternPosition + pattern.length);
    setCursor(textNode, patternPosition + text.length);
}