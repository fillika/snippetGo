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

async function handleFileSelect(event: Event) {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (file) {
        try {
            const parsedStorage = await importFromJson(file);
            const isValid = validateStorageData(parsedStorage);
            if (!isValid) {
                throw new Error('Неверный формат данных');
            }
            parsedStorage.ver = getVersion();
            parsedStorage.meta.lastSyncAt = Date.now();
            parsedStorage.meta.lastUpdAt = Date.now();
            await updateStorage(parsedStorage);
            toastStore.add({
                type: 'success',
                message: t('settings.import.success'),
            });
        } catch (error) {
            const errMsg = error instanceof Error ? error.message : String(error);
            toastStore.add({
                type: 'error',
                message: t('settings.import.error') + ': ' + errMsg,
            });
        } finally {
            if (refInput.value) {
                refInput.value.value = '';
            }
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