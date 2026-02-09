export function getDeepActiveElement(doc: Document | ShadowRoot = document): Element | null {
    let active = doc.activeElement;
    while (active && (active.shadowRoot)) {
        active = active.shadowRoot.activeElement;
    }
    return active;
}

export function replaceTextInInput(el: HTMLInputElement | HTMLTextAreaElement, text: string, cmdLenght: number) {
    const start = el.selectionStart ?? 0;
    const end = el.selectionEnd ?? 0;
    const value = el.value;

    const cmdStart = start - cmdLenght;
    if (cmdStart < 0) return;

    const newValue = value.slice(0, cmdStart) + text + value.slice(end);
    el.value = newValue;

    const newCursorPos = cmdStart + text.length;
    el.setSelectionRange(newCursorPos, newCursorPos);
}