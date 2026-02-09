<script setup lang="ts">
import { computed } from 'vue';
import { useSnippetsStore } from '../model/snippetsStore';

const store = useSnippetsStore();
const isNameValid = computed(() => store.isNameValid());

function onInput(event: Event) {
    const target = event.target as HTMLInputElement;
    store.editActiveSnippet({ name: target.value.trim() });
}
</script>

<template>
    <div class="flex items-center gap-1 mb-2">
        <span class="bg-gray-200 text-gray-800 px-2 py-1 rounded">/</span>
        <input @input="onInput" :value="store.activeSnippet?.name" :class="{ 'border-red-500': !isNameValid }"
            class="flex-1 border border-gray-300 rounded px-2 py-1 focus:outline-none focus:ring-2 focus:ring-blue-500"
            type="text" placeholder="Snippet name" />
    </div>
</template>

<style scoped></style>