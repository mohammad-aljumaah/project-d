import React, { useEffect, useRef } from 'react';
import { Animated, Easing, Image, Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { useTranslation } from 'react-i18next';

import { colors, fonts, fontSize, radius, space } from '../../theme/tokens';
import type { Order, OrderStatus } from './OrderCard';

const kd = (fils: number) => `KD ${(fils / 1000).toFixed(3)}`;

const ChefHat = ({ color }: { color: string }) => (
    <Svg width={22} height={22} viewBox="0 0 24 24">
        <Path
            d="M7 14 a4 4 0 0 1 -1 -7.7 A4 4 0 0 1 12 4 a4 4 0 0 1 6 2.3 A4 4 0 0 1 17 14 Z"
            fill={color}
        />
        <Path d="M7 14 h10 v3 a1 1 0 0 1 -1 1 H8 a1 1 0 0 1 -1 -1 Z" fill={color} />
    </Svg>
);

const DeliveryBike = ({ color }: { color: string }) => (
    <Svg width={24} height={24} viewBox="0 0 24 24">
        {/* wheels */}
        <Path d="M6 18.5 a2.5 2.5 0 1 0 0 -0.01" fill="none" stroke={color} strokeWidth={1.8} />
        <Path d="M18 18.5 a2.5 2.5 0 1 0 0 -0.01" fill="none" stroke={color} strokeWidth={1.8} />
        {/* frame */}
        <Path d="M6 18.5 L10.5 18.5 L13.5 12 M18 18.5 L14 12 h-3.5" fill="none" stroke={color} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" />
        {/* handlebar */}
        <Path d="M13.5 12 h2.5 l1 -1.5" fill="none" stroke={color} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" />
        {/* delivery box on the back */}
        <Path d="M3.5 9 h4 v3.5 h-4 z" fill={color} />
    </Svg>
);

const CheckIcon = ({ color }: { color: string }) => (
    <Svg width={16} height={16} viewBox="0 0 24 24">
        <Path d="M5 12 l4 4 L19 7" fill="none" stroke={color} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
);

// the three visible stages (pending/confirmed collapse into "Preparing")
const STEPS: { key: string; label: string; statuses: OrderStatus[]; Icon: React.FC<{ color: string }> }[] = [
    { key: 'prep', label: 'Preparing', statuses: ['pending', 'confirmed', 'preparing'], Icon: ChefHat },
    { key: 'way', label: 'On the way', statuses: ['out_for_delivery'], Icon: DeliveryBike },
    { key: 'done', label: 'Delivered', statuses: ['delivered'], Icon: CheckIcon },
];

const stepIndex = (status: OrderStatus) =>
    STEPS.findIndex((s) => s.statuses.includes(status));



const ActiveOrderCard = ({ order, onPress }: { order: Order; onPress?: () => void }) => {
    const { t } = useTranslation();
    const current = stepIndex(order.status);
    const bob = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        const loop = Animated.loop(
            Animated.sequence([
                Animated.timing(bob, { toValue: 1, duration: 700, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
                Animated.timing(bob, { toValue: 0, duration: 700, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
            ])
        );
        loop.start();
        return () => loop.stop();
    }, [bob]);

    const translateY = bob.interpolate({ inputRange: [0, 1], outputRange: [0, -4] });

    return (
        <Pressable style={({ pressed }) => [styles.card, pressed && styles.pressed]} onPress={onPress}>
            {/* header row */}
            <View style={styles.top}>
                <Image source={{ uri: order.logoUrl }} style={styles.logo} />
                <View style={styles.info}>
                    <Text style={styles.name} numberOfLines={1}>{order.restaurantName}</Text>
                    <Text style={styles.meta}>{order.itemCount} items · {kd(order.totalFils)}</Text>
                </View>
                {order.etaMinutes != null && (
                    <View style={styles.etaBox}>
                        <Text style={styles.etaNum}>{order.etaMinutes}</Text>
                        <Text style={styles.etaUnit}>min</Text>
                    </View>
                )}
            </View>

            {/* animated stepper */}
            <View style={styles.stepper}>
                {STEPS.map((s, i) => {
                    const done = i < current;
                    const active = i === current;
                    return (
                        <React.Fragment key={s.key}>
                            {i > 0 && <View style={[styles.track, i <= current && styles.trackDone]} />}
                            <View style={styles.stepCol}>
                                <View style={[styles.node, (done || active) && styles.nodeDone]}>
                                    {active ? (
                                        <Animated.View style={{ transform: [{ translateY }] }}>
                                            <s.Icon color={colors.onPrimary} />
                                        </Animated.View>
                                    ) : done ? (
                                        <CheckIcon color={colors.onPrimary} />
                                    ) : (
                                        <s.Icon color={colors.muted} />
                                    )}
                                </View>
                                <Text style={[styles.stepLabel, active && styles.stepLabelActive]}>
                                        {t(`orders.status.${s.statuses[0]}`)}
                                    </Text>
                            </View>
                        </React.Fragment>
                    );
                })}
            </View>

            <Pressable style={styles.trackBtn} onPress={onPress}>
                <Text style={styles.trackBtnText}>{t('orders.trackOrder')}</Text>
            </Pressable>
        </Pressable>
    );
};

const NODE = 40;

const styles = StyleSheet.create({
    card: {
        backgroundColor: colors.surface,
        borderRadius: radius.lg,
        borderWidth: 1,
        borderColor: colors.border,
        padding: space[4],
        gap: space[4],
    },
    pressed: { opacity: 0.95 },

    top: { flexDirection: 'row', alignItems: 'center', gap: space[3] },
    logo: { width: 52, height: 52, borderRadius: radius.md, backgroundColor: colors.primarySoft },
    info: { flex: 1, gap: 2 },
    name: { color: colors.ink, fontFamily: fonts.bold, fontSize: fontSize.md },
    meta: { color: colors.muted, fontFamily: fonts.regular, fontSize: fontSize.sm },

    etaBox: { alignItems: 'center', backgroundColor: colors.primarySoft, borderRadius: radius.md, paddingVertical: space[1], paddingHorizontal: space[3] },
    etaNum: { color: colors.primary, fontFamily: fonts.bold, fontSize: fontSize.lg, lineHeight: 22 },
    etaUnit: { color: colors.primary, fontFamily: fonts.medium, fontSize: 10 },

    stepper: { flexDirection: 'row', alignItems: 'flex-start' },
    stepCol: { alignItems: 'center', gap: space[2], width: NODE + 24 },
    node: {
        width: NODE, height: NODE, borderRadius: radius.pill,
        borderWidth: 2, borderColor: colors.border, backgroundColor: colors.surface,
        alignItems: 'center', justifyContent: 'center',
    },
    nodeDone: { backgroundColor: colors.primary, borderColor: colors.primary },
    nodeActive: { backgroundColor: colors.primary, borderColor: colors.primary },
    track: { flex: 1, height: 3, backgroundColor: colors.border, marginTop: NODE / 2 - 1.5, borderRadius: 2 },
    trackDone: { backgroundColor: colors.primary },
    stepLabel: { color: colors.muted, fontFamily: fonts.regular, fontSize: fontSize.xs, textAlign: 'center' },
    stepLabelActive: { color: colors.ink, fontFamily: fonts.bold },

    trackBtn: { minHeight: 48, alignItems: 'center', justifyContent: 'center', borderRadius: radius.md, backgroundColor: colors.primary },
    trackBtnText: { color: colors.onPrimary, fontFamily: fonts.bold, fontSize: fontSize.base },
});

export { ActiveOrderCard };