import React from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { useTranslation } from 'react-i18next';

import { colors, fonts, fontSize, radius, space } from '../../theme/tokens';

export type OrderStatus =
    | 'pending' | 'confirmed' | 'preparing' | 'out_for_delivery'
    | 'delivered' | 'cancelled';

export type Order = {
    id: string;
    restaurantName: string;
    logoUrl: string;
    status: OrderStatus;
    itemCount: number;
    totalFils: number;
    date: string;
    etaMinutes?: number;
    paymentMethod: 'cash' | 'knet' | 'card';
    voucherCode?: string;
    voucherDiscountFils?: number;
};

const kd = (fils: number) => `KD ${(fils / 1000).toFixed(3)}`;

const STATUS: Record<OrderStatus, { label: string; tone: 'active' | 'done' | 'cancelled' }> = {
    pending:          { label: 'Pending',         tone: 'active' },
    confirmed:        { label: 'Confirmed',       tone: 'active' },
    preparing:        { label: 'Preparing',       tone: 'active' },
    out_for_delivery: { label: 'On the way',      tone: 'active' },
    delivered:        { label: 'Delivered',       tone: 'done' },
    cancelled:        { label: 'Cancelled',       tone: 'cancelled' },
};

const StatusPill = ({ status }: { status: OrderStatus }) => {
    const { t } = useTranslation();
    const { tone } = STATUS[status];
    const style =
        tone === 'active' ? styles.pillActive :
            tone === 'cancelled' ? styles.pillCancelled :
                styles.pillDone;
    const textStyle =
        tone === 'active' ? styles.pillTextActive :
            tone === 'cancelled' ? styles.pillTextCancelled :
                styles.pillTextDone;
    return (
        <View style={[styles.pill, style]}>
            {tone === 'active' && <View style={styles.liveDot} />}
            <Text style={[styles.pillText, textStyle]}>{t(`orders.status.${status}`)}</Text>
        </View>
    );
};

const OrderCard = ({ order, onPress }: { order: Order; onPress?: () => void }) => {
    const { t } = useTranslation();
    const active = STATUS[order.status].tone === 'active';
    return (
        <Pressable style={({ pressed }) => [styles.card, pressed && styles.pressed]} onPress={onPress}>
            <View style={styles.top}>
                <Image source={{ uri: order.logoUrl }} style={styles.logo} />
                <View style={styles.info}>
                    <Text style={styles.name} numberOfLines={1}>{order.restaurantName}</Text>
                    <Text style={styles.meta}>{order.itemCount} items · {kd(order.totalFils)}</Text>
                </View>
                <StatusPill status={order.status} />
            </View>

            <View style={styles.divider} />

            <View style={styles.bottom}>
                <Text style={styles.date}>{order.date}</Text>
                {active && order.etaMinutes != null ? (
                    <View style={styles.eta}>
                        <Svg width={14} height={14} viewBox="0 0 24 24">
                            <Path d="M12 3 a9 9 0 1 0 0 18 a9 9 0 0 0 0 -18 M12 7 v5 l3.5 2" fill="none" stroke={colors.primary} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
                        </Svg>
                        <Text style={styles.etaText}>{order.etaMinutes} min</Text>
                    </View>
                ) : order.status === 'delivered' ? (
                    <Text style={styles.reorder}>{t('orders.reorder')}</Text>
                ) : null}
            </View>
        </Pressable>
    );
};

const styles = StyleSheet.create({
    card: {
        backgroundColor: colors.surface,
        borderRadius: radius.lg,
        borderWidth: 1,
        borderColor: colors.border,
        padding: space[3],
    },
    pressed: { opacity: 0.9 },

    top: { flexDirection: 'row', alignItems: 'center', gap: space[3] },
    logo: { width: 48, height: 48, borderRadius: radius.md, backgroundColor: colors.primarySoft },
    info: { flex: 1, gap: 2 },
    name: { color: colors.ink, fontFamily: fonts.bold, fontSize: fontSize.md },
    meta: { color: colors.muted, fontFamily: fonts.regular, fontSize: fontSize.sm },

    pill: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingVertical: 4, paddingHorizontal: space[2], borderRadius: radius.pill },
    pillActive: { backgroundColor: colors.primarySoft },
    pillDone: { backgroundColor: colors.bg },
    pillCancelled: { backgroundColor: colors.dangerSoft },
    liveDot: { width: 6, height: 6, borderRadius: radius.pill, backgroundColor: colors.primary },
    pillText: { fontFamily: fonts.bold, fontSize: fontSize.xs },
    pillTextActive: { color: colors.primary },
    pillTextDone: { color: colors.muted },
    pillTextCancelled: { color: colors.danger },

    divider: { height: 1, backgroundColor: colors.border, marginVertical: space[3] },

    bottom: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
    date: { color: colors.muted, fontFamily: fonts.regular, fontSize: fontSize.sm },
    eta: { flexDirection: 'row', alignItems: 'center', gap: 4 },
    etaText: { color: colors.primary, fontFamily: fonts.bold, fontSize: fontSize.sm },
    reorder: { color: colors.primary, fontFamily: fonts.bold, fontSize: fontSize.sm },
});

export { OrderCard };