import React, { useEffect, useRef } from 'react';
import { View, StyleSheet, Text, Pressable, ScrollView, Animated, Easing, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { router, useLocalSearchParams } from 'expo-router';
import Svg, { Circle, Line, Path, Rect } from 'react-native-svg';

import { colors, fonts, fontSize, radius, space } from '../../../theme/tokens';
import { ORDERS } from '../../../lib/mockData';
import type { OrderStatus } from '../../../components/orders/OrderCard';

const kd = (fils: number) => `KD ${(fils / 1000).toFixed(3)}`;

const STEPS: { label: string; statuses: OrderStatus[] }[] = [
    { label: 'Confirmed', statuses: ['pending', 'confirmed'] },
    { label: 'Preparing', statuses: ['preparing'] },
    { label: 'On the way', statuses: ['out_for_delivery'] },
    { label: 'Delivered', statuses: ['delivered'] },
];
const stepIndex = (s: OrderStatus) => STEPS.findIndex((x) => x.statuses.includes(s));

const LINE_ITEMS = [
    { name: 'Classic Cheeseburger', qty: 2, priceFils: 1500 },
    { name: 'Crispy Fries', qty: 1, priceFils: 750 },
    { name: 'Cola', qty: 1, priceFils: 500 },
];

const PAYMENT_LABEL: Record<string, string> = {
    cash: 'Cash on delivery',
    knet: 'KNET',
    card: 'Credit / debit card',
};

const BackArrow = () => (
    <Svg width={22} height={22} viewBox="0 0 24 24">
        <Path d="M15 5 L8 12 L15 19" fill="none" stroke={colors.ink} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
);

const PaymentIcon = ({ method }: { method: string }) => {
    if (method === 'cash') {
        return (
            <Svg width={20} height={20} viewBox="0 0 24 24">
                <Rect x="3" y="6" width="18" height="12" rx="2" fill="none" stroke={colors.primary} strokeWidth={1.8} />
                <Circle cx="12" cy="12" r="2.5" fill="none" stroke={colors.primary} strokeWidth={1.8} />
            </Svg>
        );
    }
    return (
        <Svg width={20} height={20} viewBox="0 0 24 24">
            <Rect x="3" y="5" width="18" height="14" rx="2" fill="none" stroke={colors.primary} strokeWidth={1.8} />
            <Line x1="3" y1="9" x2="21" y2="9" stroke={colors.primary} strokeWidth={1.8} />
        </Svg>
    );
};

const OrderTrackingScreen = () => {
    const { id } = useLocalSearchParams<{ id: string }>();
    const order = ORDERS.find((o) => o.id === id) ?? ORDERS[0];
    const current = stepIndex(order.status);
    const isDelivered = order.status === 'delivered';
    const isCancelled = order.status === 'cancelled';
    const canCancel = order.status === 'pending' || order.status === 'confirmed';

    const t = useRef(new Animated.Value(0)).current;
    useEffect(() => {
        if (isDelivered || isCancelled) return;
        const loop = Animated.loop(
            Animated.timing(t, {
                toValue: 1,
                duration: 4000,
                easing: Easing.inOut(Easing.quad),
                useNativeDriver: false,
            })
        );
        loop.start();
        return () => loop.stop();
    }, [t, isDelivered, isCancelled]);

    const riderX = t.interpolate({ inputRange: [0, 1], outputRange: [70, 250] });
    const riderY = t.interpolate({ inputRange: [0, 1], outputRange: [250, 90] });

    const subtotal = LINE_ITEMS.reduce((s, i) => s + i.priceFils * i.qty, 0);
    const deliveryFee = 500;
    const discount = order.voucherDiscountFils ?? 0;
    const total = subtotal + deliveryFee - discount;

    const confirmCancel = () => {
        Alert.alert(
            'Cancel this order?',
            'This can\u2019t be undone. Any voucher used will be returned.',
            [
                { text: 'Keep order', style: 'cancel' },
                {
                    text: 'Cancel order',
                    style: 'destructive',
                    onPress: () => {
                        // TODO: api.orders.cancel(order.id)
                        console.log('cancelled', order.id);
                        router.back();
                    },
                },
            ]
        );
    };

    return (
        <View style={styles.safe}>
            <StatusBar style="dark" />

            <SafeAreaView edges={['top']} style={styles.topBarSafe}>
                <View style={styles.topBar}>
                    <Pressable onPress={() => router.back()} hitSlop={12} style={styles.back}>
                        <BackArrow />
                    </Pressable>
                    <Text style={styles.topTitle}>Order #{order.id}</Text>
                    <View style={styles.back} />
                </View>
            </SafeAreaView>

            <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
                {/* ---- MAP ---- */}
                <View style={styles.map}>
                    <Svg style={StyleSheet.absoluteFill} viewBox="0 0 320 340" preserveAspectRatio="none">
                        <Line x1="0" y1="80" x2="320" y2="72" stroke={colors.surface} strokeWidth="14" />
                        <Line x1="0" y1="180" x2="320" y2="188" stroke={colors.surface} strokeWidth="16" />
                        <Line x1="0" y1="280" x2="320" y2="272" stroke={colors.surface} strokeWidth="13" />
                        <Line x1="90" y1="0" x2="82" y2="340" stroke={colors.surface} strokeWidth="14" />
                        <Line x1="210" y1="0" x2="218" y2="340" stroke={colors.surface} strokeWidth="16" />
                        <Rect x="110" y="90" width="56" height="44" rx="10" fill={colors.primary} opacity={0.12} />
                        <Path d="M70 250 C 110 210, 130 180, 165 160" fill="none" stroke={colors.primary} strokeWidth={4.5} strokeLinecap="round" />
                        <Path d="M165 160 C 200 140, 230 110, 250 90" fill="none" stroke={colors.primary} strokeWidth={4.5} strokeLinecap="round" strokeDasharray="1 12" />
                    </Svg>

                    <View style={[styles.mapPin, { top: '70%', start: '17%' }]}>
                        <Svg width={20} height={20} viewBox="0 0 24 24">
                            <Path d="M4 10 h16 v9 a1 1 0 0 1 -1 1 H5 a1 1 0 0 1 -1 -1 z M4 10 L6 5 h12 l2 5" fill="none" stroke={colors.ink} strokeWidth={1.8} strokeLinejoin="round" />
                        </Svg>
                    </View>

                    <View style={[styles.mapPin, { top: '18%', end: '17%' }]}>
                        <Svg width={20} height={20} viewBox="0 0 24 24">
                            <Path d="M12 4 L20 11 v8 h-5 v-5 h-6 v5 H4 v-8 z" fill="none" stroke={colors.ink} strokeWidth={1.8} strokeLinejoin="round" />
                        </Svg>
                    </View>

                    {!isDelivered && !isCancelled && (
                        <Animated.View
                            style={[
                                styles.rider,
                                {
                                    left: riderX.interpolate({ inputRange: [0, 320], outputRange: ['0%', '100%'] }),
                                    top: riderY.interpolate({ inputRange: [0, 340], outputRange: ['0%', '100%'] }),
                                },
                            ]}
                        >
                            <Svg width={22} height={22} viewBox="0 0 24 24">
                                <Path d="M6 18.5 a2.5 2.5 0 1 0 0 -0.01 M18 18.5 a2.5 2.5 0 1 0 0 -0.01" fill="none" stroke={colors.onPrimary} strokeWidth={1.8} />
                                <Path d="M6 18.5 L10.5 18.5 L13.5 12 M18 18.5 L14 12 h-3.5 M13.5 12 h2.5 l1 -1.5" fill="none" stroke={colors.onPrimary} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" />
                                <Path d="M3.5 9 h4 v3.5 h-4 z" fill={colors.onPrimary} />
                            </Svg>
                        </Animated.View>
                    )}
                </View>

                <View style={styles.content}>
                    {/* ---- STATUS BANNER ---- */}
                    {isCancelled ? (
                        <View style={styles.banner}>
                            <Text style={styles.bannerTitle}>Order cancelled</Text>
                            <Text style={styles.bannerSub}>This order was cancelled.</Text>
                        </View>
                    ) : isDelivered ? (
                        <View style={styles.banner}>
                            <Text style={styles.bannerTitle}>Delivered</Text>
                            <Text style={styles.bannerSub}>Your order arrived. Enjoy!</Text>
                        </View>
                    ) : (
                        <View style={styles.banner}>
                            <Text style={styles.bannerTitle}>{STEPS[current]?.label ?? 'On the way'}</Text>
                            {order.etaMinutes != null && (
                                <Text style={styles.bannerSub}>Arriving in about {order.etaMinutes} minutes</Text>
                            )}
                        </View>
                    )}

                    {/* ---- STEPPER ---- */}
                    {!isCancelled && (
                        <View style={styles.card}>
                            {STEPS.map((s, i) => {
                                const done = i < current || isDelivered;
                                const active = i === current && !isDelivered;
                                return (
                                    <View key={s.label} style={styles.stepRow}>
                                        <View style={styles.stepLeft}>
                                            <View style={[styles.stepNode, (done || active) && styles.stepNodeOn]}>
                                                {done && (
                                                    <Svg width={12} height={12} viewBox="0 0 24 24">
                                                        <Path d="M5 12 l4 4 L19 7" fill="none" stroke={colors.onPrimary} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
                                                    </Svg>
                                                )}
                                            </View>
                                            {i < STEPS.length - 1 && <View style={[styles.stepLine, done && styles.stepLineOn]} />}
                                        </View>
                                        <Text style={[styles.stepText, (done || active) && styles.stepTextOn]}>{s.label}</Text>
                                    </View>
                                );
                            })}
                        </View>
                    )}

                    {/* ---- FROM ---- */}
                    <Text style={styles.sectionTitle}>From</Text>
                    <View style={styles.card}>
                        <Text style={styles.restaurantName}>{order.restaurantName}</Text>
                    </View>

                    {/* ---- RECEIPT ---- */}
                    <Text style={styles.sectionTitle}>Order summary</Text>
                    <View style={styles.card}>
                        <View style={styles.receiptInner}>
                            {LINE_ITEMS.map((it, i) => (
                                <View key={i} style={styles.itemRow}>
                                    <Text style={styles.itemQty}>{it.qty}×</Text>
                                    <Text style={styles.itemName}>{it.name}</Text>
                                    <Text style={styles.itemPrice}>{kd(it.priceFils * it.qty)}</Text>
                                </View>
                            ))}

                            <View style={styles.receiptDivider} />

                            <View style={styles.totalRow}>
                                <Text style={styles.totalLabel}>Subtotal</Text>
                                <Text style={styles.totalValue}>{kd(subtotal)}</Text>
                            </View>
                            <View style={styles.totalRow}>
                                <Text style={styles.totalLabel}>Delivery</Text>
                                <Text style={styles.totalValue}>{kd(deliveryFee)}</Text>
                            </View>
                            {discount > 0 && (
                                <View style={styles.totalRow}>
                                    <View style={styles.voucherLabel}>
                                        <Text style={styles.totalLabel}>Discount</Text>
                                        {order.voucherCode && (
                                            <View style={styles.voucherTag}>
                                                <Text style={styles.voucherTagText}>{order.voucherCode}</Text>
                                            </View>
                                        )}
                                    </View>
                                    <Text style={[styles.totalValue, { color: colors.primary }]}>−{kd(discount)}</Text>
                                </View>
                            )}

                            <View style={styles.receiptDivider} />

                            <View style={styles.totalRow}>
                                <Text style={styles.grandLabel}>Total</Text>
                                <Text style={styles.grandValue}>{kd(total)}</Text>
                            </View>
                        </View>
                    </View>

                    {/* ---- PAYMENT ---- */}
                    <Text style={styles.sectionTitle}>Payment</Text>
                    <View style={styles.card}>
                        <View style={styles.payRow}>
                            <PaymentIcon method={order.paymentMethod} />
                            <Text style={styles.payText}>{PAYMENT_LABEL[order.paymentMethod]}</Text>
                            <Text style={styles.payAmount}>{kd(total)}</Text>
                        </View>
                    </View>

                    {/* ---- REORDER (delivered) ---- */}
                    {isDelivered && (
                        <Pressable style={styles.reorderBtn} onPress={() => console.log('reorder')}>
                            <Text style={styles.reorderText}>Reorder</Text>
                        </Pressable>
                    )}

                    {/* ---- CANCEL (stage-aware) ---- */}
                    {canCancel ? (
                        <Pressable style={styles.cancelBtn} onPress={confirmCancel}>
                            <Text style={styles.cancelText}>Cancel order</Text>
                        </Pressable>
                    ) : !isDelivered && !isCancelled ? (
                        <View style={styles.cancelLocked}>
                            <Text style={styles.cancelLockedText}>
                                This order is being prepared and can no longer be cancelled.
                            </Text>
                        </View>
                    ) : null}

                    <Pressable style={styles.helpRow} onPress={() => router.push('/(tabs)/(account)/contact')}>
                        <Text style={styles.helpText}>Need help with this order?</Text>
                    </Pressable>
                </View>
            </ScrollView>
        </View>
    );
};

const styles = StyleSheet.create({
    safe: { flex: 1, backgroundColor: colors.bg },

    topBarSafe: { backgroundColor: colors.bg },
    topBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: space[4], paddingVertical: space[3] },
    back: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
    topTitle: { color: colors.ink, fontFamily: fonts.bold, fontSize: fontSize.md },

    scroll: { paddingBottom: space[6] },

    map: { height: 260, backgroundColor: colors.primarySoft, overflow: 'hidden' },
    mapPin: { position: 'absolute', width: 40, height: 40, alignItems: 'center', justifyContent: 'center', borderRadius: radius.pill, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border },
    rider: { position: 'absolute', width: 40, height: 40, marginLeft: -20, marginTop: -20, alignItems: 'center', justifyContent: 'center', borderRadius: radius.pill, backgroundColor: colors.primary, borderWidth: 3, borderColor: colors.surface },

    content: { padding: space[5], gap: space[3] },

    banner: { alignItems: 'center', paddingVertical: space[3], gap: 4 },
    bannerTitle: { color: colors.ink, fontFamily: fonts.bold, fontSize: fontSize.xl },
    bannerSub: { color: colors.muted, fontFamily: fonts.regular, fontSize: fontSize.base },

    card: { backgroundColor: colors.surface, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.border, padding: space[4] },

    stepRow: { flexDirection: 'row', gap: space[3] },
    stepLeft: { alignItems: 'center', width: 24 },
    stepNode: { width: 24, height: 24, borderRadius: radius.pill, borderWidth: 2, borderColor: colors.border, backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center' },
    stepNodeOn: { backgroundColor: colors.primary, borderColor: colors.primary },
    stepLine: { width: 2, flex: 1, minHeight: 24, backgroundColor: colors.border, marginVertical: 2 },
    stepLineOn: { backgroundColor: colors.primary },
    stepText: { color: colors.muted, fontFamily: fonts.medium, fontSize: fontSize.base, paddingBottom: space[4], paddingTop: 1 },
    stepTextOn: { color: colors.ink, fontFamily: fonts.bold },

    sectionTitle: { color: colors.muted, fontFamily: fonts.bold, fontSize: fontSize.xs, letterSpacing: 1, textTransform: 'uppercase', marginTop: space[3], marginStart: space[1] },

    restaurantName: { color: colors.ink, fontFamily: fonts.bold, fontSize: fontSize.md },

    receiptInner: { gap: space[2] },
    itemRow: { flexDirection: 'row', alignItems: 'center', gap: space[2] },
    itemQty: { color: colors.primary, fontFamily: fonts.bold, fontSize: fontSize.base, width: 28 },
    itemName: { flex: 1, color: colors.ink, fontFamily: fonts.regular, fontSize: fontSize.base },
    itemPrice: { color: colors.ink, fontFamily: fonts.medium, fontSize: fontSize.base },
    receiptDivider: { height: 1, backgroundColor: colors.border, marginVertical: space[1] },
    totalRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    totalLabel: { color: colors.muted, fontFamily: fonts.regular, fontSize: fontSize.base },
    totalValue: { color: colors.ink, fontFamily: fonts.regular, fontSize: fontSize.base },
    grandLabel: { color: colors.ink, fontFamily: fonts.bold, fontSize: fontSize.md },
    grandValue: { color: colors.ink, fontFamily: fonts.bold, fontSize: fontSize.md },

    voucherLabel: { flexDirection: 'row', alignItems: 'center', gap: space[2] },
    voucherTag: { backgroundColor: colors.primarySoft, borderRadius: radius.sm, paddingVertical: 2, paddingHorizontal: space[2] },
    voucherTagText: { color: colors.primary, fontFamily: fonts.bold, fontSize: 10, letterSpacing: 0.5 },

    payRow: { flexDirection: 'row', alignItems: 'center', gap: space[3] },
    payText: { flex: 1, color: colors.ink, fontFamily: fonts.medium, fontSize: fontSize.base },
    payAmount: { color: colors.ink, fontFamily: fonts.bold, fontSize: fontSize.base },

    reorderBtn: { minHeight: 54, marginTop: space[3], alignItems: 'center', justifyContent: 'center', borderRadius: radius.md, backgroundColor: colors.primary },
    reorderText: { color: colors.onPrimary, fontFamily: fonts.bold, fontSize: fontSize.md },

    cancelBtn: { minHeight: 54, marginTop: space[3], alignItems: 'center', justifyContent: 'center', borderRadius: radius.md, borderWidth: 1, borderColor: colors.danger },
    cancelText: { color: colors.danger, fontFamily: fonts.bold, fontSize: fontSize.base },

    cancelLocked: { marginTop: space[3], padding: space[3], borderRadius: radius.md, backgroundColor: colors.bg, borderWidth: 1, borderColor: colors.border },
    cancelLockedText: { color: colors.muted, fontFamily: fonts.regular, fontSize: fontSize.sm, textAlign: 'center', lineHeight: 20 },

    helpRow: { alignItems: 'center', paddingVertical: space[4] },
    helpText: { color: colors.primary, fontFamily: fonts.medium, fontSize: fontSize.base },
});

export default OrderTrackingScreen;