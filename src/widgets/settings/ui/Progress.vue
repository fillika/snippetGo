<script setup lang="ts">
import { computed } from 'vue';
import { useSnippetsStore } from '@/widgets/snippets/model/snippetsStore';
import RowWrapper from './RowWrapper.vue';
import { useI18n } from 'vue-i18n'
import { STORAGE_MAX_SIZE_BYTES } from '@/shared/lib/storage/constants';
import { getStorageSizeBytes } from '@/shared/lib/storage/storage.utils';

const { t } = useI18n()

const store = useSnippetsStore();
const currentSize = computed(() => getStorageSizeBytes(store.storage));
const percentage = computed(() => ((currentSize.value / STORAGE_MAX_SIZE_BYTES) * 100).toFixed(2));
</script>

<template>
    <RowWrapper>
        <span class="text-xs text-gray-600/59">{{ t('settings.usage.title') }}:</span>
        <div class="flex items-center gap-2">
            <progress
                class="w-full h-2 rounded-full [&::-webkit-progress-bar]:bg-gray-200 [&::-webkit-progress-value]:bg-blue-500 [&::-moz-progress-bar]:bg-blue-500"
                :value="currentSize" :max="STORAGE_MAX_SIZE_BYTES" />
            <span class="text-sm text-gray-600 min-w-[45px] text-right">{{ percentage }}%</span>
        </div>
    </RowWrapper>
</template>

<style scoped></style>