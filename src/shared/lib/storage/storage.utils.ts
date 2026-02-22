import { STORAGE_MAX_SIZE_BYTES } from './constants';

export function getStorageSizeBytes(storage: unknown): number {
    const json = JSON.stringify(storage);
    return new Blob([json]).size;
}

export function validateStorageSize(storage: unknown): {
    valid: boolean;
    size: number;
    maxSize: number;
    percent: number;
} {
    const size = getStorageSizeBytes(storage);
    return {
        valid: size <= STORAGE_MAX_SIZE_BYTES,
        size,
        maxSize: STORAGE_MAX_SIZE_BYTES,
        percent: (size / STORAGE_MAX_SIZE_BYTES) * 100,
    };
}
