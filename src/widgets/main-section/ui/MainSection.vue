<script setup lang="ts">
import SettingsSection from '@/widgets/settings/ui/SettingsSection.vue';
import SnippetSection from '@/widgets/snippets/ui/SnippetSection.vue';
import { ActiveSection } from '@shared/types';

interface Props {
    activeSection: ActiveSection
}
const props = defineProps<Props>();
</script>

<template>
    <main class="flex-1 overflow-hidden p-1">
        <div class="h-full">
            <SnippetSection v-if="activeSection === 'snippets'" />
            <div v-if="activeSection === 'other'">
                <div class="text-lg font-semibold mb-4">
                    Other Section
                </div>
                <div class="bg-white rounded-xl shadow p-4">
                    Something else
                </div>
            </div>
            <SettingsSection v-if="activeSection === 'settings'" />
        </div>
    </main>
</template>

<style scoped></style>