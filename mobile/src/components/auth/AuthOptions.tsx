import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useTranslation } from 'react-i18next';

import { colors, fonts, fontSize, radius, space } from '../../theme/tokens';

type AuthOptionsProps = {
    onGooglePress: () => void;
    onApplePress: () => void;
    onEmailPress: () => void;
    onGuestPress?: () => void; // omit to hide (e.g. at the checkout wall)
};

const AuthOptions = ({
                         onGooglePress,
                         onApplePress,
                         onEmailPress,
                         onGuestPress,
                     }: AuthOptionsProps) => {
    const { t } = useTranslation();

    return (
        <View style={styles.actions}>
            <Pressable
                style={({ pressed }) => [styles.oauthButton, pressed && styles.pressed]}
                onPress={onGooglePress}
            >
                <Text style={styles.oauthIcon}>G</Text>
                <Text style={styles.oauthText}>{t('auth.continueGoogle')}</Text>
            </Pressable>

            <Pressable
                style={({ pressed }) => [styles.oauthButton, styles.appleButton, pressed && styles.pressed]}
                onPress={onApplePress}
            >
                <Text style={[styles.oauthIcon, styles.appleText]}></Text>
                <Text style={[styles.oauthText, styles.appleText]}>{t('auth.continueApple')}</Text>
            </Pressable>

            <View style={styles.dividerRow}>
                <View style={styles.divider} />
                <Text style={styles.dividerText}>{t('common.or')}</Text>
                <View style={styles.divider} />
            </View>

            <Pressable
                style={({ pressed }) => [styles.emailButton, pressed && styles.pressed]}
                onPress={onEmailPress}
            >
                <Text style={styles.emailButtonText}>{t('auth.continueEmail')}</Text>
            </Pressable>

            {onGuestPress && (
                <Pressable style={styles.guestButton} onPress={onGuestPress} hitSlop={12}>
                    <Text style={styles.guestText}>{t('auth.continueGuest')}</Text>
                </Pressable>
            )}
        </View>
    );
};

const styles = StyleSheet.create({
    actions: { gap: space[3], marginTop: space[6] },

    oauthButton: {
        minHeight: 56,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 1,
        borderColor: colors.border,
        borderRadius: radius.lg,
        backgroundColor: colors.surface,
    },

    // Apple's brand rules require their button in black — NOT a Wasel color.
    appleButton: { borderColor: '#111111', backgroundColor: '#111111' },

    oauthIcon: {
        position: 'absolute',
        start: 20,
        color: colors.ink,
        fontFamily: fonts.bold,
        fontSize: 20,
    },

    oauthText: { color: colors.ink, fontFamily: fonts.medium, fontSize: fontSize.md },

    appleText: { color: '#FFFFFF' },

    dividerRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: space[3],
        marginVertical: space[2],
    },

    divider: { flex: 1, height: 1, backgroundColor: colors.border },

    dividerText: { color: colors.muted, fontFamily: fonts.regular, fontSize: fontSize.sm },

    emailButton: {
        minHeight: 56,
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: radius.lg,
        backgroundColor: colors.primary,
    },

    emailButtonText: { color: colors.onPrimary, fontFamily: fonts.bold, fontSize: fontSize.md },

    guestButton: { minHeight: 50, alignItems: 'center', justifyContent: 'center' },

    guestText: { color: colors.primary, fontFamily: fonts.medium, fontSize: fontSize.md },

    pressed: { opacity: 0.85 },
});

export { AuthOptions };