<script setup lang="ts">
defineProps<{
    isActive: boolean;
    text: string;
}>();

const emit = defineEmits<{
    (e: "update:select", value: void): void;
}>();

function onClick() {
    emit('update:select');
}
</script>

<template>
    <li @click="onClick" class="px-2 py-1 rounded hover:bg-gray-200 cursor-pointer" :class="isActive && 'bg-gray-300'">
        {{ text }}
    </li>
</template>

<style scoped></style>