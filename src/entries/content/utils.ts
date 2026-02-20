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

export function replaceTextInContentEditable(el: HTMLElement, snippet: string, cmd: string): void {
    const selection = window.getSelection();
    if (!selection || selection.rangeCount === 0) return;

    const cmdWithSlash = `/${cmd}`;
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    let node: Node | null = walker.nextNode();
    const targetNodes: Node[] = [];

    while (node) {
        const content = node.textContent ?? "";
        if (content.includes(cmdWithSlash)) {
            targetNodes.push(node);
        }
        node = walker.nextNode();
    }

    let targetNode: Node | null = null;
    if (targetNodes.length === 0) {
        return;
    } else if (targetNodes.length === 1) {
        targetNode = targetNodes[0];
    } else {
        if (!targetNode) { // Fallback
            targetNode = targetNodes[targetNodes.length - 1];
        }
    }

    if (!targetNode || !targetNode.textContent) return;

    targetNode.textContent = targetNode.textContent.replace(cmdWithSlash, snippet);
    const cmdIndex = targetNode.textContent.indexOf(snippet);
    setCursor(targetNode, cmdIndex + snippet.length);
}