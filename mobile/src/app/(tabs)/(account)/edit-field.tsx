import React, { useState } from 'react';
import {
    ActivityIndicator, KeyboardAvoidingView, Platform, Pressable,
    ScrollView, StyleSheet, Text, TextInput, View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { router, useLocalSearchParams } from 'expo-router';
import Svg, { Path } from 'react-native-svg';

import { colors, fonts, fontSize, radius, space } from '../../../theme/tokens';
import { useUser, type User } from '../../../lib/userStore';
import {ApiError} from "../../../api/client";
import {usersApi} from "../../../api/users";

type FieldKey = 'firstName' | 'lastName' | 'email' | 'phone';

const CONFIG: Record<FieldKey, {
    title: string;
    label: string;
    keyboard: 'default' | 'email-address' | 'number-pad';
    prefix?: string;
    requiresPassword?: boolean;
}> = {
    firstName: { title: 'First name', label: 'First name', keyboard: 'default' },
    lastName: { title: 'Last name', label: 'Last name', keyboard: 'default' },
    email: { title: 'Email', label: 'Email address', keyboard: 'email-address', requiresPassword: true },
    phone: { title: 'Phone number', label: 'Phone number', keyboard: 'number-pad', prefix: '+965', requiresPassword: true },
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const EditField = () => {
    const { field } = useLocalSearchParams<{ field: FieldKey }>();
    const { user, refresh: refreshUser } = useUser();
    const cfg = CONFIG[field] ?? CONFIG.firstName;

    const [value, setValue] = useState(String(user[field as keyof User] ?? ''));
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [passwordError, setPasswordError] = useState<string | null>(null);

    const onChange = (t: string) => {
        setError(null);
        if (field === 'phone') setValue(t.replace(/\D/g, '').slice(0, 8));
        else setValue(t);
    };

    const validate = (): string | null => {
        const v = value.trim();
        if (field === 'email' && !EMAIL_RE.test(v)) return 'Enter a valid email address';
        if (field === 'phone' && v.length !== 8) return 'Enter your 8-digit number';
        if ((field === 'firstName' || field === 'lastName') && v.length < 2) return 'At least 2 characters';
        return null;
    };

    const save = async () => {
        const err = validate();
        if (err) { setError(err); return; }

        if (cfg.requiresPassword && password.length === 0) {
            setPasswordError('Enter your password to confirm');
            return;
        }

        setError(null);
        setPasswordError(null);
        setSaving(true);
        try {
            const v = value.trim();
            if (field === 'email') {
                await usersApi.updateEmail(v.toLowerCase(), password);
            } else if (field === 'phone') {
                await usersApi.updatePhone(`+965${v}`, password);
            } else {
                await usersApi.update({ [field === 'firstName' ? 'first_name' : 'last_name']: v });
            }
            await refreshUser();       // pull the updated user (verified flags too)
            router.back();
        } catch (e) {
            if (e instanceof ApiError && e.kind === 'unauthorized') {
                setPasswordError('Incorrect password');
            } else if (e instanceof ApiError) {
                setError(e.message);   // e.g. "email already exists"
            } else {
                setError('Could not save. Try again.');
            }
        } finally {
            setSaving(false);
        }
    };

    const canSave = value.trim().length > 0 && !saving;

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
                    <Text style={styles.topTitle}>{cfg.title}</Text>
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
                        {/* the field being edited */}
                        <View style={styles.field}>
                            <Text style={styles.label}>{cfg.label}</Text>
                            <View style={cfg.prefix ? styles.phoneRow : undefined}>
                                {cfg.prefix && (
                                    <View style={styles.prefix}>
                                        <Text style={styles.prefixText}>{cfg.prefix}</Text>
                                    </View>
                                )}
                                <TextInput
                                    style={[styles.input, cfg.prefix && styles.flex, error && styles.inputError]}
                                    value={value}
                                    onChangeText={onChange}
                                    keyboardType={cfg.keyboard}
                                    autoCapitalize={field === 'email' ? 'none' : 'words'}
                                    autoCorrect={false}
                                    autoFocus
                                    editable={!saving}
                                />
                            </View>
                            {error && <Text style={styles.errorText}>{error}</Text>}
                            {field === 'email' && (
                                <Text style={styles.note}>You'll need to verify your new email address.</Text>
                            )}
                        </View>

                        {/* password confirmation — only for sensitive fields */}
                        {cfg.requiresPassword && (
                            <View style={styles.field}>
                                <Text style={styles.label}>Confirm with your password</Text>
                                <View style={styles.pwRow}>
                                    <TextInput
                                        style={[styles.input, styles.pwInput, passwordError && styles.inputError]}
                                        value={password}
                                        onChangeText={(t) => { setPassword(t); setPasswordError(null); }}
                                        placeholder="Your password"
                                        placeholderTextColor={colors.muted}
                                        secureTextEntry={!showPassword}
                                        autoCapitalize="none"
                                        autoComplete="off"
                                        editable={!saving}
                                    />
                                    <Pressable style={styles.eye} onPress={() => setShowPassword((s) => !s)} hitSlop={8}>
                                        <Text style={styles.eyeText}>{showPassword ? 'Hide' : 'Show'}</Text>
                                    </Pressable>
                                </View>
                                {passwordError && <Text style={styles.errorText}>{passwordError}</Text>}
                                <Text style={styles.note}>For your security, confirm this change with your password.</Text>
                            </View>
                        )}

                        <Pressable
                            style={({ pressed }) => [styles.save, !canSave && styles.disabled, pressed && canSave && styles.pressed]}
                            onPress={save}
                            disabled={!canSave}
                        >
                            {saving ? <ActivityIndicator color={colors.onPrimary} /> : <Text style={styles.saveText}>Save</Text>}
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

    field: { gap: space[2] },
    label: { color: colors.ink, fontFamily: fonts.medium, fontSize: fontSize.sm },

    input: {
        minHeight: 54, paddingHorizontal: space[4], borderRadius: radius.md,
        borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface,
        color: colors.ink, fontFamily: fonts.regular, fontSize: fontSize.md,
    },
    inputError: { borderColor: colors.danger },

    phoneRow: { flexDirection: 'row', gap: space[2] },
    prefix: {
        minHeight: 54, paddingHorizontal: space[3], alignItems: 'center', justifyContent: 'center',
        borderRadius: radius.md, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.primarySoft,
    },
    prefixText: { color: colors.ink, fontFamily: fonts.medium, fontSize: fontSize.md },

    pwRow: { justifyContent: 'center' },
    pwInput: { paddingEnd: 72 },
    eye: { position: 'absolute', end: space[4], paddingVertical: space[2] },
    eyeText: { color: colors.primary, fontFamily: fonts.medium, fontSize: fontSize.sm },

    errorText: { color: colors.danger, fontFamily: fonts.regular, fontSize: fontSize.xs },
    note: { color: colors.muted, fontFamily: fonts.regular, fontSize: fontSize.sm },

    save: {
        minHeight: 56, marginTop: space[2], alignItems: 'center', justifyContent: 'center',
        borderRadius: radius.md, backgroundColor: colors.primary,
    },
    disabled: { opacity: 0.45 },
    saveText: { color: colors.onPrimary, fontFamily: fonts.bold, fontSize: fontSize.md },
    pressed: { opacity: 0.85 },
});

export default EditField;