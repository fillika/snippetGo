<script setup lang="ts">
import { ActiveSection } from '@shared/types';
import SidebarButton from './SidebarButton.vue';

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
        <div class="flex flex-col items-center gap-2 py-2">
            <SidebarButton :active-section="activeSection" :is-active="activeSection === 'snippets'"
                @update:click="setActive('snippets')" text="S" />
            <SidebarButton :active-section="activeSection" :is-active="activeSection === 'other'"
                @update:click="setActive('other')" text="O" />
        </div>

        <div class="flex justify-center py-2 border-t border-gray-700">
            <SidebarButton :active-section="activeSection" :is-active="activeSection === 'settings'"
                @update:click="setActive('settings')" text="⚙" />
        </div>
    </aside>
</template>

<style scoped></style>