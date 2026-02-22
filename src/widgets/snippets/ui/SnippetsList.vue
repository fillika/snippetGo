<script setup lang="ts">
import { useModalStore } from '@/shared/ui/modal/modal.store';
import { useSnippetsStore } from '../model/snippetsStore';
import SnippetsListItem from './SnippetsListItem.vue';
import SearchInput from '@/shared/ui/SearchInput.vue';
import { useI18n } from 'vue-i18n'

const { t } = useI18n()
const store = useSnippetsStore();
const modalStore = useModalStore();

function handleSnippetClick(id: string) {
    if (store.activeSnippet && store.isCreatingNew || store.isEditingExisting) {
        modalStore.open({
            title: t('confirmations.unsavedChanges.title'),
            message: t('confirmations.unsavedChanges.message'),
            actions: [
                {
                    label: t('confirmations.actions.cancel'),
                    handler: () => modalStore.close(),
                    variant: "secondary",
                },
                {
                    label: t('confirmations.actions.confirm'),
                    handler: () => {
                        modalStore.close();
                        store.clearActiveSnippet();
                        store.selectSnippet(id);
                    },
                    variant: "danger",
                },
            ],
        });
        return;
    }
    store.selectSnippet(id);
}

function createNewSnippet() {
    store.startNewSnippet();
}
</script>

<template>
    <aside class="w-full bg-gray-100 flex flex-col overflow-y-auto">
        <div class="flex gap-1 p-1">
            <SearchInput v-model="store.searchQuery" />
            <button @click="createNewSnippet" :disabled="store.isCreatingNew"
                class="bg-blue-500 hover:bg-blue-600 text-white rounded cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed w-8 h-8 flex items-center justify-center flex-shrink-0">
                <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                    <path fill-rule="evenodd"
                        d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z"
                        clip-rule="evenodd" />
                </svg>
            </button>
        </div>
        <ul class="flex flex-col gap-1 p-1">
            <SnippetsListItem v-for="id in store.filteredOrder" :key="id" :is-active="store.activeSnippet?.id === id"
                :name="store.storage.data[id].name || ''" :key-prop="store.storage.data[id].key"
                @update:select="handleSnippetClick(id)" />
        </ul>
    </aside>
</template>

<style scoped></style>