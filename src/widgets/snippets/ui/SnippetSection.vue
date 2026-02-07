<script setup lang="ts">
import VerticalDivider from '@shared/ui/VerticalDivider.vue';
import SnippetsList from './SnippetsList.vue';
import SnippetEditor from './SnippetEditor.vue';
</script>

<template>
    <div class="flex h-full">
        <SnippetsList />
        <VerticalDivider />
        <SnippetEditor />
    </div>
</template>

<style scoped></style>