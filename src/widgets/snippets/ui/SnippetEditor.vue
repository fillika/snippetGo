<script setup lang="ts">
import EditorBody from './EditorBody.vue';
import EditorFooter from './EditorFooter.vue';
import EditorHeader from './EditorHeader.vue';
</script>

<template>
    <div class="flex flex-col h-full w-full p-1">
        <EditorHeader />
        <EditorBody />
        <EditorFooter />
    </div>
</template>

<style scoped></style>