<script setup lang="ts">
import RowWrapper from './RowWrapper.vue';
import { useI18n } from 'vue-i18n'
import { setLanguage } from '../messages/setLanguage';
import { useToastsStore } from '@/shared/ui/toasts/toasts.store';
import { Langs } from '@/shared/types';

const { t, locale } = useI18n();

const languages = [
    {
        value: 'en',
        name: 'English'
    }, {
        value: 'ru',
        name: 'Русский'
    },
];

const toastStore = useToastsStore();

async function onSelectChange() {
    try {
        await setLanguage(locale.value as Langs);
    } catch (error) {
        toastStore.add({
            message: t('notifications.errors.changeLanguageFailed') + ": " + (error instanceof Error ? error.message : String(error)),
            type: "error",
        });
    }
}
</script>

<template>
    <RowWrapper>
        <div class="flex items-center content-between">
            <span class="text-sm text-gray-600">{{ t('settings.language.title') }}</span>
            <select v-model="locale" @change="onSelectChange"
                class="ml-auto border border-gray-300 rounded px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent cursor-pointer">
                <option v-for="({ value, name }) in languages" :value :key="value">{{ name }}</option>
            </select>
        </div>
    </RowWrapper>
</template>