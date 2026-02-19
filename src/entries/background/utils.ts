import { SnippetsStorage } from "@/shared/types";
import { MessageType } from "@/shared/types/messages";

export async function broadcastStorageUpdated(storage: SnippetsStorage) {
    const tabs = await chrome.tabs.query({
        url: ['http://*/*', 'https://*/*']
    });

    for (const tab of tabs) {
        if (tab.id) {
            chrome.tabs.sendMessage(tab.id, {
                type: MessageType.STORAGE_UPDATED,
                payload: storage,
            }).catch(() => {
                // Ingnore
            });
        }
    }

    chrome.runtime.sendMessage({
        type: MessageType.STORAGE_UPDATED,
        payload: storage,
    });
}

export function injectContentScriptToFrame({ tabId, frameId, injectedFrames }: { tabId: number, frameId: number, injectedFrames: Map<number, Set<number>> }) {
    if (frameId === 0) return;

    if (!injectedFrames.has(tabId)) {
        injectedFrames.set(tabId, new Set());
    }

    const tabFrames = injectedFrames.get(tabId)!;
    if (tabFrames.has(frameId)) return;

    chrome.scripting.executeScript({
        target: {
            tabId: tabId,
            frameIds: [frameId]
        },
        files: ['content/index.js']
    })
        .then(() => {
            tabFrames.add(frameId);
            console.log(`Injected into frame ${frameId}`);
        })
        .catch(err => console.log('Inject failed:', err));
}