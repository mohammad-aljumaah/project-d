import React from 'react';
import { View, StyleSheet, Text, Pressable, ScrollView, Linking } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { router } from 'expo-router';
import Svg, { Path, Circle } from 'react-native-svg';

import { colors, fonts, fontSize, radius, space } from '../../../theme/tokens';
import { WaselWordmark } from '../../../components/brand/WaselWordmark';

const APP_VERSION = '1.0.0';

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

const AboutScreen = () => {
    const links = [
        { label: 'Terms of Service', onPress: () => router.push('/(tabs)/(account)/terms') },
        { label: 'Privacy Policy', onPress: () => router.push('/(tabs)/(account)/privacy') },
        { label: 'Licenses', onPress: () => router.push('/(tabs)/(account)/licenses') },
    ];

    return (
        <View style={styles.safe}>
            <StatusBar style="dark" />
            <SafeAreaView edges={['top']} style={styles.flex}>
                <View style={styles.topBar}>
                    <Pressable onPress={() => router.back()} hitSlop={12} style={styles.back}>
                        <BackArrow />
                    </Pressable>
                    <Text style={styles.topTitle}>About Wasel</Text>
                    <View style={styles.back} />
                </View>

                <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
                    <View style={styles.brandBlock}>
                        <WaselWordmark width={200} textColor={colors.ink} routeColor={colors.primary} />
                        <Text style={styles.tagline}>Food, delivered. It arrives.</Text>
                        <Text style={styles.version}>Version {APP_VERSION}</Text>
                    </View>

                    <Text style={styles.body}>
                        Wasel connects you with the best restaurants around you and brings your
                        favorite food straight to your door. Browse by cuisine or category, order
                        in a few taps, and follow your delivery live — every step of the way.
                    </Text>

                    <View style={styles.card}>
                        {links.map((l, i) => (
                            <React.Fragment key={l.label}>
                                {i > 0 && <View style={styles.divider} />}
                                <Pressable style={({ pressed }) => [styles.row, pressed && styles.rowPressed]} onPress={l.onPress}>
                                    <Text style={styles.rowLabel}>{l.label}</Text>
                                    <Chevron />
                                </Pressable>
                            </React.Fragment>
                        ))}
                    </View>

                    <Text style={styles.copyright}>© 2026 Wasel. All rights reserved.</Text>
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
    scroll: { padding: space[5], gap: space[4] },
    brandBlock: { alignItems: 'center', gap: space[2], paddingVertical: space[5] },
    tagline: { color: colors.muted, fontFamily: fonts.medium, fontSize: fontSize.base },
    version: { color: colors.muted, fontFamily: fonts.regular, fontSize: fontSize.sm, marginTop: space[1] },
    body: { color: colors.text, fontFamily: fonts.regular, fontSize: fontSize.base, lineHeight: 24, textAlign: 'center' },
    card: { backgroundColor: colors.surface, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.border, overflow: 'hidden', marginTop: space[2] },
    row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: space[4], minHeight: 54 },
    rowPressed: { backgroundColor: colors.primarySoft },
    rowLabel: { color: colors.ink, fontFamily: fonts.medium, fontSize: fontSize.base },
    divider: { height: 1, backgroundColor: colors.border, marginStart: space[4] },
    copyright: { color: colors.muted, fontFamily: fonts.regular, fontSize: fontSize.xs, textAlign: 'center', marginTop: space[3] },
});

export default AboutScreen;