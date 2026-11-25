import React from 'react';
import {
    Pressable,
    StyleSheet,
    Text,
    View,
    useWindowDimensions,
} from 'react-native';
import { useTranslation } from 'react-i18next';

import { WaselWordmark } from '../brand/WaselWordmark';
import { colors, fonts, fontSize, radius, space } from '../../theme/tokens';
import { SwipeHint } from './SwipeHint';

type Language = 'en' | 'ar';

type WelcomePageProps = {
    currentPage: number;
    selectedLanguage: Language;
    onLanguageChange: (language: Language) => void;
};

const WelcomePage = ({
                         currentPage,
                         selectedLanguage,
                         onLanguageChange,
                     }: WelcomePageProps) => {
    const { t } = useTranslation();
    const { width: screenWidth } = useWindowDimensions();

    const wordmarkWidth = Math.min(screenWidth - 40, 400);

    return (
        <View style={styles.page}>
            <View style={styles.logoContainer}>
                <WaselWordmark
                    width={wordmarkWidth}
                    textColor={colors.onPrimary}
                    routeColor={colors.onPrimary}
                />
            </View>

            <Text style={styles.title}>{t('onboarding.chooseLanguage')}</Text>

            <Text style={styles.subtitle}>
                {t('onboarding.changeLater')}
            </Text>

            <View style={styles.languageRow}>
                <Pressable
                    onPress={() => onLanguageChange('en')}
                    style={[
                        styles.languageButton,
                        selectedLanguage === 'en' && styles.selectedLanguageButton,
                    ]}
                >
                    <Text
                        style={[
                            styles.languageText,
                            selectedLanguage === 'en' && styles.selectedLanguageText,
                        ]}
                    >
                        English
                    </Text>
                </Pressable>

                <Pressable
                    onPress={() => onLanguageChange('ar')}
                    style={[
                        styles.languageButton,
                        selectedLanguage === 'ar' && styles.selectedLanguageButton,
                    ]}
                >
                    <Text
                        style={[
                            styles.languageText,
                            selectedLanguage === 'ar' && styles.selectedLanguageText,
                        ]}
                    >
                        العربية
                    </Text>
                </Pressable>
            </View>

            {currentPage === 0 && (
                <SwipeHint
                    pageIndex={0}
                    text={t('onboarding.swipe')}
                    tone="light"
                />
            )}
        </View>
    );
};

const styles = StyleSheet.create({
    page: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: space[5],
        backgroundColor: colors.primary,
    },

    logoContainer: {
        transform: [{ translateY: -50 }],
    },

    title: {
        marginTop: space[2],
        color: colors.onPrimary,
        fontFamily: fonts.bold,
        fontSize: fontSize.xl,
        textAlign: 'center',
    },

    subtitle: {
        marginTop: space[2],
        color: 'rgba(255, 255, 255, 0.7)',
        fontFamily: fonts.regular,
        fontSize: fontSize.sm,
        textAlign: 'center',
    },

    languageRow: {
        flexDirection: 'row',
        gap: space[3],
        marginTop: space[6],
    },

    languageButton: {
        minWidth: 130,
        paddingVertical: 14,
        paddingHorizontal: 22,
        alignItems: 'center',
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.5)',
        borderRadius: radius.lg,
    },

    selectedLanguageButton: {
        backgroundColor: colors.onPrimary,
        borderColor: colors.onPrimary,
    },

    languageText: {
        color: colors.onPrimary,
        fontFamily: fonts.medium,
        fontSize: fontSize.md,
    },

    selectedLanguageText: {
        color: colors.primary,
    },
});

export { WelcomePage };