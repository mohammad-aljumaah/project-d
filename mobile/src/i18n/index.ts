import i18n from 'i18next';
import * as Localization from 'expo-localization';
import { I18nManager } from 'react-native';
import { initReactI18next } from 'react-i18next';

import { getLanguage, type Language } from '../lib/storage';

import en from './locales/en.json';
import ar from './locales/ar.json';

export const resources = {
    en: { translation: en },
    ar: { translation: ar },
} as const;

export const isLanguage = (value: string | null | undefined): value is Language =>
    value === 'en' || value === 'ar';

export const languageToRTL = (language: Language) => language === 'ar';

export const getDeviceLanguage = (): Language => {
    const locales = Localization.getLocales();
    const code = locales[0]?.languageCode?.toLowerCase();

    return code === 'ar' ? 'ar' : 'en';
};

export const getInitialLanguage = async (): Promise<Language> => {
    const stored = await getLanguage();
    if (stored) return stored;

    return getDeviceLanguage();
};

export const initI18n = async () => {
    const language = await getInitialLanguage();
    const shouldBeRTL = languageToRTL(language);

    /*
     * RTL is a native layout flag in React Native.
     * I18nManager.forceRTL(...) only affects the next app start, not the current render.
     * We still call it before i18n initialization so the next native restart has the
     * correct persisted direction as early as possible.
     */
    I18nManager.allowRTL(true);
    I18nManager.forceRTL(shouldBeRTL);

    if (!i18n.isInitialized) {
        await i18n
            .use(initReactI18next)
            .init({
                compatibilityJSON: 'v4',
                resources,
                lng: language,
                fallbackLng: 'en',
                interpolation: {
                    escapeValue: false,
                },
                react: {
                    useSuspense: false,
                },
            });
    } else {
        await i18n.changeLanguage(language);
    }

    return language;
};

export default i18n;