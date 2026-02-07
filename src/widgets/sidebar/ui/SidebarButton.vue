<script setup lang="ts">
import { ActiveSection } from '@shared/types';

defineProps<{
    activeSection: ActiveSection;
    isActive: boolean;
    text: string;
}>();

const emit = defineEmits<{
    (e: "update:click", value: void): void;
}>();

function onClick() {
    emit("update:click");
}
</script>

<template>
    <button class="w-12 h-12 rounded-lg hover:bg-gray-700 flex items-center justify-center cursor-pointer"
        :class="isActive && 'bg-gray-700'" @click="onClick">
        {{ text }}
    </button>
</template>

<style scoped></style>