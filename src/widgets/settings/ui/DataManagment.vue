<script setup lang="ts">
import { useSnippetsStore } from '@/widgets/snippets/model/snippetsStore';
import { exportToJson } from '../lib/exportToJSON';
import RowWrapper from './RowWrapper.vue';

const store = useSnippetsStore();

function onExportClick() {
    exportToJson(store.storage);
}
</script>

<template>
    <RowWrapper>
        <div class="flex items-center gap-2">
            <span class="text-sm text-gray-600">Данные</span>
            <div class="flex gap-1 ml-auto">
                <button @click="onExportClick"
                    class="px-3 py-1.5 text-sm border border-gray-300 rounded hover:bg-gray-50 cursor-pointer">
                    Экспорт
                </button>
                <button class="px-3 py-1.5 text-sm border border-gray-300 rounded hover:bg-gray-50 cursor-pointer">
                    Импорт
                </button>
            </div>
        </div>
    </RowWrapper>
</template>

<style scoped></style>