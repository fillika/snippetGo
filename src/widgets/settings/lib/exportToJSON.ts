import { SnippetsStorage } from "@/shared/types";

const FILENAME_PREFIX = 'snippets';
const FILE_TYPE = 'application/json';

function generateFilename(): string {
    const date = new Date().toISOString().split('T')[0];
    return `${FILENAME_PREFIX}-${date}.json`;
}

function createDownloadLink(blob: Blob, filename: string): HTMLAnchorElement {
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    return link;
}

function triggerDownload(link: HTMLAnchorElement): void {
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}

export function exportToJson(data: SnippetsStorage): void {
    const jsonString = JSON.stringify(data, null, 2);
    const blob = new Blob([jsonString], { type: FILE_TYPE });
    const filename = generateFilename();

    const link = createDownloadLink(blob, filename);
    triggerDownload(link);

    URL.revokeObjectURL(link.href);
}