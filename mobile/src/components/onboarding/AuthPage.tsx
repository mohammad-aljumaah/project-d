import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { WaselWordmark } from '../brand/WaselWordmark';
import { colors, fonts, fontSize, radius, space } from '../../theme/tokens';

type AuthPageProps = {
    onGooglePress: () => void;
    onApplePress: () => void;
    onEmailPress: () => void;
    onGuestPress: () => void;
};

const AuthPage = ({
                      onGooglePress,
                      onApplePress,
                      onEmailPress,
                      onGuestPress,
                  }: AuthPageProps) => {
    return (
        <View style={styles.page}>
            <View style={styles.logo}>
                <WaselWordmark
                    width={220}
                    textColor={colors.ink}
                    routeColor={colors.primary}
                />
            </View>

            <Text style={styles.title}>Let's get you started</Text>

            <Text style={styles.subtitle}>
                Sign in to save your orders and track deliveries
            </Text>

            <View style={styles.actions}>
                <Pressable
                    style={({ pressed }) => [styles.oauthButton, pressed && styles.pressed]}
                    onPress={onGooglePress}
                >
                    <Text style={styles.oauthIcon}>G</Text>
                    <Text style={styles.oauthText}>Continue with Google</Text>
                </Pressable>

                <Pressable
                    style={({ pressed }) => [styles.oauthButton, styles.appleButton, pressed && styles.pressed]}
                    onPress={onApplePress}
                >
                    <Text style={[styles.oauthIcon, styles.appleText]}></Text>
                    <Text style={[styles.oauthText, styles.appleText]}>
                        Continue with Apple
                    </Text>
                </Pressable>

                <View style={styles.dividerRow}>
                    <View style={styles.divider} />
                    <Text style={styles.dividerText}>or</Text>
                    <View style={styles.divider} />
                </View>

                <Pressable
                    style={({ pressed }) => [styles.emailButton, pressed && styles.pressed]}
                    onPress={onEmailPress}
                >
                    <Text style={styles.emailButtonText}>Continue with email</Text>
                </Pressable>

                <Pressable style={styles.guestButton} onPress={onGuestPress} hitSlop={12}>
                    <Text style={styles.guestText}>Continue as guest</Text>
                </Pressable>
            </View>

            <Text style={styles.terms}>
                By continuing, you agree to our Terms and Privacy Policy
            </Text>
        </View>
    );
};

const styles = StyleSheet.create({
    page: {
        flex: 1,
        justifyContent: 'center',
        paddingHorizontal: space[5],
        backgroundColor: colors.bg,
    },

    logo: {
        alignItems: 'center',
        marginBottom: space[6],
    },

    title: {
        marginTop: space[6],
        color: colors.ink,
        fontFamily: fonts.bold,
        fontSize: 28,
    },

    subtitle: {
        marginTop: space[2],
        color: colors.muted,
        fontFamily: fonts.regular,
        fontSize: fontSize.md,
        lineHeight: 23,
    },

    actions: {
        gap: space[3],
        marginTop: space[6],
    },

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
    appleButton: {
        borderColor: '#111111',
        backgroundColor: '#111111',
    },

    oauthIcon: {
        position: 'absolute',
        left: 20,
        color: colors.ink,
        fontFamily: fonts.bold,
        fontSize: 20,
    },

    oauthText: {
        color: colors.ink,
        fontFamily: fonts.medium,
        fontSize: fontSize.md,
    },

    appleText: {
        color: '#FFFFFF', // on Apple's black — part of the same exception
    },

    dividerRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: space[3],
        marginVertical: space[2],
    },

    divider: {
        flex: 1,
        height: 1,
        backgroundColor: colors.border,
    },

    dividerText: {
        color: colors.muted,
        fontFamily: fonts.regular,
        fontSize: fontSize.sm,
    },

    emailButton: {
        minHeight: 56,
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: radius.lg,
        backgroundColor: colors.primary,
    },

    emailButtonText: {
        color: colors.onPrimary,
        fontFamily: fonts.bold,
        fontSize: fontSize.md,
    },

    guestButton: {
        minHeight: 50,
        alignItems: 'center',
        justifyContent: 'center',
    },

    guestText: {
        color: colors.primary,
        fontFamily: fonts.medium,
        fontSize: fontSize.md,
    },

    terms: {
        marginTop: space[6],
        color: colors.muted,
        fontFamily: fonts.regular,
        fontSize: fontSize.xs,
        lineHeight: 18,
        textAlign: 'center',
    },

    pressed: {
        opacity: 0.85,
    },
});

export { AuthPage };