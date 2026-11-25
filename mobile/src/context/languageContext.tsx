import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { Alert, I18nManager, Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Updates from 'expo-updates';
import i18n, { initI18n, languageToRTL } from '../i18n';
import { setLanguage as persistLanguage, type Language } from '../lib/storage';

type LanguageContextValue = {
    language: Language;
    isRTL: boolean;
    ready: boolean;
    setLanguage: (language: Language) => Promise<void>;
};

const LanguageContext = createContext<LanguageContextValue | null>(null);

const RTL_RELOAD_ATTEMPT_KEY = 'rtlReloadAttempt';

const reloadAttemptValue = (language: Language) => `${language}:${languageToRTL(language) ? 'rtl' : 'ltr'}`;

const showRestartAlert = () => {
    if (Platform.OS === 'web') return;

    Alert.alert(
        i18n.t('language.restartTitle'),
        i18n.t('language.restartMessage')
    );
};

const reloadOnceForDirection = async (language: Language) => {
    const attemptValue = reloadAttemptValue(language);
    const previousAttempt = await AsyncStorage.getItem(RTL_RELOAD_ATTEMPT_KEY);

    /*
     * RTL/LTR direction is native state.
     * I18nManager.forceRTL(...) only applies after a native restart/reload.
     *
     * Expo Go may reload JavaScript without applying the native RTL direction,
     * which can cause an infinite reload loop. This guard allows only one
     * reload attempt per selected language+direction. If Expo Go still does not
     * apply the direction after that, we stop reloading and ask the user to
     * close/reopen the app or test in a development build.
     */
    if (previousAttempt === attemptValue) {
        showRestartAlert();
        return;
    }

    await AsyncStorage.setItem(RTL_RELOAD_ATTEMPT_KEY, attemptValue);

    try {
        await Updates.reloadAsync();
    } catch {
        showRestartAlert();
    }
};

export function LanguageProvider({ children }: { children: React.ReactNode }) {
    const [language, setLanguageState] = useState<Language>('en');
    const [ready, setReady] = useState(false);

    useEffect(() => {
        let mounted = true;

        (async () => {
            const initialLanguage = await initI18n();
            const shouldBeRTL = languageToRTL(initialLanguage);

            if (!mounted) return;

            setLanguageState(initialLanguage);

            if (I18nManager.isRTL === shouldBeRTL) {
                await AsyncStorage.removeItem(RTL_RELOAD_ATTEMPT_KEY);
                setReady(true);
                return;
            }

            I18nManager.allowRTL(true);
            I18nManager.forceRTL(shouldBeRTL);

            setReady(true);
            await reloadOnceForDirection(initialLanguage);
        })();

        return () => {
            mounted = false;
        };
    }, []);

    const changeLanguage = async (nextLanguage: Language) => {
        if (nextLanguage === language) return;

        const shouldBeRTL = languageToRTL(nextLanguage);

        await persistLanguage(nextLanguage);
        await i18n.changeLanguage(nextLanguage);

        /*
         * Direction change requires a native reload.
         * Persist language first so the next launch can initialize i18n before UI renders.
         */
        I18nManager.allowRTL(true);
        I18nManager.forceRTL(shouldBeRTL);

        setLanguageState(nextLanguage);

        if (I18nManager.isRTL === shouldBeRTL) {
            await AsyncStorage.removeItem(RTL_RELOAD_ATTEMPT_KEY);
            return;
        }

        await reloadOnceForDirection(nextLanguage);
    };

    const value = useMemo(
        () => ({
            language,
            isRTL: languageToRTL(language),
            ready,
            setLanguage: changeLanguage,
        }),
        [language, ready]
    );

    return (
        <LanguageContext.Provider value={value}>
            {children}
        </LanguageContext.Provider>
    );
}

export function useLanguage() {
    const ctx = useContext(LanguageContext);
    if (!ctx) throw new Error('useLanguage must be used inside LanguageProvider');
    return ctx;
}