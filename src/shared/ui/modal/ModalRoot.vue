<script setup lang="ts">
import { onMounted, onBeforeUnmount, Teleport } from 'vue';
import { useModalStore } from './modal.store';

const modalStore = useModalStore();
function onEsc(event: KeyboardEvent) {
    if (event.key !== 'Escape') {
        return;
    }
    if (modalStore.topModal && modalStore.topModal.closeOnEscape) {
        modalStore.close();
    }
}

onMounted(() => {
    window.addEventListener('keydown', onEsc);
});

onBeforeUnmount(() => {
    window.removeEventListener('keydown', onEsc);
});
</script>

<template>
    <Teleport to="#modal">
        <div v-if="modalStore.isOpen">
            <div v-for="(modal, idx) in modalStore.stask" :key="modal.id"
                class="fixed inset-0 flex items-center justify-center" :style="{ zIndex: 50 + idx }">

                <div class="absolute inset-0 bg-black/40 backdrop-blur-sm"
                    @click="modal.closeOnBackdropClick && modalStore.closeById(modal.id)">
                </div>

                <div class="relative bg-white rounded-xl shadow-xl w-[420px] max-w-[90%] overflow-auto p-4 flex flex-col gap-4">
                    <h2 class="text-lg font-semibold">
                        {{ modal.title }}
                    </h2>

                    <div v-if="modal.message" class="text-sm text-gray-600">
                        {{ modal.message }}
                    </div>

                    <div class="flex justify-end gap-2 mt-4">
                        <button v-for="(action, idx) in modal.actions" :key="idx"
                            class="px-3 py-1.5 rounded text-sm font-medium cursor-pointer" :class="{
                                'bg-blue-600 text-white hover:bg-blue-700': action.variant === 'primary',
                                'bg-red-600 text-white hover:bg-red-700': action.variant === 'danger',
                                'bg-gray-200 text-gray-800 hover:bg-gray-300': !action.variant || action.variant === 'secondary',
                            }" @click="action.handler && action.handler()">
                            {{ action.label }}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    </Teleport>
</template>

<style scoped></style>
