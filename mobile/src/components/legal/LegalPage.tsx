import React from 'react';
import { View, StyleSheet, Text, Pressable, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { router } from 'expo-router';
import Svg, { Path } from 'react-native-svg';

import { colors, fonts, fontSize, space } from '../../theme/tokens';

export type Section = { heading?: string; body: string };

const BackArrow = () => (
    <Svg width={22} height={22} viewBox="0 0 24 24">
        <Path d="M15 5 L8 12 L15 19" fill="none" stroke={colors.ink} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
);

const LegalPage = ({
                       title,
                       updated,
                       sections,
                   }: {
    title: string;
    updated: string;
    sections: Section[];
}) => {
    return (
        <View style={styles.safe}>
            <StatusBar style="dark" />
            <SafeAreaView edges={['top']} style={styles.flex}>
                <View style={styles.topBar}>
                    <Pressable onPress={() => router.back()} hitSlop={12} style={styles.back}>
                        <BackArrow />
                    </Pressable>
                    <Text style={styles.topTitle}>{title}</Text>
                    <View style={styles.back} />
                </View>

                <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
                    <Text style={styles.updated}>Last updated: {updated}</Text>

                    {sections.map((s, i) => (
                        <View key={i} style={styles.section}>
                            {s.heading && <Text style={styles.heading}>{s.heading}</Text>}
                            <Text style={styles.body}>{s.body}</Text>
                        </View>
                    ))}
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
    scroll: { padding: space[5], paddingBottom: space[6], gap: space[4] },
    updated: { color: colors.muted, fontFamily: fonts.regular, fontSize: fontSize.sm },
    section: { gap: space[2] },
    heading: { color: colors.ink, fontFamily: fonts.bold, fontSize: fontSize.md },
    body: { color: colors.text, fontFamily: fonts.regular, fontSize: fontSize.base, lineHeight: 24 },
});

export { LegalPage };