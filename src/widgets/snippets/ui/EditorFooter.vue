<script setup lang="ts">
import { computed } from 'vue';
import { useSnippetsStore } from '../model/snippetsStore';

const store = useSnippetsStore();
const isNameValid = computed(() => store.isNameValid());

function onCancel() {
    store.clearActiveSnippet();
}

function onSave() {
    store.saveSnippet();
}
</script>

<template>
    <div class="flex justify-end gap-2 mt-2">
        <button @click="onCancel"
            class="px-3 py-1 bg-gray-200 rounded hover:bg-gray-300 cursor-pointer">Отменить</button>
        <button @click="onSave"
            class="px-3 py-1 bg-blue-500 text-white rounded hover:bg-blue-600 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            :disabled="!isNameValid">Сохранить</button>
    </div>
</template>

<style scoped></style>