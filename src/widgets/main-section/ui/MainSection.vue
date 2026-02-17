<script setup lang="ts">
import About from '@/widgets/about/ui/About.vue';
import SettingsSection from '@/widgets/settings/ui/SettingsSection.vue';
import SnippetSection from '@/widgets/snippets/ui/SnippetSection.vue';
import { ActiveSection } from '@shared/types';
import { Component, computed } from 'vue';

interface Props {
    activeSection: ActiveSection
}
const props = defineProps<Props>();

const components: Record<ActiveSection, Component> = {
    snippets: SnippetSection,
    about: About,
    settings: SettingsSection
};
const currentComponent = computed(() => components[props.activeSection]);
</script>

<template>
    <main class="flex-1 overflow-hidden p-1">
        <div class="h-full">
            <component :is="currentComponent" />
        </div>
    </main>
</template>

<style scoped></style>