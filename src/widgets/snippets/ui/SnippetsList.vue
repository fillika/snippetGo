<script setup lang="ts">
import SnippetsListItem from './SnippetsListItem.vue';
</script>

<template>
    <aside class="w-28 bg-gray-100 h-full flex flex-col overflow-y-auto">
        <ul class="flex flex-col gap-1 p-2">
            <SnippetsListItem :is-active="true" text="br" />
            <SnippetsListItem :is-active="false" text="hello" />
            <SnippetsListItem :is-active="false" text="msgpop" />
        </ul>
    </aside>
</template>

<style scoped></style>