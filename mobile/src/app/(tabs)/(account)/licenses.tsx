import React from 'react';
import { View, StyleSheet, Text, Pressable, ScrollView, Linking } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { router } from 'expo-router';
import Svg, { Path } from 'react-native-svg';

import { colors, fonts, fontSize, radius, space } from '../../../theme/tokens';

const PACKAGES = [
    { name: 'React Native', license: 'MIT', url: 'https://github.com/facebook/react-native' },
    { name: 'Expo', license: 'MIT', url: 'https://github.com/expo/expo' },
    { name: 'Expo Router', license: 'MIT', url: 'https://github.com/expo/expo' },
    { name: 'react-native-svg', license: 'MIT', url: 'https://github.com/software-mansion/react-native-svg' },
    { name: 'react-native-pager-view', license: 'MIT', url: 'https://github.com/callstack/react-native-pager-view' },
    { name: 'react-native-safe-area-context', license: 'MIT', url: 'https://github.com/th3rdwave/react-native-safe-area-context' },
    { name: 'IBM Plex Sans Arabic', license: 'OFL-1.1', url: 'https://github.com/IBM/plex' },
];

const BackArrow = () => (
    <Svg width={22} height={22} viewBox="0 0 24 24">
        <Path d="M15 5 L8 12 L15 19" fill="none" stroke={colors.ink} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
);

const LicensesScreen = () => (
    <View style={styles.safe}>
        <StatusBar style="dark" />
        <SafeAreaView edges={['top']} style={styles.flex}>
            <View style={styles.topBar}>
                <Pressable onPress={() => router.back()} hitSlop={12} style={styles.back}>
                    <BackArrow />
                </Pressable>
                <Text style={styles.topTitle}>Licenses</Text>
                <View style={styles.back} />
            </View>

            <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
                <Text style={styles.intro}>
                    Wasel is built with the help of these open-source projects. We're grateful to their communities.
                </Text>

                <View style={styles.card}>
                    {PACKAGES.map((p, i) => (
                        <React.Fragment key={p.name}>
                            {i > 0 && <View style={styles.divider} />}
                            <Pressable
                                style={({ pressed }) => [styles.row, pressed && styles.rowPressed]}
                                onPress={() => Linking.openURL(p.url)}
                            >
                                <View style={styles.rowText}>
                                    <Text style={styles.name}>{p.name}</Text>
                                    <Text style={styles.license}>{p.license} License</Text>
                                </View>
                                <Svg width={16} height={16} viewBox="0 0 24 24">
                                    <Path d="M14 4 h6 v6 M20 4 L11 13 M18 13 v6 a1 1 0 0 1 -1 1 H5 a1 1 0 0 1 -1 -1 V7 a1 1 0 0 1 1 -1 h6" fill="none" stroke={colors.muted} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" />
                                </Svg>
                            </Pressable>
                        </React.Fragment>
                    ))}
                </View>
            </ScrollView>
        </SafeAreaView>
    </View>
);

const styles = StyleSheet.create({
    safe: { flex: 1, backgroundColor: colors.bg },
    flex: { flex: 1 },
    topBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: space[4], paddingVertical: space[3] },
    back: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
    topTitle: { color: colors.ink, fontFamily: fonts.bold, fontSize: fontSize.md },
    scroll: { padding: space[5], gap: space[4] },
    intro: { color: colors.muted, fontFamily: fonts.regular, fontSize: fontSize.base, lineHeight: 22 },
    card: { backgroundColor: colors.surface, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.border, overflow: 'hidden' },
    row: { flexDirection: 'row', alignItems: 'center', gap: space[3], paddingHorizontal: space[4], minHeight: 60 },
    rowPressed: { backgroundColor: colors.primarySoft },
    rowText: { flex: 1, gap: 2 },
    name: { color: colors.ink, fontFamily: fonts.medium, fontSize: fontSize.base },
    license: { color: colors.muted, fontFamily: fonts.regular, fontSize: fontSize.sm },
    divider: { height: 1, backgroundColor: colors.border, marginStart: space[4] },
});

export default LicensesScreen;