export function isHTMLElement(el: unknown): el is HTMLElement {
    return el instanceof HTMLElement;
}

export function isTextNode(node: Node): node is Text {
    return node.nodeType === Node.TEXT_NODE;
}