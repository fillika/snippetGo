<script setup lang="ts">
import VerticalDivider from '@shared/ui/VerticalDivider.vue';
import SnippetsList from './SnippetsList.vue';
import SnippetEditor from './SnippetEditor.vue';
import { useSnippetsStore } from '../model/snippetsStore';
import EmptyState from './EmptyState.vue';

const store = useSnippetsStore();
</script>

<template>
    <div class="flex h-full">
        <SnippetsList />
        <VerticalDivider />
        <div class="flex-1">
            <SnippetEditor v-if="store.activeSnippet !== null" />
            <EmptyState v-else />
        </div>
    </div>
</template>

<style scoped></style>