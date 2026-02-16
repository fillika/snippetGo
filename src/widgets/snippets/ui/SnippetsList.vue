<script setup lang="ts">
import { Snippet } from '@/shared/types';
import { useSnippetsStore } from '../model/snippetsStore';
import SnippetsListItem from './SnippetsListItem.vue';
const store = useSnippetsStore();

function handleSnippetClick(id: Snippet["id"]) {
    store.selectSnippet(id);
}

function createNewSnippet() {
    store.startNewSnippet();
}
</script>

<template>
    <aside class="w-28 bg-gray-100 h-full flex flex-col overflow-y-auto">
        <button @click="createNewSnippet" :disabled="store.isCreatingNew"
            class="px-2 py-1 bg-blue-500 hover:bg-blue-600 text-white rounded cursor-pointer m-1 disabled:opacity-50 disabled:cursor-not-allowed">
            +
        </button>
        <ul class="flex flex-col gap-1 p-1">
            <SnippetsListItem v-if="store.isCreatingNew && store.activeSnippet" :is-active="store.isCreatingNew"
                :text="store.activeSnippet?.name || ''"
                @update:select="handleSnippetClick(store.activeSnippet?.name)" />

            <SnippetsListItem v-for="id in store.storage.order" :key="id"
                :is-active="store.activeSnippet?.id === id" :text="store.storage.data[id].name"
                @update:select="handleSnippetClick(id)" />
        </ul>
    </aside>
</template>

<style scoped></style>