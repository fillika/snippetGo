<script setup lang="ts">
defineProps<{
    isActive: boolean;
    name: string;
    keyProp: string;
}>();

const emit = defineEmits<{
    (e: "update:select"): void;
}>();

function onClick() {
    emit('update:select');
}
</script>

<template>
    <li @click="onClick"
        class="px-2 py-2 rounded hover:bg-gray-200 cursor-pointer flex items-center justify-between gap-2 min-w-0"
        :class="isActive && 'bg-gray-300'">
        <span class="truncate flex-[5]" :title="name">{{ name }}</span>
        <span class="truncate max-w-[30%] px-1.5 py-0.5 text-xs bg-gray-100 border border-gray-300 rounded"
            :title="keyProp">
            /{{ keyProp }}
        </span>
    </li>
</template>

<style scoped></style>