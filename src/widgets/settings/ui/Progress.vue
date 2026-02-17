<script setup lang="ts">
import { computed } from 'vue';
import { useSnippetsStore } from '@/widgets/snippets/model/snippetsStore';
import RowWrapper from './RowWrapper.vue';
import { useI18n } from 'vue-i18n'

const { t } = useI18n()

const oneKb = 1024;
const maxByte = 99 * oneKb;
const store = useSnippetsStore();
const currentSize = computed(() => new Blob([JSON.stringify(store.storage)]).size);
const percentage = computed(() => ((currentSize.value / maxByte) * 100).toFixed(2));
</script>

<template>
    <RowWrapper>
        <span class="text-xs text-gray-600/59">{{ t('settings.usage.title') }}:</span>
        <div class="flex items-center gap-2">
            <progress
                class="w-full h-2 rounded-full [&::-webkit-progress-bar]:bg-gray-200 [&::-webkit-progress-value]:bg-blue-500 [&::-moz-progress-bar]:bg-blue-500"
                :value="currentSize" :max="maxByte" />
            <span class="text-sm text-gray-600 min-w-[45px] text-right">{{ percentage }}%</span>
        </div>
    </RowWrapper>
</template>

<style scoped></style>