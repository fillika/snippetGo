export function getVersion(): string {
    return chrome.runtime.getManifest().version;
}

export function parseVersion(version: string): number {
    if (typeof version !== 'string') {
        return 0;
    }
    const parts = version.split('.').map(Number);
    return (parts[0] || 0) * 100 + (parts[1] || 0) * 10 + (parts[2] || 0);
}
