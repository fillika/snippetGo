<script setup lang="ts">
import { ActiveSection } from '@shared/types';
import SidebarButton from './SidebarButton.vue';
import { useI18n } from 'vue-i18n'

const { t } = useI18n()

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
    <aside class="w-[56px] bg-gray-900 text-white flex flex-col justify-between">
        <div class="flex flex-col items-center gap-2 py-2">
            <SidebarButton :title="t('sidebar.snippets')" :active-section="activeSection" :is-active="activeSection === 'snippets'"
                @update:click="setActive('snippets')">
                <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24"
                    stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                        d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                </svg>
            </SidebarButton>

            <SidebarButton :title="t('sidebar.about')" :active-section="activeSection" :is-active="activeSection === 'about'"
                @update:click="setActive('about')">
                <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24"
                    stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                        d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
            </SidebarButton>
        </div>

        <div class="flex justify-center py-2 border-t border-gray-700">
            <SidebarButton :title="t('sidebar.settings')" :active-section="activeSection" :is-active="activeSection === 'settings'"
                @update:click="setActive('settings')">
                <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24"
                    stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                        d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                        d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
            </SidebarButton>
        </div>
    </aside>
</template>

<style scoped></style>