<script setup lang="ts">
import { ref } from 'vue';
import { useSnippetsStore } from '@/widgets/snippets/model/snippetsStore';
import { exportToJson } from '../lib/exportToJSON';
import RowWrapper from './RowWrapper.vue';
import { importFromJson } from '../lib/importFromJSON';
import { validateStorageData } from '../lib/validateStorageData';
import { useToastsStore } from '@/shared/ui/toasts/toasts.store';
import { updateStorage } from '../messages/updateStorage';
import { useI18n } from 'vue-i18n'
import { getVersion } from '@/shared/lib/storage/version';
import { validateStorageSize } from '@/shared/lib/storage/storage.utils';

const { t } = useI18n()
const refInput = ref<HTMLInputElement | null>(null);
const store = useSnippetsStore();
const toastStore = useToastsStore();

function onExportClick() {
    exportToJson(store.storage);
}

function onImportClick() {
    refInput.value?.click();
}

async function importStorageFromFile(file: File) {
    const result = await importFromJson(file);
    if (result.error) {
        throw new Error(t(`notifications.errors.${result.error}`));
    }

    const sizeValidation = validateStorageSize(result.data);
    if (!sizeValidation.valid) {
        throw new Error(t('notifications.errors.storageSizeExceeded'));
    }

    const snippetStorage = result.data;
    const isValid = validateStorageData(snippetStorage);
    if (!isValid) {
        throw new Error(t('notifications.errors.invalidData'));
    }

    snippetStorage.ver = getVersion();
    snippetStorage.meta.lastSyncAt = Date.now();
    snippetStorage.meta.lastUpdAt = Date.now();

    await updateStorage(snippetStorage);
}

async function handleFileSelect(event: Event) {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;

    try {
        await importStorageFromFile(file);
        toastStore.add({
            type: 'success',
            message: t('settings.import.success'),
        });
    } catch (err) {
        toastStore.add({
            type: 'error',
            message: err instanceof Error ? err.message : t('notifications.errors.unknownError'),
        });
    } finally {
        if (refInput.value) {
            refInput.value.value = '';
        }
    }
}
</script>

<template>
    <RowWrapper>
        <div class="flex items-center gap-2">
            <span class="text-sm text-gray-600">{{ t('settings.dataManagement.title') }}</span>
            <div class="flex gap-1 ml-auto">
                <button @click="onExportClick"
                    class="px-3 py-1.5 text-sm border border-gray-300 rounded hover:bg-gray-50 cursor-pointer">
                    {{ t("settings.dataManagement.export") }}
                </button>
                <button @click="onImportClick"
                    class="px-3 py-1.5 text-sm border border-gray-300 rounded hover:bg-gray-50 cursor-pointer">
                    {{ t("settings.dataManagement.import") }}
                </button>
                <input ref="refInput" type="file" accept=".json,application/json" class="hidden"
                    @change="handleFileSelect">
            </div>
        </div>
    </RowWrapper>
</template>

<style scoped></style>