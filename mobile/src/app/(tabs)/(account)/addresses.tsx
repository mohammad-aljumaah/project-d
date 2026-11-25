import React, { useCallback, useState } from 'react';
import { View, StyleSheet, Text, Pressable, ScrollView, ActivityIndicator, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { router, useFocusEffect } from 'expo-router';
import Svg, { Path } from 'react-native-svg';

import { colors, fonts, fontSize, radius, space } from '../../../theme/tokens';
import { addressesApi, type ApiAddress } from '../../../api/addresses';
import { ApiError } from '../../../api/client';

const BackArrow = () => (
    <Svg width={22} height={22} viewBox="0 0 24 24">
        <Path d="M15 5 L8 12 L15 19" fill="none" stroke={colors.ink} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
);

const PinIcon = () => (
    <Svg width={20} height={20} viewBox="0 0 24 24">
        <Path d="M12 21 C12 21 5 14.5 5 9.5 A7 7 0 0 1 19 9.5 C19 14.5 12 21 12 21 Z" fill="none" stroke={colors.primary} strokeWidth={1.8} strokeLinejoin="round" />
        <Path d="M12 12 a2.5 2.5 0 1 0 0 -5 a2.5 2.5 0 0 0 0 5" fill="none" stroke={colors.primary} strokeWidth={1.8} />
    </Svg>
);

const oneLine = (a: ApiAddress) =>
    `${a.area}, Block ${a.block}, St ${a.street}, Bldg ${a.building_number}`;

const AddressesScreen = () => {
    const [addresses, setAddresses] = useState<ApiAddress[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const load = useCallback(async () => {
        setError(null);
        try {
            const list = await addressesApi.list();
            setAddresses(list);
        } catch (e) {
            setError(e instanceof ApiError ? e.message : 'Could not load addresses');
        } finally {
            setLoading(false);
        }
    }, []);

    // reload every time the screen regains focus (e.g. after adding one)
    useFocusEffect(useCallback(() => { load(); }, [load]));

    const onDelete = (a: ApiAddress) => {
        Alert.alert('Delete address?', 'This can\u2019t be undone.', [
            { text: 'Cancel', style: 'cancel' },
            {
                text: 'Delete', style: 'destructive',
                onPress: async () => {
                    try {
                        await addressesApi.remove(a.id);
                        setAddresses((prev) => prev.filter((x) => x.id !== a.id));
                    } catch {
                        Alert.alert('Couldn\u2019t delete', 'Please try again.');
                    }
                },
            },
        ]);
    };

    return (
        <View style={styles.safe}>
            <StatusBar style="dark" />
            <SafeAreaView edges={['top']} style={styles.flex}>
                <View style={styles.topBar}>
                    <Pressable onPress={() => router.back()} hitSlop={12} style={styles.back}>
                        <BackArrow />
                    </Pressable>
                    <Text style={styles.topTitle}>My Addresses</Text>
                    <View style={styles.back} />
                </View>

                {loading ? (
                    <View style={styles.center}><ActivityIndicator color={colors.primary} /></View>
                ) : error ? (
                    <View style={styles.center}>
                        <Text style={styles.errorText}>{error}</Text>
                        <Pressable style={styles.retry} onPress={load}>
                            <Text style={styles.retryText}>Retry</Text>
                        </Pressable>
                    </View>
                ) : addresses.length === 0 ? (
                    <View style={styles.center}>
                        <PinIcon />
                        <Text style={styles.emptyTitle}>No addresses yet</Text>
                        <Text style={styles.emptyBody}>Add a delivery address to get started.</Text>
                    </View>
                ) : (
                    <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
                        {addresses.map((a) => (
                            <Pressable
                                key={a.id}
                                style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}
                                onPress={() => router.push(`/(tabs)/(account)/edit-address?id=${a.id}`)}
                            >
                                <View style={styles.cardIcon}><PinIcon /></View>
                                <View style={styles.cardBody}>
                                    <View style={styles.cardTop}>
                                        <Text style={styles.cardLabel}>{a.label || a.area}</Text>
                                        {a.is_default && (
                                            <View style={styles.defaultTag}>
                                                <Text style={styles.defaultText}>Default</Text>
                                            </View>
                                        )}
                                    </View>
                                    <Text style={styles.cardAddr} numberOfLines={2}>{oneLine(a)}</Text>
                                </View>
                            </Pressable>
                        ))}
                    </ScrollView>
                )}

                {/* add button */}
                <Pressable
                    style={styles.addButton}
                    onPress={() => router.push('/(tabs)/(account)/edit-address')}
                >
                    <Svg width={20} height={20} viewBox="0 0 24 24">
                        <Path d="M12 5 v14 M5 12 h14" fill="none" stroke={colors.onPrimary} strokeWidth={2.2} strokeLinecap="round" />
                    </Svg>
                    <Text style={styles.addText}>Add new address</Text>
                </Pressable>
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

    center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: space[6], gap: space[2] },
    errorText: { color: colors.danger, fontFamily: fonts.regular, fontSize: fontSize.base, textAlign: 'center' },
    retry: { marginTop: space[3], paddingVertical: space[2], paddingHorizontal: space[5], borderRadius: radius.md, borderWidth: 1, borderColor: colors.primary },
    retryText: { color: colors.primary, fontFamily: fonts.bold, fontSize: fontSize.base },
    emptyTitle: { color: colors.ink, fontFamily: fonts.bold, fontSize: fontSize.lg, marginTop: space[2] },
    emptyBody: { color: colors.muted, fontFamily: fonts.regular, fontSize: fontSize.base, textAlign: 'center' },

    scroll: { padding: space[5], gap: space[3] },
    card: {
        flexDirection: 'row', gap: space[3], padding: space[4],
        backgroundColor: colors.surface, borderRadius: radius.lg,
        borderWidth: 1, borderColor: colors.border,
    },
    cardPressed: { backgroundColor: colors.primarySoft },
    cardIcon: {
        width: 40, height: 40, borderRadius: radius.md, backgroundColor: colors.primarySoft,
        alignItems: 'center', justifyContent: 'center',
    },
    cardBody: { flex: 1, gap: 4 },
    cardTop: { flexDirection: 'row', alignItems: 'center', gap: space[2] },
    cardLabel: { color: colors.ink, fontFamily: fonts.bold, fontSize: fontSize.base },
    defaultTag: { backgroundColor: colors.primarySoft, borderRadius: radius.pill, paddingVertical: 2, paddingHorizontal: space[2] },
    defaultText: { color: colors.primary, fontFamily: fonts.bold, fontSize: 10 },
    cardAddr: { color: colors.muted, fontFamily: fonts.regular, fontSize: fontSize.sm, lineHeight: 20 },

    addButton: {
        flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: space[2],
        margin: space[5], minHeight: 54, borderRadius: radius.md, backgroundColor: colors.primary,
    },
    addText: { color: colors.onPrimary, fontFamily: fonts.bold, fontSize: fontSize.md },
});

export default AddressesScreen;