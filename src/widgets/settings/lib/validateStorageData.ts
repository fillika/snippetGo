import { Langs, SnippetsStorage } from "@/shared/types";

const REQUIRED_STORAGE_KEYS: Array<keyof SnippetsStorage> = ["data", "ver", "meta", "order"];
const REQUIRED_META_KEYS: Array<keyof SnippetsStorage["meta"]> = ["lastSyncAt", "lastUpdAt"];
const REQUIRED_LANGS: Langs[] = ['ru', 'en']

export function validateStorageData(unknownStorageData: unknown): unknownStorageData is SnippetsStorage {
    if (!isObject(unknownStorageData)) {
        return false;
    }
    const hasRequiredKeys = REQUIRED_STORAGE_KEYS.every(key => Object.hasOwnProperty.call(unknownStorageData, key));
    if (!hasRequiredKeys) {
        return false;
    }
    const ver = (unknownStorageData as any).ver;
    if (typeof ver !== 'string') {
        return false;
    }
    const isDataValid = validateData((unknownStorageData as any).data);
    if (!isDataValid) {
        return false;
    }
    const isOrderValid = validateOrder((unknownStorageData as any).order, (unknownStorageData as any).data);
    if (!isOrderValid) {
        return false;
    }
    const isMetaValid = validateMeta((unknownStorageData as any).meta);
    if (!isMetaValid) {
        return false;
    }
    if (!validateLang((unknownStorageData as any).lang)) {
        return false;
    }
    return true;
}

function validateData(data: unknown): boolean {
    if (!isObject(data)) {
        return false;
    }

    for (const [key, snippet] of Object.entries(data)) {
        if (typeof key !== 'string') {
            return false;
        }

        if (!isObject(snippet)) {
            return false;
        }

        const s = snippet as any;
        if (typeof s.content !== 'string' || typeof s.key !== 'string') {
            return false;
        }

        if (s.name !== undefined && typeof s.name !== 'string') {
            return false;
        }

        const allowedKeys = ['content', 'key', 'name'];
        const actualKeys = Object.keys(s);
        if (actualKeys.length < 2 || actualKeys.length > 3 || !actualKeys.every(key => allowedKeys.includes(key))) {
            return false;
        }
    }

    return true;
}

function validateOrder(order: unknown, storageData: Record<string, unknown>): boolean {
    if (!Array.isArray(order)) {
        return false;
    }
    const isAllStrings = order.every(item => typeof item === 'string');
    if (!isAllStrings) {
        return false;
    }
    const dataKeys = Object.keys(storageData);
    return dataKeys.length === order.length && order.every(key => storageData.hasOwnProperty(key));
}

function validateMeta(meta: unknown): boolean {
    if (!isObject(meta)) {
        return false;
    }
    const actualKeys = Object.keys(meta);
    if (actualKeys.length !== REQUIRED_META_KEYS.length || !REQUIRED_META_KEYS.every(key => key in meta)) {
        return false;
    }
    return typeof (meta as any).lastSyncAt === 'number' && typeof (meta as any).lastUpdAt === 'number';
}

function validateLang(lang: unknown): lang is Langs {
    return typeof lang === 'string' && REQUIRED_LANGS.includes(lang as Langs);
}

function isObject(value: unknown): value is Record<string, unknown> {
    if (!value || typeof value !== 'object' || Array.isArray(value)) {
        return false;
    }
    return true;
}