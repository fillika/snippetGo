<script setup lang="ts">
import { computed } from 'vue';

const version = computed(() => {
    const manifest = chrome.runtime.getManifest();
    return manifest.version;
});
</script>

<template>
    <div class="p-6 max-w-2xl mx-auto space-y-6 overflow-y-auto h-full">
        <div>
            <h1 class="text-2xl font-bold text-gray-900">О расширении</h1>
            <p class="text-sm text-gray-500 mt-1">Версия {{ version }}</p>
        </div>

        <section class="space-y-3">
            <p class="text-gray-700">
                Бесплатное расширение без рекламы.
                Все данные хранятся локально в вашем браузере. Если включена синхронизация Chrome, настройки могут
                синхронизироваться между устройствами через ваш Google-аккаунт.
            </p>

            <p class="text-gray-700">
                Максимальный размер хранилища — <span class="font-medium">100 КБ</span>.
                Текущее использование можно отследить в настройках.
            </p>
        </section>

        <section class="space-y-2">
            <h2 class="text-lg font-semibold text-gray-900">Как использовать</h2>

            <p class="text-gray-700">
                Нажмите <span
                    class="inline-flex items-center px-2 py-0.5 bg-gray-100 text-gray-800 rounded text-sm">+</span>
                на вкладке "Сниппеты" и создайте новый сниппет.
            <div class="bg-gray-50 p-3 rounded-md text-sm text-gray-600">
                Команда (триггер) должна быть уникальной и не содержать символ /
            </div>
            </p>

            <p class="text-gray-700">
                При вводе команды, начинающейся с <span class="font-mono text-sm bg-gray-100 px-1">/</span>,
                она автоматически заменится на содержимое сниппета.
            </p>

            <div class="bg-gray-50 p-3 rounded-md text-sm text-gray-600">
                <span class="font-medium">Пример:</span> создайте сниппет с командой
                <span class="font-mono">ext</span> и при вводе
                <span class="font-mono">/ext</span> текст заменится на ваш шаблон.
            </div>
        </section>

        <section class="space-y-2">
            <h2 class="text-lg font-semibold text-gray-900">Ваши данные</h2>

            <p class="text-gray-700">
                В настройках доступен экспорт/импорт всех сниппетов в JSON.
                Сохраняйте резервные копии локально на своем устройстве.
            </p>
        </section>
    </div>
</template>

<style scoped></style>