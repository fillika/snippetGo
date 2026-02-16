<script setup lang="ts">
import RowWrapper from './RowWrapper.vue';

const value = 5.46;
</script>

<template>
    <RowWrapper>
        <span class="text-xs text-gray-600/59">Использовано:</span>
        <div class="flex items-center gap-2">
            <progress
                class="w-full h-2 rounded-full [&::-webkit-progress-bar]:bg-gray-200 [&::-webkit-progress-value]:bg-blue-500 [&::-moz-progress-bar]:bg-blue-500"
                :value="value" max="100" />
            <span class="text-sm text-gray-600 min-w-[45px] text-right">{{ value }}%</span>
        </div>
    </RowWrapper>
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