import { createI18n } from 'vue-i18n'
import ru from '../../locales/ru.json';
import en from '../../locales/en.json';
import { Langs } from '@/shared/types';

type MessageSchema = typeof ru;

const i18n = createI18n<[MessageSchema], Langs>({
    legacy: false,
    locale: 'ru',
    fallbackLocale: 'ru',
    messages: {
        ru,
        en,
    },
})

export default i18n