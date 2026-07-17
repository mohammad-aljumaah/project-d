import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

import { WaselWordmark } from '../../components/brand/WaselWordmark';
import { AuthOptions } from '../../components/auth/AuthOptions';
import { colors, fonts, fontSize, space } from '../../theme/tokens';

const AuthChoice = () => {
    return (
        <View style={styles.page}>
            <StatusBar style="dark" />

            <View style={styles.logo}>
                <WaselWordmark
                    width={220}
                    textColor={colors.ink}
                    routeColor={colors.primary}
                />
            </View>

            <Text style={styles.title}>Let's get you started</Text>
            <Text style={styles.subtitle}>Sign in to save your orders and track deliveries</Text>

            <AuthOptions
                onGooglePress={() => console.log('Google OAuth')}
                onApplePress={() => console.log('Apple OAuth')}
                onEmailPress={() => router.push('/(auth)/login')}
                onGuestPress={() => router.replace('/(home)')}
            />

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
    title: { marginTop: space[6], color: colors.ink, fontFamily: fonts.bold, fontSize: 28 },
    subtitle: {
        marginTop: space[2],
        color: colors.muted,
        fontFamily: fonts.regular,
        fontSize: fontSize.md,
        lineHeight: 23,
    },
    terms: {
        marginTop: space[6],
        color: colors.muted,
        fontFamily: fonts.regular,
        fontSize: fontSize.xs,
        lineHeight: 18,
        textAlign: 'center',
    },
});

export default AuthChoice;