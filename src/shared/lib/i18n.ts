import ru from '../../locales/ru.json';
import en from '../../locales/en.json';
import { Langs } from '@/shared/types';

type MessageSchema = typeof ru;

const messages: Record<Langs, MessageSchema> = {
    ru,
    en,
};

export function createTranslator(locale: Langs = 'ru') {
    return function t(path: string): string {
        const keys = path.split('.');
        let obj: any = messages[locale];
        
        for (const key of keys) {
            if (obj && typeof obj === 'object' && key in obj) {
                obj = obj[key];
            } else {
                return path;
            }
        }
        
        return typeof obj === 'string' ? obj : path;
    };
}
