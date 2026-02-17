<script setup lang="ts">
import Progress from './Progress.vue';
import RowWrapper from './RowWrapper.vue';
</script>

<template>
    <Progress />
    <RowWrapper>
        <div class="flex items-center content-between">
            <span class="text-sm text-gray-600">Язык</span>
            <select
                class="ml-auto border border-gray-300 rounded px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent cursor-pointer">
                <option value="ru">Русский</option>
            </select>
        </div>
    </RowWrapper>
    <RowWrapper>
        <div class="flex items-center gap-2">
            <span class="text-sm text-gray-600">Данные</span>
            <div class="flex gap-1 ml-auto">
                <button class="px-3 py-1.5 text-sm border border-gray-300 rounded hover:bg-gray-50 cursor-pointer">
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