<script setup lang="ts">
import SnippetsList from './SnippetsList.vue';
import SnippetEditor from './SnippetEditor.vue';
import { useSnippetsStore } from '../model/snippetsStore';
import EmptyState from './EmptyState.vue';
import { computed } from 'vue';

const store = useSnippetsStore();

const showEditor = computed(() => store.activeSnippet !== null);
</script>

<template>
    <div class="relative h-full overflow-hidden">
        <SnippetsList v-if="!showEditor" key="list" />
        <SnippetEditor v-if="showEditor" key="editor" />
        <EmptyState v-if="!showEditor && store.storage.order.length === 0" />
    </div>
</template>

<style scoped></style>