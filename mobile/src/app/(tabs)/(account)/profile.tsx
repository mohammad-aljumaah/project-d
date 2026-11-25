import React from 'react';
import { View, StyleSheet, Text, Pressable, ScrollView, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { router } from 'expo-router';
import Svg, { Path } from 'react-native-svg';

import { colors, fonts, fontSize, radius, space } from '../../../theme/tokens';
import { useUser } from '../../../lib/userStore';
import { KuwaitFlag } from '../../../components/brand/KuwaitFlag';
import { usersApi } from '../../../api/users';
import { useAuth } from '../../../context/authContext';
import { verificationApi } from '../../../api/verification';

const BackArrow = () => (
    <Svg width={22} height={22} viewBox="0 0 24 24">
        <Path d="M15 5 L8 12 L15 19" fill="none" stroke={colors.ink} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
);

const Chevron = () => (
    <Svg width={18} height={18} viewBox="0 0 24 24">
        <Path d="M9 6 L15 12 L9 18" fill="none" stroke={colors.muted} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
);

const Check = () => (
    <Svg width={11} height={11} viewBox="0 0 24 24">
        <Path d="M5 12 l4 4 L19 7" fill="none" stroke={colors.onPrimary} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
);

type RowProps = {
    label: string;
    value: string;
    onPress?: () => void;
    verified?: boolean;
    unverified?: boolean;
};

const InfoRow = ({ label, value, onPress, verified, unverified }: RowProps) => (
    <Pressable style={({ pressed }) => [styles.row, pressed && styles.rowPressed]} onPress={onPress}>
        <View style={styles.rowText}>
            <Text style={styles.rowLabel}>{label}</Text>
            <Text style={styles.rowValue} numberOfLines={1}>{value}</Text>
        </View>
        {verified && (
            <View style={styles.verified}>
                <Check />
                <Text style={styles.verifiedText}>Verified</Text>
            </View>
        )}
        {unverified && <Text style={styles.verifyLink}>Verify</Text>}
        <Chevron />
    </Pressable>
);

const ProfileScreen = () => {
    const { user } = useUser();
    const { logout } = useAuth();

    const confirmDelete = () => {
        Alert.alert(
            'Delete account?',
            'This permanently removes your account and order history. This can\u2019t be undone.',
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Delete',
                    style: 'destructive',
                    onPress: async () => {
                        try {
                            await usersApi.deleteAccount();
                            await logout();
                            router.replace('/(auth)');
                        } catch {
                            Alert.alert('Couldn\u2019t delete account', 'Please try again.');
                        }
                    },
                },
            ]
        );
    };

    const startVerify = async (target: 'email' | 'phone') => {
        try {
            if (target === 'email') await verificationApi.sendEmail();
            else await verificationApi.sendPhone();
            router.push(`/(tabs)/(account)/verify?target=${target}`);
        } catch {
            Alert.alert('Couldn\u2019t send code', 'Please try again.');
        }
    };

    return (
        <View style={styles.safe}>
            <StatusBar style="dark" />

            <SafeAreaView edges={['top']} style={styles.flex}>
                <View style={styles.topBar}>
                    <Pressable onPress={() => router.back()} hitSlop={12} style={styles.back}>
                        <BackArrow />
                    </Pressable>
                    <Text style={styles.topTitle}>Personal information</Text>
                    <View style={styles.back} />
                </View>

                <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
                    {/* avatar */}
                    <View style={styles.avatarSection}>
                        <View style={styles.avatar}>
                            <Text style={styles.avatarText}>
                                {`${user.firstName[0] ?? ''}${user.lastName[0] ?? ''}`}
                            </Text>
                        </View>
                        <Text style={styles.avatarName}>{user.firstName} {user.lastName}</Text>
                    </View>

                    {/* profile */}
                    <Text style={styles.sectionTitle}>Profile</Text>
                    <View style={styles.card}>
                        <InfoRow
                            label="First name"
                            value={user.firstName}
                            onPress={() => router.push('/(tabs)/(account)/edit-field?field=firstName')}
                        />
                        <View style={styles.divider} />
                        <InfoRow
                            label="Last name"
                            value={user.lastName}
                            onPress={() => router.push('/(tabs)/(account)/edit-field?field=lastName')}
                        />
                    </View>

                    {/* contact */}
                    <Text style={styles.sectionTitle}>Contact</Text>
                    <View style={styles.card}>
                        <InfoRow
                            label="Email"
                            value={user.email}
                            verified={user.emailVerified}
                            unverified={!user.emailVerified}
                            onPress={() =>
                                user.emailVerified
                                    ? router.push('/(tabs)/(account)/edit-field?field=email')
                                    : startVerify('email')
                            }
                        />
                        <View style={styles.divider} />
                        <InfoRow
                            label="Phone"
                            value={`+965 ${user.phone}`}
                            verified={user.phoneVerified}
                            unverified={!user.phoneVerified}
                            onPress={() =>
                                user.phoneVerified
                                    ? router.push('/(tabs)/(account)/edit-field?field=phone')
                                    : startVerify('phone')
                            }
                        />
                        <View style={styles.divider} />
                        <Pressable
                            style={({ pressed }) => [styles.row, pressed && styles.rowPressed]}
                            onPress={() => router.push('/(tabs)/(account)/edit-country')}
                        >
                            <View style={styles.rowText}>
                                <Text style={styles.rowLabel}>Country</Text>
                                <View style={styles.countryValue}>
                                    <View style={styles.flagWrap}>
                                        <KuwaitFlag width={22} />
                                    </View>
                                    <Text style={styles.rowValue}>{user.country}</Text>
                                </View>
                            </View>
                            <Chevron />
                        </Pressable>
                    </View>

                    {/* security */}
                    <Text style={styles.sectionTitle}>Security</Text>
                    <View style={styles.card}>
                        <InfoRow
                            label="Password"
                            value="••••••••"
                            onPress={() => router.push('/(tabs)/(account)/password')}
                        />
                    </View>

                    {/* danger */}
                    <Pressable style={styles.deleteRow} onPress={confirmDelete}>
                        <Text style={styles.deleteText}>Delete account</Text>
                    </Pressable>
                </ScrollView>
            </SafeAreaView>
        </View>
    );
};

