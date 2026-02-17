<script setup lang="ts">
import { ActiveSection } from '@shared/types';

defineProps<{
    activeSection: ActiveSection;
    isActive: boolean;
    title: string;
}>();

const emit = defineEmits<{
    (e: "update:click", value: void): void;
}>();

function onClick() {
    emit("update:click");
}
</script>

<template>
    <button :title="title"
        class="w-10 h-10 rounded-lg hover:bg-gray-700 flex items-center justify-center cursor-pointer"
        :class="isActive && 'bg-gray-700'" @click="onClick">
        <slot></slot>
    </button>
</template>

<style scoped></style>