<script setup lang="ts">
import { ActiveSection } from '@shared/types';

interface Props {
    activeSection: ActiveSection
}
const props = defineProps<Props>();
const emit = defineEmits<{
    (e: "update:activeSection", value: Props["activeSection"]): void;
}>();

function setActive(section: Props["activeSection"]) {
    emit("update:activeSection", section);
}
</script>

<template>
    <aside class="w-[64px] bg-gray-900 text-white flex flex-col justify-between">
        <div class="flex flex-col items-center gap-4 py-4">
            <button class="w-10 h-10 rounded-lg hover:bg-gray-700 flex items-center justify-center"
                :class="activeSection === 'snippets' && 'bg-gray-700'" @click="setActive('snippets')">
                S
            </button>

            <button class="w-10 h-10 rounded-lg hover:bg-gray-700 flex items-center justify-center"
                :class="activeSection === 'other' && 'bg-gray-700'" @click="setActive('other')">
                O
            </button>
        </div>

        <div class="flex justify-center py-4 border-t border-gray-700">
            <button 
                class="w-10 h-10 rounded-lg hover:bg-gray-700 flex items-center justify-center"
                @click="setActive('settings')"
            >
                ⚙
            </button>
        </div>
    </aside>
</template>

<style scoped></style>