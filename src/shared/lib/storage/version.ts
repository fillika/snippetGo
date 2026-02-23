export function getVersion(): string {
    return chrome.runtime.getManifest().version;
}

export function parseVersion(version: unknown): number {
    const versionStr = String(version);
    if (!versionStr) {
        return 0;
    }
    const parts = versionStr.split('.').map(Number);
    return (parts[0] || 0) * 100 + (parts[1] || 0) * 10 + (parts[2] || 0);
}
