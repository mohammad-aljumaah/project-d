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
import Svg, { Path } from 'react-native-svg';

import { WaselWordmark } from '../../components/brand/WaselWordmark';
import { colors, fonts, fontSize, radius, space } from '../../theme/tokens';
import {SafeAreaView} from "react-native-safe-area-context";

type FieldErrors = {
    email?: string;
    firstName?: string;
    lastName?: string;
    phone?: string;
    password?: string;
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const Register = () => {
    const [email, setEmail] = useState('');
    const [firstName, setFirstName] = useState('');
    const [lastName, setLastName] = useState('');
    const [phone, setPhone] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);

    const [submitting, setSubmitting] = useState(false);
    const [errors, setErrors] = useState<FieldErrors>({});
    const [banner, setBanner] = useState<string | null>(null);

    const goBack = () => {
        if (router.canGoBack()) {
            router.back();
        } else {
            router.replace('/(auth)');
        }
    };

    const validate = (): boolean => {
        const next: FieldErrors = {};

        if (!EMAIL_RE.test(email.trim())) next.email = 'Enter a valid email address';
        if (firstName.trim().length < 2) next.firstName = 'At least 2 characters';
        if (lastName.trim().length < 2) next.lastName = 'At least 2 characters';
        if (phone.length !== 8) next.phone = 'Enter your 8-digit number';
        if (password.length < 8) next.password = 'At least 8 characters';

        setErrors(next);
        return Object.keys(next).length === 0;
    };

    const submit = async () => {
        setBanner(null);
        if (!validate()) return;

        setSubmitting(true);
        try {
            // TODO: api.auth.register({
            //   email: email.trim().toLowerCase(),
            //   first_name: firstName.trim(),
            //   last_name: lastName.trim(),
            //   phone_number: `+965${phone}`,   // assembled to E.164 here
            //   password,
            // })
            await new Promise((r) => setTimeout(r, 800)); // placeholder
            router.replace('/(main)');
        } catch {
            setBanner('That email is already registered');
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <SafeAreaView style={styles.page}>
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
                        <WaselWordmark
                            width={200}
                            textColor={colors.ink}
                            routeColor={colors.primary}
                        />
                    </View>

                    <Text style={styles.title}>Create your account</Text>
                    <Text style={styles.subtitle}>Save your addresses and track every order</Text>

                    {banner && (
                        <View style={styles.errorBanner}>
                            <Text style={styles.bannerText}>{banner}</Text>
                        </View>
                    )}

                    <View style={styles.form}>
                        <View style={styles.nameRow}>
                            <View style={[styles.field, styles.flex]}>
                                <Text style={styles.label}>First name</Text>
                                <TextInput
                                    style={[styles.input, errors.firstName && styles.inputError]}
                                    value={firstName}
                                    onChangeText={setFirstName}
                                    placeholder="Mohammad"
                                    placeholderTextColor={colors.muted}
                                    autoComplete="given-name"
                                    editable={!submitting}
                                />
                                {errors.firstName && (
                                    <Text style={styles.fieldError}>{errors.firstName}</Text>
                                )}
                            </View>

                            <View style={[styles.field, styles.flex]}>
                                <Text style={styles.label}>Last name</Text>
                                <TextInput
                                    style={[styles.input, errors.lastName && styles.inputError]}
                                    value={lastName}
                                    onChangeText={setLastName}
                                    placeholder="Ali"
                                    placeholderTextColor={colors.muted}
                                    autoComplete="family-name"
                                    editable={!submitting}
                                />
                                {errors.lastName && (
                                    <Text style={styles.fieldError}>{errors.lastName}</Text>
                                )}
                            </View>
                        </View>

                        <View style={styles.field}>
                            <Text style={styles.label}>Email</Text>
                            <TextInput
                                style={[styles.input, errors.email && styles.inputError]}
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
                            {errors.email && <Text style={styles.fieldError}>{errors.email}</Text>}
                        </View>

                        <View style={styles.field}>
                            <Text style={styles.label}>Phone number</Text>
                            <View style={styles.phoneRow}>
                                <View style={styles.prefix}>
                                    <Text style={styles.prefixText}>+965</Text>
                                </View>
                                <TextInput
                                    style={[
                                        styles.input,
                                        styles.phoneInput,
                                        errors.phone && styles.inputError,
                                    ]}
                                    value={phone}
                                    onChangeText={(t) => setPhone(t.replace(/\D/g, '').slice(0, 8))}
                                    placeholder="50123456"
                                    placeholderTextColor={colors.muted}
                                    keyboardType="number-pad"
                                    autoComplete="tel"
                                    maxLength={8}
                                    editable={!submitting}
                                />
                            </View>
                            {errors.phone && <Text style={styles.fieldError}>{errors.phone}</Text>}
                        </View>

                        <View style={styles.field}>
                            <Text style={styles.label}>Password</Text>
                            <View style={styles.passwordRow}>
                                <TextInput
                                    style={[
                                        styles.input,
                                        styles.passwordInput,
                                        errors.password && styles.inputError,
                                    ]}
                                    value={password}
                                    onChangeText={setPassword}
                                    placeholder="At least 8 characters"
                                    placeholderTextColor={colors.muted}
                                    secureTextEntry={!showPassword}
                                    autoCapitalize="none"
                                    autoComplete="new-password"
                                    maxLength={72}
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
                            {errors.password && (
                                <Text style={styles.fieldError}>{errors.password}</Text>
                            )}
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
                                <Text style={styles.submitText}>Create account</Text>
                            )}
                        </Pressable>

                        <Text style={styles.terms}>
                            By creating an account, you agree to our Terms and Privacy Policy
                        </Text>
                    </View>

                    <View style={styles.footer}>
                        <Text style={styles.footerText}>Already have an account? </Text>
                        <Pressable onPress={() => router.replace('/(auth)/login')} hitSlop={8}>
                            <Text style={styles.footerLink}>Log in</Text>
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

    logo: { alignItems: 'center' },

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

    bannerText: {
        color: colors.danger,
        fontFamily: fonts.medium,
        fontSize: fontSize.sm,
    },

    form: { marginTop: space[5], gap: space[4] },

    nameRow: { flexDirection: 'row', gap: space[3] },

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

    inputError: { borderColor: colors.danger },

    fieldError: {
        color: colors.danger,
        fontFamily: fonts.regular,
        fontSize: fontSize.xs,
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

    prefixText: {
        color: colors.ink,
        fontFamily: fonts.medium,
        fontSize: fontSize.md,
    },

    phoneInput: { flex: 1 },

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
    },

    footerLink: {
        color: colors.primary,
        fontFamily: fonts.bold,
        fontSize: fontSize.base,
    },

    pressed: { opacity: 0.85 },
});

export default Register;