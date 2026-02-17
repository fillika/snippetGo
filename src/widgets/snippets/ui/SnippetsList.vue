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
    <aside class="w-30 bg-gray-100 h-full flex flex-col overflow-y-auto">
        <button @click="createNewSnippet" :disabled="store.isCreatingNew"
            class="bg-blue-500 hover:bg-blue-600 text-white rounded cursor-pointer m-1 disabled:opacity-50 disabled:cursor-not-allowed">
            <span class="text-lg font-medium">+</span>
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