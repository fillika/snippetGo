<script setup lang="ts">
import { computed } from 'vue';
import { useSnippetsStore } from '../model/snippetsStore';
import { useToastsStore } from '@/shared/ui/toasts/toasts.store';
import { useI18n } from 'vue-i18n'
const { t } = useI18n()

const store = useSnippetsStore();
const toastStore = useToastsStore();
const canSaveChanges = computed(() => store.canSaveChanges());

function onCancel() {
    store.clearActiveSnippet();
}

async function onSave() {
    if (store.activeSnippet) {
        const cb = store.isCreatingNew ? store.saveSnippet : store.updateSnippet;
        const result = await cb();
        toastStore.add({
            message: result.message,
            type: result.success ? "success" : "error",
        });
    }
}
</script>

<template>
    <div class="flex justify-end gap-2 mt-2">
        <button @click="onCancel" class="px-3 py-1 bg-gray-200 rounded hover:bg-gray-300 cursor-pointer">{{
            t('snippets.editor.cancel') }}</button>
        <button @click="onSave"
            class="px-3 py-1 bg-blue-500 text-white rounded hover:bg-blue-600 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            :disabled="!canSaveChanges">{{ t('snippets.editor.save') }}</button>
    </div>
</template>

<style scoped></style>