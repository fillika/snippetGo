<script setup lang="ts">
import { useSnippetsStore } from '../model/snippetsStore';

const store = useSnippetsStore();
function onInput(event: Event) {
    const target = event.target as HTMLTextAreaElement
    store.editActiveSnippet({ content: target.value });
}
</script>

<template>
    <div class="flex-1">
        <textarea :value="store.activeSnippet?.content" @input="onInput"
            class="w-full h-full border border-gray-300 rounded p-2 resize-none focus:outline-none focus:ring-2 focus:ring-blue-500"
            id="editorTextarea"
            name="snippet content"
            placeholder="Snippet content..."></textarea>
    </div>
</template>

<style scoped></style>