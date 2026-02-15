<script setup lang="ts">
import { ActiveSection } from "@shared/types";
import { onMounted, ref } from "vue";
import Sidebar from "../../widgets/sidebar/ui/Sidebar.vue";
import MainSection from "../../widgets/main-section/ui/MainSection.vue";
import { MessageType } from "@/shared/types/messages";
import { useSnippetsStore } from "@/widgets/snippets/model/snippetsStore";
import ModalRoot from "@/shared/ui/modal/ModalRoot.vue";
import ToastsRoot from "@/shared/ui/toasts/ToastsRoot.vue";

const store = useSnippetsStore();
const activeSection = ref<ActiveSection>("snippets");

function updateActiveSection(section: ActiveSection) {
    activeSection.value = section;
};

onMounted(() => {
    chrome.runtime.sendMessage({ type: MessageType.GET_STORAGE }, (response) => {
        if (chrome.runtime.lastError) {
            console.error("Failed to get storage:", chrome.runtime.lastError);
            return;
        }
        if (response && response.success) {
            console.debug("Storage retrieved successfully:", response.payload);
            store.setStorage(response.payload);
        } else {
            console.error("Failed to get storage:", response.error);
        }
    });
});
</script>

<template>
    <div class="w-[420px] h-[500px] flex bg-gray-100 text-gray-800">
        <Sidebar @update:active-section="updateActiveSection" :active-section="activeSection" />
        <MainSection :active-section="activeSection" />
        <ModalRoot />
        <ToastsRoot />
    </div>
</template>
