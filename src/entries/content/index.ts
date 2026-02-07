let cmd = "";
let isRecording = false;
const commands: Record<string, string> = {
    "br": "\nMy first custom snippet",
};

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

    console.debug("KEY", event.key);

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
        const snippet = commands[cmd.trim()];
        if (snippet !== undefined) {
            const activeEl = getDeepActiveElement(document);
            if (!activeEl) {
                return;
            }

            switch (activeEl.tagName) {
                case "TEXTAREA":
                case "INPUT":
                    if (activeEl instanceof HTMLInputElement || activeEl instanceof HTMLTextAreaElement) {
                        replaceTextInInput(activeEl, snippet, cmd.length + 1);
                    }
                    break;
                default:
                    activeEl.textContent += snippet;
            }
        }
        cmd = "";
        isRecording = false;
    }
});

function getDeepActiveElement(doc: Document | ShadowRoot = document): Element | null {
    let active = doc.activeElement;
    while (active && (active.shadowRoot)) {
        active = active.shadowRoot.activeElement;
    }
    return active;
}

function replaceTextInInput(el: HTMLInputElement | HTMLTextAreaElement, text: string, cmdLenght: number) {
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