<script setup lang="ts">
import { Teleport } from 'vue';
import { useToastsStore } from './toasts.store';
import ToastItem from './ToastItem.vue';

const toastStore = useToastsStore();
</script>

<template>
    <Teleport to="#toasts">
        <div class="fixed bottom-4 right-4 flex flex-col gap-2 z-50">
            <ToastItem v-for="toast in toastStore.stack" :key="toast.id" :toast="toast"
                @close="toastStore.remove(toast.id)" />
        </div>
    </Teleport>
</template>

<style scoped></style>