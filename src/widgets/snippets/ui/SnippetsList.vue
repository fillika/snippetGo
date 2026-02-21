<script setup lang="ts">
import { useModalStore } from '@/shared/ui/modal/modal.store';
import { useSnippetsStore } from '../model/snippetsStore';
import SnippetsListItem from './SnippetsListItem.vue';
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
        <button @click="createNewSnippet" :disabled="store.isCreatingNew"
            class="bg-blue-500 hover:bg-blue-600 text-white rounded cursor-pointer m-1 disabled:opacity-50 disabled:cursor-not-allowed h-7 flex items-center justify-center">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                <path fill-rule="evenodd"
                    d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z"
                    clip-rule="evenodd" />
            </svg>
        </button>
        <ul class="flex flex-col gap-1 p-1">
            <SnippetsListItem v-if="store.isCreatingNew && store.activeSnippet" :is-active="store.isCreatingNew"
                :text="store.activeSnippet?.name || '<blank>'" />

            <SnippetsListItem v-for="id in store.storage.order" :key="id" :is-active="store.activeSnippet?.id === id"
                :text="store.storage.data[id].name" @update:select="handleSnippetClick(id)" />
        </ul>
    </aside>
</template>

<style scoped></style>