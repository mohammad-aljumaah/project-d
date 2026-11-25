import React, { useEffect, useRef, useState } from 'react';
import {
    ActivityIndicator, KeyboardAvoidingView, Platform, Pressable,
    StyleSheet, Text, TextInput, View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { router, useLocalSearchParams } from 'expo-router';
import Svg, { Path } from 'react-native-svg';

import { colors, fonts, fontSize, radius, space } from '../../../theme/tokens';
import { verificationApi } from '../../../api/verification';
import { ApiError } from '../../../api/client';
import { useUser } from '../../../lib/userStore';

const CODE_LENGTH = 6;
const RESEND_SECONDS = 30;

const VerifyScreen = () => {
    const { target } = useLocalSearchParams<{ target: 'email' | 'phone' }>();
    const isEmail = target !== 'phone';
    const { user, refresh } = useUser();

    const [code, setCode] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [resendIn, setResendIn] = useState(RESEND_SECONDS);
    const inputRef = useRef<TextInput>(null);

    const destination = isEmail ? user.email : `+965 ${user.phone}`;

    // countdown for resend
    useEffect(() => {
        if (resendIn <= 0) return;
        const t = setTimeout(() => setResendIn((s) => s - 1), 1000);
        return () => clearTimeout(t);
    }, [resendIn]);

    // focus the hidden input on mount
    useEffect(() => {
        const t = setTimeout(() => inputRef.current?.focus(), 300);
        return () => clearTimeout(t);
    }, []);

    const submit = async (value: string) => {
        setError(null);
        setSubmitting(true);
        try {
            if (isEmail) await verificationApi.verifyEmail(value);
            else await verificationApi.verifyPhone(value);
            await refresh();           // pull the updated verified flag
            router.back();
        } catch (e) {
            setError(e instanceof ApiError ? e.message : 'Could not verify. Try again.');
            setCode('');
        } finally {
            setSubmitting(false);
        }
    };

    const onChange = (t: string) => {
        const digits = t.replace(/\D/g, '').slice(0, CODE_LENGTH);
        setCode(digits);
        setError(null);
        if (digits.length === CODE_LENGTH) submit(digits);   // auto-submit when full
    };

    const resend = async () => {
        if (resendIn > 0) return;
        setError(null);
        try {
            if (isEmail) await verificationApi.sendEmail();
            else await verificationApi.sendPhone();
            setResendIn(RESEND_SECONDS);
        } catch {
            setError('Could not resend the code.');
        }
    };

    return (
        <View style={styles.safe}>
            <StatusBar style="dark" />
            <SafeAreaView edges={['top']} style={styles.flex}>
                <View style={styles.topBar}>
                    <Pressable onPress={() => router.back()} hitSlop={12} style={styles.back}>
                        <Svg width={22} height={22} viewBox="0 0 24 24">
                            <Path d="M15 5 L8 12 L15 19" fill="none" stroke={colors.ink} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
                        </Svg>
                    </Pressable>
                    <Text style={styles.topTitle}>Verify {isEmail ? 'email' : 'phone'}</Text>
                    <View style={styles.back} />
                </View>

                <KeyboardAvoidingView style={styles.body} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
                    <Text style={styles.title}>Enter the code</Text>
                    <Text style={styles.subtitle}>
                        We sent a 6-digit code to{'\n'}<Text style={styles.dest}>{destination}</Text>
                    </Text>

                    {/* the 6 boxes (tapping anywhere focuses the hidden input) */}
                    <Pressable style={styles.boxes} onPress={() => inputRef.current?.focus()}>
                        {Array.from({ length: CODE_LENGTH }).map((_, i) => {
                            const filled = i < code.length;
                            const active = i === code.length;
                            return (
                                <View key={i} style={[styles.box, filled && styles.boxFilled, active && styles.boxActive, error && styles.boxError]}>
                                    <Text style={styles.boxText}>{code[i] ?? ''}</Text>
                                </View>
                            );
                        })}
                    </Pressable>

                    {/* hidden input driving the boxes */}
                    <TextInput
                        ref={inputRef}
                        style={styles.hiddenInput}
                        value={code}
                        onChangeText={onChange}
                        keyboardType="number-pad"
                        maxLength={CODE_LENGTH}
                        editable={!submitting}
                        autoComplete={isEmail ? 'one-time-code' : 'sms-otp'}
                        textContentType="oneTimeCode"
                    />

                    {error && <Text style={styles.error}>{error}</Text>}
                    {submitting && <ActivityIndicator color={colors.primary} style={{ marginTop: space[3] }} />}

                    <View style={styles.resendRow}>
                        {resendIn > 0 ? (
                            <Text style={styles.resendMuted}>Resend code in {resendIn}s</Text>
                        ) : (
                            <Pressable onPress={resend} hitSlop={8}>
                                <Text style={styles.resendLink}>Resend code</Text>
                            </Pressable>
                        )}
                    </View>
                </KeyboardAvoidingView>
            </SafeAreaView>
        </View>
    );
};

const styles = StyleSheet.create({
    safe: { flex: 1, backgroundColor: colors.bg },
    flex: { flex: 1 },
    topBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: space[4], paddingVertical: space[3] },
    back: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
    topTitle: { color: colors.ink, fontFamily: fonts.bold, fontSize: fontSize.md },

    body: { flex: 1, padding: space[5], alignItems: 'center' },
    title: { color: colors.ink, fontFamily: fonts.bold, fontSize: fontSize.xl, marginTop: space[4] },
    subtitle: { color: colors.muted, fontFamily: fonts.regular, fontSize: fontSize.base, textAlign: 'center', lineHeight: 22, marginTop: space[2] },
    dest: { color: colors.ink, fontFamily: fonts.bold },

    boxes: { flexDirection: 'row', gap: space[2], marginTop: space[6] },
    box: {
        width: 48, height: 58, borderRadius: radius.md,
        borderWidth: 1.5, borderColor: colors.border, backgroundColor: colors.surface,
        alignItems: 'center', justifyContent: 'center',
    },
    boxFilled: { borderColor: colors.primary },
    boxActive: { borderColor: colors.primary },
    boxError: { borderColor: colors.danger },
    boxText: { color: colors.ink, fontFamily: fonts.bold, fontSize: 24 },

    hiddenInput: { position: 'absolute', opacity: 0, height: 1, width: 1 },

    error: { color: colors.danger, fontFamily: fonts.medium, fontSize: fontSize.sm, marginTop: space[4], textAlign: 'center' },

    resendRow: { marginTop: space[6] },
    resendMuted: { color: colors.muted, fontFamily: fonts.regular, fontSize: fontSize.base },
    resendLink: { color: colors.primary, fontFamily: fonts.bold, fontSize: fontSize.base },
});

export default VerifyScreen;