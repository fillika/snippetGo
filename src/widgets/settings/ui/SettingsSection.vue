<script setup lang="ts">
import DataManagment from './DataManagment.vue';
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
    <DataManagment />
</template>

<style scoped></style>