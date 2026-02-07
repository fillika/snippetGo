<script setup lang="ts">
import { ActiveSection } from '@shared/types';

interface Props {
    activeSection: ActiveSection
}
const props = defineProps<Props>();
</script>

<template>
    <main class="flex-1 p-4 overflow-hidden">
        <div v-if="activeSection === 'snippets'" class="h-full">
            <div class="text-lg font-semibold mb-4">
                Snippets
            </div>
            <div class="bg-white rounded-xl shadow p-4 h-[calc(100%-2rem)]">
                Placeholder for snippets UI
            </div>
        </div>

        <div v-if="activeSection === 'other'" class="h-full">
            <div class="text-lg font-semibold mb-4">
                Other Section
            </div>
            <div class="bg-white rounded-xl shadow p-4">
                Something else
            </div>
        </div>

        <div v-if="activeSection === 'settings'" class="h-full">
            <div class="text-lg font-semibold mb-4">
                Settings
            </div>
            <div class="bg-white rounded-xl shadow p-4">
                Something else
            </div>
        </div>
    </main>
</template>

<style scoped></style>