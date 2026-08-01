import React from 'react';
import { View, StyleSheet, Text, Pressable, ScrollView, Linking } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { router } from 'expo-router';
import Svg, { Path, Circle } from 'react-native-svg';

import { colors, fonts, fontSize, radius, space } from '../../../theme/tokens';
import { RouteBackdrop } from '../../../components/brand/RouteBackdrop';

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

type Method = { icon: string; label: string; value: string; onPress: () => void };

const ContactScreen = () => {
    const methods: Method[] = [
        {
            icon: 'M4 5 h16 a1 1 0 0 1 1 1 v11 a1 1 0 0 1 -1 1 H4 a1 1 0 0 1 -1 -1 V6 a1 1 0 0 1 1 -1 M3.5 6 L12 12 L20.5 6',
            label: 'Email us', value: 'support@wasel.app',
            onPress: () => Linking.openURL('mailto:support@wasel.app'),
        },
        {
            icon: 'M4 5 c0 9 6 15 15 15 a1.5 1.5 0 0 0 1.5 -1.5 v-3 a1 1 0 0 0 -1 -1 l-3.5 -.5 a1 1 0 0 0 -1 .5 l-1 1.5 a11 11 0 0 1 -5 -5 l1.5 -1 a1 1 0 0 0 .5 -1 L11 5.5 a1 1 0 0 0 -1 -1 H6.5 A1.5 1.5 0 0 0 5 5',
            label: 'Call us', value: '+965 1800 000',
            onPress: () => Linking.openURL('tel:+9651800000'),
        },
        {
            icon: 'M12 3 a9 9 0 0 0 -8 13 L3 21 l5 -1 a9 9 0 1 0 4 -17 M8.5 11 h.01 M12 11 h.01 M15.5 11 h.01',
            label: 'WhatsApp', value: 'Chat with support',
            onPress: () => Linking.openURL('https://wa.me/9651800000'),
        },
    ];

    return (
        <View style={styles.safe}>
            <StatusBar style="dark" />
            <RouteBackdrop />
            <SafeAreaView edges={['top']} style={styles.flex}>
                <View style={styles.topBar}>
                    <Pressable onPress={() => router.back()} hitSlop={12} style={styles.back}>
                        <BackArrow />
                    </Pressable>
                    <Text style={styles.topTitle}>Contact us</Text>
                    <View style={styles.back} />
                </View>

                <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
                    <Text style={styles.lead}>We're here to help</Text>
                    <Text style={styles.sub}>Reach our support team any time — we usually reply within a few minutes.</Text>

                    <View style={styles.card}>
                        {methods.map((m, i) => (
                            <React.Fragment key={m.label}>
                                {i > 0 && <View style={styles.divider} />}
                                <Pressable style={({ pressed }) => [styles.row, pressed && styles.rowPressed]} onPress={m.onPress}>
                                    <View style={styles.iconTile}>
                                        <Svg width={22} height={22} viewBox="0 0 24 24">
                                            <Path d={m.icon} fill="none" stroke={colors.primary} strokeWidth={1.9} strokeLinecap="round" strokeLinejoin="round" />
                                        </Svg>
                                    </View>
                                    <View style={styles.rowText}>
                                        <Text style={styles.rowLabel}>{m.label}</Text>
                                        <Text style={styles.rowValue}>{m.value}</Text>
                                    </View>
                                    <Chevron />
                                </Pressable>
                            </React.Fragment>
                        ))}
                    </View>

                    <Text style={styles.hours}>Support hours: 9:00 AM – 12:00 AM, every day</Text>
                </ScrollView>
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
    scroll: { padding: space[5], gap: space[3] },
    lead: { color: colors.ink, fontFamily: fonts.bold, fontSize: fontSize.xl },
    sub: { color: colors.muted, fontFamily: fonts.regular, fontSize: fontSize.base, lineHeight: 22, marginBottom: space[2] },
    card: { backgroundColor: colors.surface, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.border, overflow: 'hidden' },
    row: { flexDirection: 'row', alignItems: 'center', gap: space[3], paddingHorizontal: space[4], minHeight: 68 },
    rowPressed: { backgroundColor: colors.primarySoft },
    iconTile: { width: 44, height: 44, borderRadius: radius.md, backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center' },
    rowText: { flex: 1, gap: 2 },
    rowLabel: { color: colors.ink, fontFamily: fonts.medium, fontSize: fontSize.base },
    rowValue: { color: colors.muted, fontFamily: fonts.regular, fontSize: fontSize.sm },
    divider: { height: 1, backgroundColor: colors.border, marginStart: space[4] + 44 + space[3] },
    hours: { color: colors.muted, fontFamily: fonts.regular, fontSize: fontSize.sm, textAlign: 'center', marginTop: space[2] },
});

export default ContactScreen;