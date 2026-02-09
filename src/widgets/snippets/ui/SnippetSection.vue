<script setup lang="ts">
import VerticalDivider from '@shared/ui/VerticalDivider.vue';
import SnippetsList from './SnippetsList.vue';
import SnippetEditor from './SnippetEditor.vue';
import { useSnippetsStore } from '../model/snippetsStore';

const store = useSnippetsStore();
</script>

<template>
    <div class="flex h-full">
        <SnippetsList />
        <VerticalDivider />
        <div class="flex-1">
            <SnippetEditor v-if="store.activeSnippet !== null" />
            <div v-else class="flex items-center justify-center h-full text-gray-400 text-lg italic p-1">
                <p>
                    Выберите сниппет или создайте новый
                </p>
            </div>
        </div>
    </div>
</template>

<style scoped></style>