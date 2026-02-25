<script setup lang="ts">
import { ActiveSection } from "@shared/types";
import { onMounted, ref } from "vue";
import Sidebar from "../../widgets/sidebar/ui/Sidebar.vue";
import MainSection from "../../widgets/main-section/ui/MainSection.vue";
import { MessageType } from "@/shared/types/messages";
import { useSnippetsStore } from "@/widgets/snippets/model/snippetsStore";
import ModalRoot from "@/shared/ui/modal/ModalRoot.vue";
import ToastsRoot from "@/shared/ui/toasts/ToastsRoot.vue";
import { useToastsStore } from "@/shared/ui/toasts/toasts.store";
import { useI18n } from 'vue-i18n'
import { useUnsavedChanges } from "@/shared/lib/unsaved-changes/useUnsavedChanges";

const { confirmAndExecute } = useUnsavedChanges();
const { locale } = useI18n()

const store = useSnippetsStore();
const activeSection = ref<ActiveSection>("snippets");

function updateActiveSection(section: ActiveSection) {
    if (activeSection.value === section) return;

    confirmAndExecute(() => {
        store.clearActiveSnippet();
        activeSection.value = section;
    });
};

const toastStore = useToastsStore();

onMounted(() => {
    chrome.runtime.sendMessage({ type: MessageType.GET_STORAGE }, (response) => {
        if (chrome.runtime.lastError) {
            toastStore.add({
                message: "Failed to get storage:" + chrome.runtime.lastError.message,
                type: "error",
            });
            return;
        }
        if (response && response.success) {
            store.setStorage(response.payload);
            locale.value = response.payload.lang || 'ru';
        } else {
            toastStore.add({
                message: "Failed to get storage:" + response.error,
                type: "error",
            });
        }
    });
});
</script>

<template>
    <div class="w-[360px] h-[420px] flex bg-gray-100 text-gray-800">
        <Sidebar @update:active-section="updateActiveSection" :active-section="activeSection" />
        <MainSection :active-section="activeSection" />
        <ModalRoot />
        <ToastsRoot />
    </div>
</template>
