import React from 'react';
import { View, StyleSheet, Text, Pressable, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { router } from 'expo-router';
import Svg, { Path } from 'react-native-svg';

import { colors, fonts, fontSize, radius, space } from '../../../theme/tokens';
import { RouteBackdrop } from '../../../components/brand/RouteBackdrop';
import { useUser } from '../../../lib/userStore';

const APP_VERSION = '1.0.0';

// TODO: replace with real auth state when the API client exists
const isLoggedIn = true;

const Chevron = () => (
    <Svg width={18} height={18} viewBox="0 0 24 24">
        <Path d="M9 6 L15 12 L9 18" fill="none" stroke={colors.muted} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
);

type RowProps = { icon: React.ReactNode; label: string; onPress?: () => void; danger?: boolean; value?: string };

const Row = ({ icon, label, onPress, danger, value }: RowProps) => (
    <Pressable style={({ pressed }) => [styles.row, pressed && styles.rowPressed]} onPress={onPress}>
        <View style={styles.rowIcon}>{icon}</View>
        <Text style={[styles.rowLabel, danger && styles.rowDanger]}>{label}</Text>
        {value && <Text style={styles.rowValue}>{value}</Text>}
        {!danger && <Chevron />}
    </Pressable>
);

const icon = (path: string, danger?: boolean) => (
    <Svg width={22} height={22} viewBox="0 0 24 24">
        <Path d={path} fill="none" stroke={danger ? colors.danger : colors.primary} strokeWidth={1.9} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
);

const AccountScreen = () => {
    const { user } = useUser();
    const initials = `${user.firstName[0] ?? ''}${user.lastName[0] ?? ''}`;

    return (
        <View style={styles.safe}>
            <StatusBar style="light" />
            <RouteBackdrop />

            {/* green header */}
            <SafeAreaView edges={['top']} style={styles.headerSafe}>
                <View style={styles.header}>
                    <Text style={styles.headerTitle}>Account</Text>

                    {isLoggedIn ? (
                        <Pressable
                            style={styles.profileRow}
                            onPress={() => router.push('/(tabs)/(account)/profile')}
                        >
                            <View style={styles.avatar}>
                                <Text style={styles.avatarText}>{initials}</Text>
                            </View>
                            <View style={styles.profileInfo}>
                                <Text style={styles.profileName}>{user.firstName} {user.lastName}</Text>
                                <Text style={styles.profileEmail}>{user.email}</Text>
                            </View>
                            <Svg width={18} height={18} viewBox="0 0 24 24">
                                <Path d="M9 6 L15 12 L9 18" fill="none" stroke="rgba(255,255,255,0.7)" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
                            </Svg>
                        </Pressable>
                    ) : (
                        <View style={styles.guestRow}>
                            <Text style={styles.guestText}>Sign in to save addresses and track orders</Text>
                            <Pressable style={styles.guestButton} onPress={() => router.push('/(auth)')}>
                                <Text style={styles.guestButtonText}>Log in or sign up</Text>
                            </Pressable>
                        </View>
                    )}
                </View>
            </SafeAreaView>

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
                {/* My account */}
                <Text style={styles.sectionTitle}>My account</Text>
                <View style={styles.card}>
                    <Row icon={icon('M12 21 C12 21 5 14.5 5 9.5 A7 7 0 0 1 19 9.5 C19 14.5 12 21 12 21 Z M12 12 a2.5 2.5 0 1 0 0 -5 a2.5 2.5 0 0 0 0 5')} label="My Addresses" onPress={() => console.log('addresses')} />
                    <View style={styles.divider} />
                    <Row icon={icon('M3 8 h18 M3 8 v9 a1 1 0 0 0 1 1 h16 a1 1 0 0 0 1 -1 V8 M3 8 l2 -4 h14 l2 4 M8 12 h4')} label="Payment methods" onPress={() => console.log('payment')} />
                    <View style={styles.divider} />
                    <Row icon={icon('M6 4 h9 l3 3 v13 a1 1 0 0 1 -1 1 H6 a1 1 0 0 1 -1 -1 V5 a1 1 0 0 1 1 -1 M9 12 h6 M9 16 h4')} label="My Orders" onPress={() => router.push('/(tabs)/(orders)')} />
                </View>

                {/* Preferences */}
                <Text style={styles.sectionTitle}>Preferences</Text>
                <View style={styles.card}>
                    <Row icon={icon('M3 5 h13 M9 3 v2 M6 5 c0 5 4 8 8 9 M11 5 c0 4 -3 7 -7 9 M14 20 l4 -9 l4 9 M15.5 17 h5')} label="Language" value="English" onPress={() => console.log('language')} />
                    <View style={styles.divider} />
                    <Row icon={icon('M12 4 a6 6 0 0 0 -6 6 v4 l-2 3 h16 l-2 -3 v-4 a6 6 0 0 0 -6 -6 M10 20 a2 2 0 0 0 4 0')} label="Notifications" onPress={() => console.log('notifications')} />
                </View>

                {/* Support */}
                <Text style={styles.sectionTitle}>Support</Text>
                <View style={styles.card}>
                    <Row icon={icon('M12 21 a9 9 0 1 0 0 -18 a9 9 0 0 0 0 18 M9.5 9 a2.5 2.5 0 0 1 4.5 1.5 c0 1.5 -2 2 -2 3.5 M12 17 h.01')} label="Help Center" onPress={() => router.push('/(tabs)/(account)/help')} />
                    <View style={styles.divider} />
                    <Row icon={icon('M4 5 h16 a1 1 0 0 1 1 1 v11 a1 1 0 0 1 -1 1 H4 a1 1 0 0 1 -1 -1 V6 a1 1 0 0 1 1 -1 M3.5 6 L12 12 L20.5 6')} label="Contact us" onPress={() => router.push('/(tabs)/(account)/contact')} />
                    <View style={styles.divider} />
                    <Row icon={icon('M12 21 a9 9 0 1 0 0 -18 a9 9 0 0 0 0 18 M12 11 v6 M12 7 h.01')} label="About Wasel" onPress={() => router.push('/(tabs)/(account)/about')} />
                </View>

                {/* Logout */}
                {isLoggedIn && (
                    <View style={[styles.card, styles.logoutCard]}>
                        <Row
                            icon={icon('M15 4 h3 a1 1 0 0 1 1 1 v14 a1 1 0 0 1 -1 1 h-3 M10 8 l-4 4 4 4 M6 12 h9', true)}
                            label="Log out"
                            danger
                            onPress={() => console.log('logout')}
                        />
                    </View>
                )}

                <Text style={styles.version}>Wasel v{APP_VERSION}</Text>
            </ScrollView>
        </View>
    );
};

const styles = StyleSheet.create({
    safe: { flex: 1, backgroundColor: colors.bg },

    headerSafe: {
        backgroundColor: colors.primary,
        borderBottomLeftRadius: 28,
        borderBottomRightRadius: 28,
        overflow: 'hidden',
    },
    header: {
        paddingHorizontal: space[5],
        paddingTop: space[3],
        paddingBottom: space[5],
        gap: space[4],
    },
    headerTitle: {
        color: colors.onPrimary,
        fontFamily: fonts.bold,
        fontSize: fontSize.xl,
    },

    profileRow: { flexDirection: 'row', alignItems: 'center', gap: space[3] },
    avatar: {
        width: 56, height: 56, borderRadius: radius.pill,
        backgroundColor: 'rgba(255,255,255,0.2)',
        alignItems: 'center', justifyContent: 'center',
    },
    avatarText: { color: colors.onPrimary, fontFamily: fonts.bold, fontSize: fontSize.lg },
    profileInfo: { flex: 1, gap: 2 },
    profileName: { color: colors.onPrimary, fontFamily: fonts.bold, fontSize: fontSize.lg },
    profileEmail: { color: 'rgba(255,255,255,0.8)', fontFamily: fonts.regular, fontSize: fontSize.sm },

    guestRow: { gap: space[3] },
    guestText: { color: 'rgba(255,255,255,0.85)', fontFamily: fonts.regular, fontSize: fontSize.base },
    guestButton: {
        alignSelf: 'flex-start',
        backgroundColor: colors.surface,
        paddingVertical: space[2], paddingHorizontal: space[5],
        borderRadius: radius.md,
    },
    guestButtonText: { color: colors.primary, fontFamily: fonts.bold, fontSize: fontSize.md },

    scroll: { padding: space[5], gap: space[2], paddingBottom: space[6] },

    sectionTitle: {
        color: colors.muted, fontFamily: fonts.bold, fontSize: fontSize.xs,
        letterSpacing: 1, textTransform: 'uppercase',
        marginTop: space[4], marginBottom: space[1], marginStart: space[1],
    },

    card: {
        backgroundColor: colors.surface, borderRadius: radius.lg,
        borderWidth: 1, borderColor: colors.border, overflow: 'hidden',
    },
    logoutCard: { marginTop: space[4] },

    row: {
        flexDirection: 'row', alignItems: 'center', gap: space[3],
        paddingHorizontal: space[4], minHeight: 56,
    },
    rowPressed: { backgroundColor: colors.primarySoft },
    rowIcon: { width: 24, alignItems: 'center' },
    rowLabel: { flex: 1, color: colors.ink, fontFamily: fonts.medium, fontSize: fontSize.base },
    rowValue: { color: colors.muted, fontFamily: fonts.regular, fontSize: fontSize.sm, marginEnd: space[1] },
    rowDanger: { color: colors.danger, fontFamily: fonts.bold },

    divider: { height: 1, backgroundColor: colors.border, marginStart: space[4] + 24 + space[3] },

    version: {
        textAlign: 'center', color: colors.muted,
        fontFamily: fonts.regular, fontSize: fontSize.xs, marginTop: space[5],
    },
});

export default AccountScreen;