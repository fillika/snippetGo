<script setup lang="ts">
import { computed } from 'vue';
import { useSnippetsStore } from '../model/snippetsStore';
import { useModalStore } from '@/shared/ui/modal/modal.store';
import { useToastsStore } from '@/shared/ui/toasts/toasts.store';
import { useI18n } from 'vue-i18n'
import { useUnsavedChanges } from '@/shared/lib/unsaved-changes/useUnsavedChanges';

const { t } = useI18n()

const store = useSnippetsStore();
const modalStore = useModalStore();
const toastStore = useToastsStore();
const { confirmAndExecute } = useUnsavedChanges();
const isSnippetValid = computed(() => store.isSnippetValid());

function onInputName(event: Event) {
    const target = event.target as HTMLInputElement;
    store.editActiveSnippet({ name: target.value });
}

function onInputKey(event: Event) {
    const target = event.target as HTMLInputElement;
    if (/[\/\\\s]/.test(target.value)) {
        const sanitized = target.value.replace(/[\/\\\s]+/g, '_');
        target.value = sanitized;
        toastStore.add({
            message: t('validation.key.invalidCharactersReplaced'),
            type: "warning",
        });
        store.editActiveSnippet({ key: sanitized });
        return;
    }
    store.editActiveSnippet({ key: target.value });
}

function onPasteKey(event: ClipboardEvent) {
    const text = event.clipboardData?.getData('text') || '';
    if (/[\/\\\s]/.test(text)) {
        event.preventDefault();
        const sanitized = text.replace(/[\/\\\s]+/g, '_');
        const target = event.target as HTMLInputElement;
        target.value = sanitized;
        store.editActiveSnippet({ key: sanitized });
        toastStore.add({
            message: t('validation.key.invalidCharactersReplaced'),
            type: "warning",
        });
        return;
    }
    store.editActiveSnippet({ key: text });
}

function deleteSnippet() {
    if (store.activeSnippet) {
        const id = store.activeSnippet.id;
        const currentSnippet = store.storage.data[id];

        modalStore.open({
            title: t('confirmations.deleteSnippet.title'),
            message: t('confirmations.deleteSnippet.message') + ` "${currentSnippet.key}"?`,
            actions: [
                {
                    label: t('confirmations.actions.cancel'),
                    handler: () => modalStore.close(),
                    variant: "secondary",
                },
                {
                    label: t('confirmations.actions.confirm'),
                    handler: async () => {
                        if (!store.activeSnippet) return;

                        const { success, message } = await store.deleteSnippet(id);
                        modalStore.close();
                        toastStore.add({
                            message: message,
                            type: success ? "success" : "error",
                        });
                    },
                    variant: "danger",
                },
            ],
        });
    }
}

function goBack() {
    confirmAndExecute(() => {
        store.clearActiveSnippet();
    });
}
</script>

<template>
    <div class="mb-2">
        <div class="flex items-center justify-between mb-1">
            <button @click="goBack"
                class="bg-gray-200 hover:bg-gray-300 text-gray-800 w-7 h-7 rounded flex items-center justify-center transition-colors cursor-pointer"
                :title="t('snippets.backBtn.title')">
                <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                    <path fill-rule="evenodd"
                        d="M9.707 16.707a1 1 0 01-1.414 0l-6-6a1 1 0 010-1.414l6-6a1 1 0 011.414 1.414L5.414 9H17a1 1 0 110 2H5.414l4.293 4.293a1 1 0 010 1.414z"
                        clip-rule="evenodd" />
                </svg>
            </button>
            <button v-if="store.activeSnippet && !store.isCreatingNew" @click="deleteSnippet"
                class="bg-red-500 hover:bg-red-600 text-white rounded p-1.5 cursor-pointer transition-colors h-7 w-7 flex items-center justify-center"
                :title="t('snippets.deleteBtn.title')">
                <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                    <path fill-rule="evenodd"
                        d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z"
                        clip-rule="evenodd" />
                </svg>
            </button>
        </div>
        <div class="flex items-center gap-1 mb-1">
            <input @input="onInputName" :value="store.activeSnippet?.name"
                class="flex-1 border border-gray-300 rounded px-2 py-1 focus:outline-none focus:ring-2 focus:ring-blue-500 h-7"
                id="snippetName" type="text" :placeholder="t('snippets.input.name.placeholder')" />
        </div>
        <div class="flex items-center gap-1">
            <span class="bg-gray-200 text-gray-800 w-7 h-7 rounded flex items-center justify-center">/</span>
            <input @input="onInputKey" @paste="onPasteKey" :value="store.activeSnippet?.key"
                :class="{ 'border-red-500': !isSnippetValid }"
                class="flex-1 border border-gray-300 rounded px-2 py-1 focus:outline-none focus:ring-2 focus:ring-blue-500 h-7"
                id="snippetKey" type="text" :placeholder="t('snippets.input.key.placeholder')" />
        </div>
    </div>
</template>

<style scoped></style>