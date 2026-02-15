<script setup lang="ts">
import { Toast } from "@/shared/types/toast";
import { ref, onMounted } from "vue";

const props = defineProps<{ toast: Toast }>();
const emit = defineEmits<{ (e: "close"): void }>();

const isVisible = ref(false);
let closeTimeout: ReturnType<typeof setTimeout> | null = null;

onMounted(() => {
    isVisible.value = true;
    closeTimeout = setTimeout(() => close(), props.toast.duration ?? 3000);
});

function close() {
    isVisible.value = false;
    if (closeTimeout) {
        clearTimeout(closeTimeout);
    }
    setTimeout(() => emit("close"), 250);
}
</script>

<template>
    <Transition enter-from-class="opacity-0 translate-y-2" enter-active-class="transition-all duration-300"
        enter-to-class="opacity-100 translate-y-0" leave-from-class="opacity-100 translate-y-0"
        leave-active-class="transition-all duration-300" leave-to-class="opacity-0 translate-y-2">
        <div v-if="isVisible"
            class="flex justify-between items-start p-3 rounded shadow-lg max-w-xs w-full text-sm font-medium transition-transform duration-250"
            :class="[
                props.toast.type === 'success' ? 'bg-green-500 text-white' :
                    props.toast.type === 'error' ? 'bg-red-500 text-white' :
                        'bg-gray-800 text-white',
                isVisible ? 'translate-y-0 opacity-100' : 'translate-y-2 opacity-0'
            ]">
            <span class="pr-6">{{ toast.message }}</span>
            <button @click="close" class="text-white hover:text-gray-200 cursor-pointer font-bold">✕</button>
        </div>
    </Transition>
</template>