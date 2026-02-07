<script setup lang="ts">
import { ActiveSection } from "@shared/types";
import { ref } from "vue";
import Sidebar from "../../widgets/sidebar/ui/Sidebar.vue";
import MainSection from "../../widgets/main-section/ui/MainSection.vue";

const activeSection = ref<ActiveSection>("snippets");

function updateActiveSection(section: ActiveSection) {
    activeSection.value = section;
};
</script>

<template>
    <div class="w-[420px] h-[500px] flex bg-gray-100 text-gray-800">
        <Sidebar @update:active-section="updateActiveSection" :active-section="activeSection" />
        <MainSection :active-section="activeSection" />
    </div>
</template>
