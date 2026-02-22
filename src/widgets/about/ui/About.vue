<script setup lang="ts">
import { computed } from 'vue';
import { useI18n } from 'vue-i18n'
const { t } = useI18n()

const version = computed(() => {
    const manifest = chrome.runtime.getManifest();
    return manifest.version;
});
</script>

<template>
    <div class="p-3 max-w-2xl mx-auto space-y-6 overflow-y-auto h-full">
        <div>
            <h1 class="text-2xl font-bold text-gray-900">{{ t('about.title') }}</h1>
            <p class="text-sm text-gray-500 mt-1">{{ t('about.version') }} {{ version }}</p>
        </div>

        <section class="space-y-3">
            <p class="text-gray-700">
                {{ t('about.description.free') }}
                {{ t('about.description.storage') }}
            </p>

            <p class="text-gray-700">
                {{ t('about.description.limit') }}
                <span class="font-medium">{{ t('about.description.limitValue') }}</span>.
                {{ t('about.description.trackUsage') }}
            </p>
        </section>

        <section class="space-y-2">
            <h2 class="text-lg font-semibold text-gray-900">{{ t('about.howToUse.title') }}</h2>

            <p class="text-gray-700">
                {{ t('about.howToUse.create') }}
                <span class="inline-flex items-center px-2 py-0.5 bg-gray-100 text-gray-800 rounded text-sm">+</span>
                {{ t('about.howToUse.createOnTab') }}
            </p>

            <div class="bg-gray-50 p-3 rounded-md text-sm text-gray-600">
                {{ t('about.howToUse.commandNote') }}
            </div>

            <p class="text-gray-700">
                {{ t('about.howToUse.trigger') }}
                <span class="font-mono text-sm bg-gray-100 px-1">/</span>,
                {{ t('about.howToUse.triggerReplace') }}
            </p>

            <div class="bg-gray-50 p-3 rounded-md text-sm text-gray-600">
                <span class="font-medium">{{ t('about.howToUse.example.label') }}</span>
                {{ t('about.howToUse.example.text') }}
                <span class="font-mono">ext</span>
                {{ t('about.howToUse.example.and') }}
                <span class="font-mono">/ext</span>
                {{ t('about.howToUse.example.replace') }}
            </div>
        </section>

        <section class="space-y-2">
            <h2 class="text-lg font-semibold text-gray-900">{{ t('about.data.title') }}</h2>

            <p class="text-gray-700">
                {{ t('about.data.description') }}
            </p>

            <div class="bg-amber-50 border border-amber-200 rounded-lg p-3 flex gap-2">
                <svg class="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path>
                </svg>
                <p class="text-sm text-amber-800 font-medium">
                    {{ t('about.data.recommendation') }}
                </p>
            </div>
        </section>
    </div>
</template>