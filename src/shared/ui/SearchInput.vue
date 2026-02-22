<script setup lang="ts">
import { ref, watch } from 'vue';

const props = defineProps<{
    modelValue: string;
}>();

const emit = defineEmits<{
    (e: 'update:modelValue', value: string): void;
}>();

const inputValue = ref(props.modelValue);

let timeoutId: ReturnType<typeof setTimeout> | null = null;

watch(inputValue, (newValue) => {
    if (timeoutId) {
        clearTimeout(timeoutId);
    }
    timeoutId = setTimeout(() => {
        emit('update:modelValue', newValue);
    }, 100);
});
</script>

<template>
    <div class="relative flex-1">
        <input :value="inputValue" @input="inputValue = ($event.target as HTMLInputElement).value" type="text"
            placeholder="Search..." name="searchInput"
            class="w-full h-8 px-2 pr-8 text-sm border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-blue-500" />
        <svg xmlns="http://www.w3.org/2000/svg"
            class="h-4 w-4 text-gray-400 absolute right-2 top-[50%] translate-y-[-50%] flex-shrink-0" fill="none"
            viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
        </svg>
    </div>
</template>

<style scoped></style>
