import React, { useState } from 'react';
import {
    ActivityIndicator,
    KeyboardAvoidingView,
    Platform,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    View,
} from 'react-native';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';
import { useTranslation } from 'react-i18next';

import { WaselWordmark } from '../../components/brand/WaselWordmark';
import { colors, fonts, fontSize, radius, space } from '../../theme/tokens';
import { useAuth } from '../../context/authContext';
import { ApiError } from '../../api/client';

type FieldErrors = {
    email?: string;
    firstName?: string;
    lastName?: string;
    phone?: string;
    password?: string;
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const Register = () => {
    const { t } = useTranslation();

    const [email, setEmail] = useState('');
    const [firstName, setFirstName] = useState('');
    const [lastName, setLastName] = useState('');
    const [phone, setPhone] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);

    const [submitting, setSubmitting] = useState(false);
    const [errors, setErrors] = useState<FieldErrors>({});
    const [banner, setBanner] = useState<string | null>(null);

    const { register } = useAuth();

    const goBack = () => {
        if (router.canGoBack()) router.back();
        else router.replace('/(auth)');
    };

    const checkField = (field: keyof FieldErrors, value: string): string | undefined => {
        switch (field) {
            case 'email':
                return EMAIL_RE.test(value.trim()) ? undefined : t('auth.errors.validEmail');
            case 'firstName':
                return value.trim().length >= 2 ? undefined : t('auth.errors.nameMin');
            case 'lastName':
                return value.trim().length >= 2 ? undefined : t('auth.errors.nameMin');
            case 'phone':
                return value.length === 8 ? undefined : t('auth.errors.phone');
            case 'password':
                return value.length >= 8 ? undefined : t('auth.errors.passwordMin');
        }
    };

    const validateField = (field: keyof FieldErrors, value: string) => {
        setErrors((current) => ({ ...current, [field]: checkField(field, value) }));
    };

    const clearError = (field: keyof FieldErrors) => {
        setErrors((current) => ({ ...current, [field]: undefined }));
    };

    const validateAll = (): boolean => {
        const next: FieldErrors = {
            email: checkField('email', email),
            firstName: checkField('firstName', firstName),
            lastName: checkField('lastName', lastName),
            phone: checkField('phone', phone),
            password: checkField('password', password),
        };

        setErrors(next);

        return Object.values(next).every((value) => value === undefined);
    };

    const submit = async () => {
        setBanner(null);
        if (!validateAll()) return;

        setSubmitting(true);

        try {
            await register({
                email: email.trim().toLowerCase(),
                first_name: firstName.trim(),
                last_name: lastName.trim(),
                phone_number: `+965${phone}`,
                password,
            });

            router.replace('/(tabs)/(home)');
        } catch (e) {
            setBanner(e instanceof ApiError ? e.message : t('auth.errors.generic'));
        } finally {
            setSubmitting(false);
        }
    };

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
                        <WaselWordmark width={200} textColor={colors.ink} routeColor={colors.primary} />
                    </View>

                    <Text style={styles.title}>{t('auth.createAccountTitle')}</Text>
                    <Text style={styles.subtitle}>{t('auth.createAccountSubtitle')}</Text>

                    {banner && (
                        <View style={styles.errorBanner}>
                            <Text style={styles.bannerText}>{banner}</Text>
                        </View>
                    )}

                    <View style={styles.form}>
                        <View style={styles.nameRow}>
                            <View style={[styles.field, styles.flex]}>
                                <Text style={styles.label}>{t('auth.firstName')}</Text>
                                <TextInput
                                    style={[styles.input, errors.firstName && styles.inputError]}
                                    value={firstName}
                                    onChangeText={(text) => {
                                        setFirstName(text);
                                        clearError('firstName');
                                    }}
                                    onBlur={() => validateField('firstName', firstName)}
                                    placeholder={t('auth.firstNamePlaceholder')}
                                    placeholderTextColor={colors.muted}
                                    autoComplete="given-name"
                                    editable={!submitting}
                                    textAlign="auto"
                                />
                                {errors.firstName && <Text style={styles.fieldError}>{errors.firstName}</Text>}
                            </View>

                            <View style={[styles.field, styles.flex]}>
                                <Text style={styles.label}>{t('auth.lastName')}</Text>
                                <TextInput
                                    style={[styles.input, errors.lastName && styles.inputError]}
                                    value={lastName}
                                    onChangeText={(text) => {
                                        setLastName(text);
                                        clearError('lastName');
                                    }}
                                    onBlur={() => validateField('lastName', lastName)}
                                    placeholder={t('auth.lastNamePlaceholder')}
                                    placeholderTextColor={colors.muted}
                                    autoComplete="family-name"
                                    editable={!submitting}
                                    textAlign="auto"
                                />
                                {errors.lastName && <Text style={styles.fieldError}>{errors.lastName}</Text>}
                            </View>
                        </View>

                        <View style={styles.field}>
                            <Text style={styles.label}>{t('auth.email')}</Text>
                            <TextInput
                                style={[styles.input, errors.email && styles.inputError]}
                                value={email}
                                onChangeText={(text) => {
                                    setEmail(text);
                                    clearError('email');
                                }}
                                onBlur={() => validateField('email', email)}
                                placeholder={t('auth.emailPlaceholder')}
                                placeholderTextColor={colors.muted}
                                keyboardType="email-address"
                                autoCapitalize="none"
                                autoComplete="email"
                                autoCorrect={false}
                                editable={!submitting}
                                textAlign="auto"
                            />
                            {errors.email && <Text style={styles.fieldError}>{errors.email}</Text>}
                        </View>

                        <View style={styles.field}>
                            <Text style={styles.label}>{t('auth.phoneNumber')}</Text>
                            <View style={styles.phoneRow}>
                                <View style={styles.prefix}>
                                    <Text style={styles.prefixText}>+965</Text>
                                </View>

                                <TextInput
                                    style={[styles.input, styles.phoneInput, errors.phone && styles.inputError]}
                                    value={phone}
                                    onChangeText={(text) => {
                                        setPhone(text.replace(/\D/g, '').slice(0, 8));
                                        clearError('phone');
                                    }}
                                    onBlur={() => validateField('phone', phone)}
                                    placeholder={t('auth.phonePlaceholder')}
                                    placeholderTextColor={colors.muted}
                                    keyboardType="number-pad"
                                    autoComplete="tel"
                                    maxLength={8}
                                    editable={!submitting}
                                    textAlign="auto"
                                />
                            </View>

                            {errors.phone && <Text style={styles.fieldError}>{errors.phone}</Text>}
                        </View>

                        <View style={styles.field}>
                            <Text style={styles.label}>{t('auth.password')}</Text>
                            <View style={styles.passwordRow}>
                                <TextInput
                                    style={[styles.input, styles.passwordInput, errors.password && styles.inputError]}
                                    value={password}
                                    onChangeText={(text) => {
                                        setPassword(text);
                                        clearError('password');
                                    }}
                                    onBlur={() => validateField('password', password)}
                                    placeholder={t('auth.passwordMinPlaceholder')}
                                    placeholderTextColor={colors.muted}
                                    secureTextEntry={!showPassword}
                                    autoCapitalize="none"
                                    autoComplete="new-password"
                                    maxLength={72}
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

                            {errors.password && <Text style={styles.fieldError}>{errors.password}</Text>}
                        </View>

                        <Pressable
                            style={({ pressed }) => [
                                styles.submit,
                                submitting && styles.submitDisabled,
                                pressed && !submitting && styles.pressed,
                            ]}
                            onPress={submit}
                            disabled={submitting}
                        >
                            {submitting ? (
                                <ActivityIndicator color={colors.onPrimary} />
                            ) : (
                                <Text style={styles.submitText}>{t('auth.createAccount')}</Text>
                            )}
                        </Pressable>

                        <Text style={styles.terms}>
                            {t('auth.registerTerms')}
                        </Text>
                    </View>

                    <View style={styles.footer}>
                        <Text style={styles.footerText}>{t('auth.alreadyHaveAccount')}</Text>
                        <Pressable onPress={() => router.replace('/(auth)/login')} hitSlop={8}>
                            <Text style={styles.footerLink}>{t('auth.login')}</Text>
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

    bannerText: {
        color: colors.danger,
        fontFamily: fonts.medium,
        fontSize: fontSize.sm,
        textAlign: 'auto',
    },

    form: { marginTop: space[5], gap: space[4] },
    nameRow: { flexDirection: 'row', gap: space[3] },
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

    phoneRow: { flexDirection: 'row', gap: space[2] },

    prefix: {
        minHeight: 54,
        paddingHorizontal: space[3],
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: radius.md,
        borderWidth: 1,
        borderColor: colors.border,
        backgroundColor: colors.primarySoft,
    },

    prefixText: { color: colors.ink, fontFamily: fonts.medium, fontSize: fontSize.md },
    phoneInput: { flex: 1 },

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

    terms: {
        color: colors.muted,
        fontFamily: fonts.regular,
        fontSize: fontSize.xs,
        lineHeight: 18,
        textAlign: 'center',
    },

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

    pressed: { opacity: 0.85 },
});

export default Register;