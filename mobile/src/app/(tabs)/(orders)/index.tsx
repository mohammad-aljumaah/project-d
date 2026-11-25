import React from 'react';
import { View, StyleSheet, Text, ScrollView, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { router } from 'expo-router';
import Svg, { Path, Circle } from 'react-native-svg';
import { useTranslation } from 'react-i18next';

import { colors, fonts, fontSize, radius, space } from '../../../theme/tokens';
import { RouteBackdrop } from '../../../components/brand/RouteBackdrop';
import { OrderCard } from '../../../components/orders/OrderCard';
import { ActiveOrderCard } from '../../../components/orders/ActiveOrderCard';
import { ORDERS } from '../../../lib/mockData';

// TODO: real auth + orders
const isLoggedIn = true;

const ACTIVE = new Set(['pending', 'confirmed', 'preparing', 'out_for_delivery']);

const EmptyGlyph = () => (
    <Svg width={90} height={90} viewBox="0 0 90 90">
        <Circle cx="45" cy="45" r="30" fill="none" stroke={colors.border} strokeWidth={3} strokeDasharray="2 10" />
        <Path d="M32 42 h26 l-2 16 a2 2 0 0 1 -2 1.6 H36 a2 2 0 0 1 -2 -1.6 z" fill="none" stroke={colors.primary} strokeWidth={3} strokeLinejoin="round" />
        <Path d="M38 42 v-3 a7 7 0 0 1 14 0 v3" fill="none" stroke={colors.primary} strokeWidth={3} strokeLinecap="round" />
    </Svg>
);

const Header = () => {
    const { t } = useTranslation();

    return (
        <SafeAreaView edges={['top']} style={styles.headerSafe}>
            <View style={styles.header}>
                <Text style={styles.headerTitle}>{t('orders.title')}</Text>
            </View>
        </SafeAreaView>
    );
};

const OrdersScreen = () => {
    const { t } = useTranslation();
    const active = ORDERS.filter((o) => ACTIVE.has(o.status));
    const past = ORDERS.filter((o) => !ACTIVE.has(o.status));

    // guest
    if (!isLoggedIn) {
        return (
            <View style={styles.safe}>
                <StatusBar style="light" />
                <RouteBackdrop />
                <Header />
                <View style={styles.center}>
                    <EmptyGlyph />
                    <Text style={styles.emptyTitle}>{t('orders.signInTitle')}</Text>
                    <Text style={styles.emptyBody}>{t('orders.signInBody')}</Text>
                    <Pressable style={styles.cta} onPress={() => router.push('/(auth)')}>
                        <Text style={styles.ctaText}>{t('account.loginOrSignup')}</Text>
                    </Pressable>
                </View>
            </View>
        );
    }

    // empty
    if (ORDERS.length === 0) {
        return (
            <View style={styles.safe}>
                <StatusBar style="light" />
                <RouteBackdrop />
                <Header />
                <View style={styles.center}>
                    <EmptyGlyph />
                    <Text style={styles.emptyTitle}>{t('orders.emptyTitle')}</Text>
                    <Text style={styles.emptyBody}>{t('orders.emptyBody')}</Text>
                    <Pressable style={styles.cta} onPress={() => router.push('/(tabs)/(home)')}>
                        <Text style={styles.ctaText}>{t('orders.browseRestaurants')}</Text>
                    </Pressable>
                </View>
            </View>
        );
    }

    // list
    return (
        <View style={styles.safe}>
            <StatusBar style="light" />
            <RouteBackdrop />
            <Header />
            <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
                {active.length > 0 && (
                    <>
                        <Text style={styles.sectionTitle}>{t('orders.active')}</Text>
                        <View style={styles.list}>
                            {active.map((o) => (
                                <ActiveOrderCard
                                    key={o.id}
                                    order={o}
                                    onPress={() => router.push(`/(tabs)/(orders)/${o.id}`)}
                                />
                            ))}
                        </View>
                    </>
                )}

                {past.length > 0 && (
                    <>
                        <Text style={styles.sectionTitle}>{t('orders.pastOrders')}</Text>
                        <View style={styles.list}>
                            {past.map((o) => (
                                <OrderCard
                                    key={o.id}
                                    order={o}
                                    onPress={() => router.push(`/(tabs)/(orders)/${o.id}`)}
                                />
                            ))}
                        </View>
                    </>
                )}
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
    header: { paddingHorizontal: space[5], paddingTop: space[3], paddingBottom: space[5] },
    headerTitle: { color: colors.onPrimary, fontFamily: fonts.bold, fontSize: fontSize.xl },

    scroll: { padding: space[5], gap: space[3], paddingBottom: space[6] },
    sectionTitle: {
        color: colors.muted, fontFamily: fonts.bold, fontSize: fontSize.xs,
        letterSpacing: 1, textTransform: 'uppercase', marginTop: space[2], marginStart: space[1],
    },
    list: { gap: space[3] },

    center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: space[6], gap: space[3] },
    emptyTitle: { color: colors.ink, fontFamily: fonts.bold, fontSize: fontSize.lg, marginTop: space[2] },
    emptyBody: { color: colors.muted, fontFamily: fonts.regular, fontSize: fontSize.base, textAlign: 'center', lineHeight: 22 },
    cta: {
        minHeight: 52, marginTop: space[3], paddingHorizontal: space[6],
        alignItems: 'center', justifyContent: 'center',
        borderRadius: radius.md, backgroundColor: colors.primary,
    },
    ctaText: { color: colors.onPrimary, fontFamily: fonts.bold, fontSize: fontSize.md },
});

export default OrdersScreen;