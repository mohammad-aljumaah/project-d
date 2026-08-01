import React from 'react';
import { View, StyleSheet, Text, Pressable, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { router } from 'expo-router';
import Svg, { Path } from 'react-native-svg';

import { colors, fonts, fontSize, radius, space } from '../../../theme/tokens';
import { useUser } from '../../../lib/userStore';
import { KuwaitFlag } from '../../../components/brand/KuwaitFlag';

type Country = { code: string; name: string; Flag: React.FC<{ width?: number }> };

const COUNTRIES: Country[] = [
    { code: 'KW', name: 'Kuwait', Flag: KuwaitFlag },
    // add more here later — the screen already handles a list
];

const Check = () => (
    <Svg width={20} height={20} viewBox="0 0 24 24">
        <Path d="M5 12 l4 4 L19 7" fill="none" stroke={colors.primary} strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
);

const EditCountry = () => {
    const { user, updateUser } = useUser();

    const select = (name: string) => {
        updateUser({ country: name });
        router.back();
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
                    <Text style={styles.topTitle}>Country</Text>
                    <View style={styles.back} />
                </View>

                <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
                    <View style={styles.card}>
                        {COUNTRIES.map((c, i) => {
                            const selected = c.name === user.country;
                            return (
                                <React.Fragment key={c.code}>
                                    {i > 0 && <View style={styles.divider} />}
                                    <Pressable
                                        style={({ pressed }) => [styles.row, pressed && styles.rowPressed]}
                                        onPress={() => select(c.name)}
                                    >
                                        <View style={styles.flagWrap}>
                                            <c.Flag width={26} />
                                        </View>
                                        <Text style={styles.name}>{c.name}</Text>
                                        {selected && <Check />}
                                    </Pressable>
                                </React.Fragment>
                            );
                        })}
                    </View>

                    <Text style={styles.note}>
                        Wasel currently delivers in Kuwait. More countries coming soon.
                    </Text>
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

    card: {
        backgroundColor: colors.surface, borderRadius: radius.lg,
        borderWidth: 1, borderColor: colors.border, overflow: 'hidden',
    },
    row: {
        flexDirection: 'row', alignItems: 'center', gap: space[3],
        paddingHorizontal: space[4], minHeight: 60,
    },
    rowPressed: { backgroundColor: colors.primarySoft },
    flagWrap: {
        borderRadius: 3, overflow: 'hidden',
        borderWidth: 1, borderColor: colors.border,
    },
    name: { flex: 1, color: colors.ink, fontFamily: fonts.medium, fontSize: fontSize.base },

    divider: { height: 1, backgroundColor: colors.border, marginStart: space[4] },

    note: {
        color: colors.muted, fontFamily: fonts.regular, fontSize: fontSize.sm,
        textAlign: 'center', paddingHorizontal: space[4],
    },
});

export default EditCountry;