const styles = StyleSheet.create({
    safe: { flex: 1, backgroundColor: colors.bg },
    flex: { flex: 1 },

    topBar: {
        flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
        paddingHorizontal: space[4], paddingVertical: space[3],
    },
    back: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
    topTitle: { color: colors.ink, fontFamily: fonts.bold, fontSize: fontSize.md },

    scroll: { paddingHorizontal: space[5], paddingBottom: space[6] },

    avatarSection: { alignItems: 'center', gap: space[3], paddingVertical: space[4] },
    avatar: {
        width: 84, height: 84, borderRadius: radius.pill,
        backgroundColor: colors.primary,
        alignItems: 'center', justifyContent: 'center',
    },
    avatarText: { color: colors.onPrimary, fontFamily: fonts.bold, fontSize: 30 },
    avatarName: { color: colors.ink, fontFamily: fonts.bold, fontSize: fontSize.lg },

    sectionTitle: {
        color: colors.muted, fontFamily: fonts.bold, fontSize: fontSize.xs,
        letterSpacing: 1, textTransform: 'uppercase',
        marginTop: space[4], marginBottom: space[2], marginStart: space[1],
    },

    card: {
        backgroundColor: colors.surface, borderRadius: radius.lg,
        borderWidth: 1, borderColor: colors.border, overflow: 'hidden',
    },

    row: {
        flexDirection: 'row', alignItems: 'center', gap: space[2],
        paddingHorizontal: space[4], minHeight: 60,
    },
    rowPressed: { backgroundColor: colors.primarySoft },
    rowText: { flex: 1, gap: 2 },
    rowLabel: { color: colors.muted, fontFamily: fonts.regular, fontSize: fontSize.xs },
    rowValue: { color: colors.ink, fontFamily: fonts.medium, fontSize: fontSize.base },

    verified: {
        flexDirection: 'row', alignItems: 'center', gap: 3,
        backgroundColor: colors.primary,
        paddingVertical: 2, paddingHorizontal: space[2], borderRadius: radius.pill,
    },
    verifiedText: { color: colors.onPrimary, fontFamily: fonts.bold, fontSize: 10 },
    verifyLink: { color: colors.warning, fontFamily: fonts.bold, fontSize: fontSize.xs },

    divider: { height: 1, backgroundColor: colors.border, marginStart: space[4] },

    countryValue: { flexDirection: 'row', alignItems: 'center', gap: space[2] },
    flagWrap: { borderRadius: 3, overflow: 'hidden', borderWidth: 1, borderColor: colors.border },

    deleteRow: { alignItems: 'center', paddingVertical: space[5], marginTop: space[3] },
    deleteText: { color: colors.danger, fontFamily: fonts.medium, fontSize: fontSize.base },
});

export default ProfileScreen;