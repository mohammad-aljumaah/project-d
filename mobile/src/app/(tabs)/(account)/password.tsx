import React, { useState } from 'react';
import {
    ActivityIndicator, KeyboardAvoidingView, Platform, Pressable,
    ScrollView, StyleSheet, Text, TextInput, View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { router } from 'expo-router';
import Svg, { Path } from 'react-native-svg';

import { colors, fonts, fontSize, radius, space } from '../../../theme/tokens';
import {usersApi} from "../../../api/users";
import {ApiError} from "../../../api/client";

type FieldErrors = {
    current?: string;
    next?: string;
    confirm?: string;
};

const PasswordField = ({
                           label, value, onChangeText, error, placeholder, editable,
                       }: {
    label: string;
    value: string;
    onChangeText: (t: string) => void;
    error?: string;
    placeholder: string;
    editable: boolean;
}) => {
    const [show, setShow] = useState(false);
    return (
        <View style={styles.field}>
            <Text style={styles.label}>{label}</Text>
            <View style={styles.inputRow}>
                <TextInput
                    style={[styles.input, styles.flex, error && styles.inputError]}
                    value={value}
                    onChangeText={onChangeText}
                    placeholder={placeholder}
                    placeholderTextColor={colors.muted}
                    secureTextEntry={!show}
                    autoCapitalize="none"
                    autoComplete="off"
                    maxLength={72}
                    editable={editable}
                />
                <Pressable style={styles.eye} onPress={() => setShow((s) => !s)} hitSlop={8}>
                    <Text style={styles.eyeText}>{show ? 'Hide' : 'Show'}</Text>
                </Pressable>
            </View>
            {error && <Text style={styles.errorText}>{error}</Text>}
        </View>
    );
};

const PasswordScreen = () => {
    const [current, setCurrent] = useState('');
    const [next, setNext] = useState('');
    const [confirm, setConfirm] = useState('');
    const [errors, setErrors] = useState<FieldErrors>({});
    const [banner, setBanner] = useState<string | null>(null);
    const [saving, setSaving] = useState(false);

    const validate = (): boolean => {
        const e: FieldErrors = {};
        if (current.length === 0) e.current = 'Enter your current password';
        if (next.length < 8) e.next = 'At least 8 characters';
        if (next === current && next.length > 0) e.next = 'New password must be different';
        if (confirm !== next) e.confirm = 'Passwords don\u2019t match';
        setErrors(e);
        return Object.keys(e).length === 0;
    };

    const save = async () => {
        setBanner(null);
        if (!validate()) return;

        setSaving(true);
        try {
            await usersApi.changePassword(current, next);
            router.back();
        } catch (e) {
            if (e instanceof ApiError && e.kind === 'unauthorized') {
                setErrors((prev) => ({ ...prev, current: 'Current password is incorrect' }));
            } else {
                setBanner(e instanceof ApiError ? e.message : 'Could not change password');
            }
        } finally {
            setSaving(false);
        }
    };

    const canSubmit = current && next && confirm && !saving;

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
                    <Text style={styles.topTitle}>Change password</Text>
                    <View style={styles.back} />
                </View>

                <KeyboardAvoidingView
                    style={styles.flex}
                    behavior={Platform.OS === 'ios' ? 'padding' : undefined}
                >
                    <ScrollView
                        contentContainerStyle={styles.scroll}
                        keyboardShouldPersistTaps="handled"
                        showsVerticalScrollIndicator={false}
                    >
                        {banner && (
                            <View style={styles.banner}>
                                <Text style={styles.bannerText}>{banner}</Text>
                            </View>
                        )}

                        <PasswordField
                            label="Current password"
                            value={current}
                            onChangeText={(t) => { setCurrent(t); setErrors((e) => ({ ...e, current: undefined })); }}
                            error={errors.current}
                            placeholder="Enter current password"
                            editable={!saving}
                        />

                        <PasswordField
                            label="New password"
                            value={next}
                            onChangeText={(t) => { setNext(t); setErrors((e) => ({ ...e, next: undefined })); }}
                            error={errors.next}
                            placeholder="At least 8 characters"
                            editable={!saving}
                        />

                        <PasswordField
                            label="Confirm new password"
                            value={confirm}
                            onChangeText={(t) => { setConfirm(t); setErrors((e) => ({ ...e, confirm: undefined })); }}
                            error={errors.confirm}
                            placeholder="Re-enter new password"
                            editable={!saving}
                        />

                        <Pressable
                            style={({ pressed }) => [styles.save, !canSubmit && styles.disabled, pressed && canSubmit && styles.pressed]}
                            onPress={save}
                            disabled={!canSubmit}
                        >
                            {saving ? <ActivityIndicator color={colors.onPrimary} /> : <Text style={styles.saveText}>Update password</Text>}
                        </Pressable>

                        <Pressable
                            onPress={() => router.push('/(auth)/forgot-password')}
                            hitSlop={8}
                            style={styles.forgotRow}
                        >
                            <Text style={styles.forgotText}>Forgot password?</Text>
                        </Pressable>
                    </ScrollView>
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

    scroll: { padding: space[5], gap: space[4] },

    banner: {
        padding: space[3], borderRadius: radius.md,
        backgroundColor: colors.dangerSoft, borderWidth: 1, borderColor: colors.danger,
    },
    bannerText: { color: colors.danger, fontFamily: fonts.medium, fontSize: fontSize.sm },

    field: { gap: space[2] },
    label: { color: colors.ink, fontFamily: fonts.medium, fontSize: fontSize.sm },

    inputRow: { justifyContent: 'center' },
    input: {
        minHeight: 54, paddingHorizontal: space[4], paddingEnd: 72,
        borderRadius: radius.md, borderWidth: 1, borderColor: colors.border,
        backgroundColor: colors.surface, color: colors.ink,
        fontFamily: fonts.regular, fontSize: fontSize.md,
    },
    inputError: { borderColor: colors.danger },
    eye: { position: 'absolute', end: space[4], paddingVertical: space[2] },
    eyeText: { color: colors.primary, fontFamily: fonts.medium, fontSize: fontSize.sm },
    errorText: { color: colors.danger, fontFamily: fonts.regular, fontSize: fontSize.xs },

    save: {
        minHeight: 56, marginTop: space[2], alignItems: 'center', justifyContent: 'center',
        borderRadius: radius.md, backgroundColor: colors.primary,
    },
    disabled: { opacity: 0.45 },
    saveText: { color: colors.onPrimary, fontFamily: fonts.bold, fontSize: fontSize.md },
    pressed: { opacity: 0.85 },

    forgotRow: { alignSelf: 'flex-end', marginTop: -space[1] },
    forgotText: { color: colors.primary, fontFamily: fonts.medium, fontSize: fontSize.sm },
});

export default PasswordScreen;