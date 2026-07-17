import React, { useState } from 'react';
import {
    KeyboardAvoidingView,
    Platform,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    View,
    ActivityIndicator,
} from 'react-native';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import Svg, { Path } from 'react-native-svg';

import { WaselWordmark } from '../../components/brand/WaselWordmark';
import { colors, fonts, fontSize, radius, space } from '../../theme/tokens';

const Login = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const canSubmit = email.trim().length > 0 && password.length >= 8 && !submitting;

    const goBack = () => {
        if (router.canGoBack()) {
            router.back();
        } else {
            router.replace('/(onboarding)');
        }
    };

    const submit = async () => {
        setError(null);
        setSubmitting(true);
        try {
            // TODO: api.auth.login({ email, password }) → store tokens
            await new Promise((r) => setTimeout(r, 800)); // placeholder
            goBack();
        } catch {
            setError('Invalid email or password');
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <View style={styles.page}>
            <StatusBar style="dark" />

            <KeyboardAvoidingView
                style={styles.flex}
                behavior={Platform.OS === 'ios' ? 'padding' : undefined}
            >
                <ScrollView
                    contentContainerStyle={styles.scroll}
                    keyboardShouldPersistTaps="handled"
                    showsVerticalScrollIndicator={false}
                >
                    <Pressable style={styles.back} onPress={() => router.back()} hitSlop={12}>
                        <Svg width={22} height={22} viewBox="0 0 24 24">
                            <Path
                                d="M15 5 L8 12 L15 19"
                                fill="none"
                                stroke={colors.ink}
                                strokeWidth={2}
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            />
                        </Svg>
                    </Pressable>

                    <View style={styles.logo}>
                        <WaselWordmark
                            width={220}
                            textColor={colors.ink}
                            routeColor={colors.primary}
                        />
                    </View>

                    <Text style={styles.title}>Welcome back</Text>
                    <Text style={styles.subtitle}>Log in to pick up where you left off</Text>

                    {error && (
                        <View style={styles.errorBanner}>
                            <Text style={styles.errorText}>{error}</Text>
                        </View>
                    )}

                    <View style={styles.form}>
                        <View style={styles.field}>
                            <Text style={styles.label}>Email</Text>
                            <TextInput
                                style={styles.input}
                                value={email}
                                onChangeText={setEmail}
                                placeholder="you@example.com"
                                placeholderTextColor={colors.muted}
                                keyboardType="email-address"
                                autoCapitalize="none"
                                autoComplete="email"
                                autoCorrect={false}
                                editable={!submitting}
                            />
                        </View>

                        <View style={styles.field}>
                            <Text style={styles.label}>Password</Text>
                            <View style={styles.passwordRow}>
                                <TextInput
                                    style={[styles.input, styles.passwordInput]}
                                    value={password}
                                    onChangeText={setPassword}
                                    placeholder="••••••••"
                                    placeholderTextColor={colors.muted}
                                    secureTextEntry={!showPassword}
                                    autoCapitalize="none"
                                    autoComplete="password"
                                    editable={!submitting}
                                />
                                <Pressable
                                    style={styles.eye}
                                    onPress={() => setShowPassword((s) => !s)}
                                    hitSlop={8}
                                >
                                    <Text style={styles.eyeText}>
                                        {showPassword ? 'Hide' : 'Show'}
                                    </Text>
                                </Pressable>
                            </View>
                        </View>

                        <Pressable
                            style={({ pressed }) => [
                                styles.submit,
                                !canSubmit && styles.submitDisabled,
                                pressed && canSubmit && styles.pressed,
                            ]}
                            onPress={submit}
                            disabled={!canSubmit}
                        >
                            {submitting ? (
                                <ActivityIndicator color={colors.onPrimary} />
                            ) : (
                                <Text style={styles.submitText}>Log in</Text>
                            )}
                        </Pressable>
                    </View>

                    <View style={styles.footer}>
                        <Text style={styles.footerText}>New to Wasel? </Text>
                        <Pressable onPress={() => router.replace('/(auth)/register')} hitSlop={8}>
                            <Text style={styles.footerLink}>Create an account</Text>
                        </Pressable>
                    </View>
                </ScrollView>
            </KeyboardAvoidingView>
        </View>
    );
};

const styles = StyleSheet.create({
    page: { flex: 1, backgroundColor: colors.bg },
    flex: { flex: 1 },

    scroll: {
        flexGrow: 1,
        paddingHorizontal: space[5],
        paddingTop: 72,
        paddingBottom: space[6],
    },

    back: {
        width: 40,
        height: 40,
        marginBottom: space[4],
        marginStart: -space[2],
        alignItems: 'center',
        justifyContent: 'center',
    },

    logo: {
        alignItems: 'center',
    },

    title: {
        marginTop: space[5],
        color: colors.ink,
        fontFamily: fonts.bold,
        fontSize: 28,
    },

    subtitle: {
        marginTop: space[2],
        color: colors.muted,
        fontFamily: fonts.regular,
        fontSize: fontSize.md,
    },

    errorBanner: {
        marginTop: space[4],
        padding: space[3],
        borderRadius: radius.md,
        backgroundColor: colors.dangerSoft,
        borderWidth: 1,
        borderColor: colors.danger,
    },

    errorText: {
        color: colors.danger,
        fontFamily: fonts.medium,
        fontSize: fontSize.sm,
    },

    form: {
        marginTop: space[5],
        gap: space[4],
    },

    field: { gap: space[2] },

    label: {
        color: colors.ink,
        fontFamily: fonts.medium,
        fontSize: fontSize.sm,
    },

    input: {
        minHeight: 54,
        paddingHorizontal: space[4],
        borderRadius: radius.md,
        borderWidth: 1,
        borderColor: colors.border,
        backgroundColor: colors.surface,
        color: colors.ink,
        fontFamily: fonts.regular,
        fontSize: fontSize.md,
    },

    passwordRow: { justifyContent: 'center' },

    passwordInput: { paddingEnd: 72 },

    eye: {
        position: 'absolute',
        end: space[4],
        paddingVertical: space[2],
    },

    eyeText: {
        color: colors.primary,
        fontFamily: fonts.medium,
        fontSize: fontSize.sm,
    },

    submit: {
        minHeight: 56,
        marginTop: space[2],
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: radius.md,
        backgroundColor: colors.primary,
    },

    submitDisabled: { opacity: 0.45 },

    submitText: {
        color: colors.onPrimary,
        fontFamily: fonts.bold,
        fontSize: fontSize.md,
    },

    pressed: { opacity: 0.85 },

    footer: {
        marginTop: 'auto',
        marginBottom: space[6],
        paddingTop: space[6],
        flexDirection: 'row',
        justifyContent: 'center',
    },

    footerText: {
        color: colors.muted,
        fontFamily: fonts.regular,
        fontSize: fontSize.base,
    },

    footerLink: {
        color: colors.primary,
        fontFamily: fonts.bold,
        fontSize: fontSize.base,
    },
});

export default Login;