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
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';
import { useTranslation } from 'react-i18next';

import { WaselWordmark } from '../../components/brand/WaselWordmark';
import { colors, fonts, fontSize, radius, space } from '../../theme/tokens';
import { ApiError } from '../../api/client';
import { useAuth } from '../../context/authContext';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const Login = () => {
    const { t } = useTranslation();

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [fieldErrors, setFieldErrors] = useState<{ email?: string; password?: string }>({});

    const { login } = useAuth();

    const goBack = () => {
        if (router.canGoBack()) router.back();
        else router.replace('/(auth)');
    };

    const checkEmail = (value: string) =>
        EMAIL_RE.test(value.trim()) ? undefined : t('auth.errors.validEmail');

    const checkPassword = (value: string) =>
        value.length >= 8 ? undefined : t('auth.errors.passwordMin');

    const validateAll = (): boolean => {
        const next = {
            email: checkEmail(email),
            password: checkPassword(password),
        };

        setFieldErrors(next);

        return !next.email && !next.password;
    };

    const submit = async () => {
        setError(null);
        if (!validateAll()) return;

        setSubmitting(true);

        try {
            await login(email.trim().toLowerCase(), password);
            router.replace('/(tabs)/(home)');
        } catch (e) {
            if (e instanceof ApiError) {
                if (e.kind === 'unauthorized') {
                    setError(t('auth.errors.wrongCredentials'));
                } else if (e.kind === 'network') {
                    setError(t('auth.errors.network'));
                } else if (e.kind === 'rateLimited') {
                    setError(t('auth.errors.rateLimited'));
                } else {
                    setError(e.message);
                }
            } else {
                setError(t('auth.errors.generic'));
            }
        } finally {
            setSubmitting(false);
        }
    };

    const canSubmit = email.trim().length > 0 && password.length >= 8 && !submitting;

    return (
        <SafeAreaView style={styles.page} edges={['top', 'bottom']}>
            <StatusBar style="dark" />

            <KeyboardAvoidingView
                style={styles.flex}
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            >
                <ScrollView
                    contentContainerStyle={styles.scroll}
                    keyboardShouldPersistTaps="handled"
                    keyboardDismissMode="interactive"
                    showsVerticalScrollIndicator={false}
                >
                    <Pressable style={styles.back} onPress={goBack} hitSlop={12}>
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
                        <WaselWordmark width={220} textColor={colors.ink} routeColor={colors.primary} />
                    </View>

                    <Text style={styles.title}>{t('auth.welcomeBack')}</Text>
                    <Text style={styles.subtitle}>{t('auth.loginSubtitle')}</Text>

                    {error && (
                        <View style={styles.errorBanner}>
                            <Text style={styles.errorText}>{error}</Text>
                        </View>
                    )}

                    <View style={styles.form}>
                        <View style={styles.field}>
                            <Text style={styles.label}>{t('auth.email')}</Text>
                            <TextInput
                                style={[styles.input, fieldErrors.email && styles.inputError]}
                                value={email}
                                onChangeText={(text) => {
                                    setEmail(text);
                                    setFieldErrors((current) => ({ ...current, email: undefined }));
                                }}
                                onBlur={() => setFieldErrors((current) => ({ ...current, email: checkEmail(email) }))}
                                placeholder={t('auth.emailPlaceholder')}
                                placeholderTextColor={colors.muted}
                                keyboardType="email-address"
                                autoCapitalize="none"
                                autoComplete="email"
                                autoCorrect={false}
                                editable={!submitting}
                                textAlign="auto"
                            />
                            {fieldErrors.email && <Text style={styles.fieldError}>{fieldErrors.email}</Text>}
                        </View>

                        <View style={styles.field}>
                            <Text style={styles.label}>{t('auth.password')}</Text>
                            <View style={styles.passwordRow}>
                                <TextInput
                                    style={[styles.input, styles.passwordInput, fieldErrors.password && styles.inputError]}
                                    value={password}
                                    onChangeText={(text) => {
                                        setPassword(text);
                                        setFieldErrors((current) => ({ ...current, password: undefined }));
                                    }}
                                    onBlur={() => setFieldErrors((current) => ({ ...current, password: checkPassword(password) }))}
                                    placeholder={t('auth.passwordPlaceholder')}
                                    placeholderTextColor={colors.muted}
                                    secureTextEntry={!showPassword}
                                    autoCapitalize="none"
                                    autoComplete="password"
                                    editable={!submitting}
                                    textAlign="auto"
                                />

                                <Pressable
                                    style={styles.eye}
                                    onPress={() => setShowPassword((current) => !current)}
                                    hitSlop={8}
                                >
                                    <Text style={styles.eyeText}>
                                        {showPassword ? t('common.hide') : t('common.show')}
                                    </Text>
                                </Pressable>
                            </View>

                            {fieldErrors.password && <Text style={styles.fieldError}>{fieldErrors.password}</Text>}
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
                                <Text style={styles.submitText}>{t('auth.login')}</Text>
                            )}
                        </Pressable>
                    </View>

                    <View style={styles.footer}>
                        <Text style={styles.footerText}>{t('auth.newToWasel')}</Text>
                        <Pressable onPress={() => router.replace('/(auth)/register')} hitSlop={8}>
                            <Text style={styles.footerLink}>{t('auth.createAccount')}</Text>
                        </Pressable>
                    </View>
                </ScrollView>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    page: { flex: 1, backgroundColor: colors.bg },
    flex: { flex: 1 },

    scroll: {
        flexGrow: 1,
        paddingHorizontal: space[5],
        paddingTop: space[4],
        paddingBottom: 140,
    },

    back: {
        width: 40,
        height: 40,
        marginBottom: space[4],
        marginStart: -space[2],
        alignItems: 'center',
        justifyContent: 'center',
    },

    logo: { alignItems: 'center' },

    title: {
        marginTop: space[5],
        color: colors.ink,
        fontFamily: fonts.bold,
        fontSize: 28,
        textAlign: 'auto',
    },

    subtitle: {
        marginTop: space[2],
        color: colors.muted,
        fontFamily: fonts.regular,
        fontSize: fontSize.md,
        textAlign: 'auto',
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
        textAlign: 'auto',
    },

    form: { marginTop: space[5], gap: space[4] },
    field: { gap: space[2] },

    label: {
        color: colors.ink,
        fontFamily: fonts.medium,
        fontSize: fontSize.sm,
        textAlign: 'auto',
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

    inputError: { borderColor: colors.danger },

    fieldError: {
        color: colors.danger,
        fontFamily: fonts.regular,
        fontSize: fontSize.xs,
        textAlign: 'auto',
    },

    passwordRow: { justifyContent: 'center' },
    passwordInput: { paddingEnd: 72 },
    eye: { position: 'absolute', end: space[4], paddingVertical: space[2] },
    eyeText: { color: colors.primary, fontFamily: fonts.medium, fontSize: fontSize.sm },

    submit: {
        minHeight: 56,
        marginTop: space[2],
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: radius.md,
        backgroundColor: colors.primary,
    },

    submitDisabled: { opacity: 0.45 },
    submitText: { color: colors.onPrimary, fontFamily: fonts.bold, fontSize: fontSize.md },
    pressed: { opacity: 0.85 },

    footer: {
        marginTop: 'auto',
        paddingTop: space[6],
        flexDirection: 'row',
        justifyContent: 'center',
    },

    footerText: {
        color: colors.muted,
        fontFamily: fonts.regular,
        fontSize: fontSize.base,
        textAlign: 'auto',
    },

    footerLink: {
        color: colors.primary,
        fontFamily: fonts.bold,
        fontSize: fontSize.base,
        textAlign: 'auto',
    },
});

export default Login;