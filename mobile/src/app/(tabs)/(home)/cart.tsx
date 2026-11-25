import React from 'react';
import {
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { router } from 'expo-router';
import Svg, { Path } from 'react-native-svg';

import { useCart, type CartItem } from '../../../lib/cartStore';
import { colors, fonts, fontSize, radius, space } from '../../../theme/tokens';

const kd = (fils: number) => `KD ${(fils / 1000).toFixed(3)}`;

const BackArrow = () => (
    <Svg width={22} height={22} viewBox="0 0 24 24">
        <Path
            d="M15 5 L8 12 L15 19"
            fill="none"
            stroke={colors.ink}
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
        />
    </Svg>
);

const MinusIcon = ({ color = colors.ink }: { color?: string }) => (
    <Svg width={16} height={16} viewBox="0 0 24 24">
        <Path d="M5 12 h14" fill="none" stroke={color} strokeWidth={2.2} strokeLinecap="round" />
    </Svg>
);

const PlusIcon = () => (
    <Svg width={16} height={16} viewBox="0 0 24 24">
        <Path d="M12 5 v14 M5 12 h14" fill="none" stroke={colors.ink} strokeWidth={2.2} strokeLinecap="round" />
    </Svg>
);

const TrashIcon = () => (
    <Svg width={18} height={18} viewBox="0 0 24 24">
        <Path
            d="M4 7 h16 M10 11 v6 M14 11 v6 M6 7 l1 14 h10 l1 -14 M9 7 V4 h6 v3"
            fill="none"
            stroke={colors.danger}
            strokeWidth={1.9}
            strokeLinecap="round"
            strokeLinejoin="round"
        />
    </Svg>
);

const EmptyBagIcon = () => (
    <Svg width={64} height={64} viewBox="0 0 24 24">
        <Path
            d="M5 8 h14 l-1 10 a1.5 1.5 0 0 1 -1.5 1.4 H7.5 A1.5 1.5 0 0 1 6 18 z M8 8 V6 a4 4 0 0 1 8 0 V8"
            fill="none"
            stroke={colors.primary}
            strokeWidth={1.8}
            strokeLinecap="round"
            strokeLinejoin="round"
        />
    </Svg>
);

const CartLine = ({
                      item,
                      onQuantityChange,
                      onRemove,
                  }: {
    item: CartItem;
    onQuantityChange: (quantity: number) => void;
    onRemove: () => void;
}) => {
    const lineTotal = item.priceFils * item.quantity;

    return (
        <View style={styles.line}>
            <View style={styles.lineTop}>
                <View style={styles.lineText}>
                    <Text style={styles.itemName} numberOfLines={1}>{item.name}</Text>
                    <Text style={styles.unitPrice}>{kd(item.priceFils)} each</Text>
                    {item.notes && <Text style={styles.notes} numberOfLines={2}>Note: {item.notes}</Text>}
                </View>

                <Pressable style={styles.remove} onPress={onRemove} hitSlop={8}>
                    <TrashIcon />
                </Pressable>
            </View>

            <View style={styles.lineBottom}>
                <View style={styles.stepper}>
                    <Pressable
                        style={styles.stepButton}
                        onPress={() => onQuantityChange(item.quantity - 1)}
                    >
                        <MinusIcon />
                    </Pressable>

                    <Text style={styles.quantity}>{item.quantity}</Text>

                    <Pressable
                        style={styles.stepButton}
                        onPress={() => onQuantityChange(item.quantity + 1)}
                    >
                        <PlusIcon />
                    </Pressable>
                </View>

                <Text style={styles.lineTotal}>{kd(lineTotal)}</Text>
            </View>
        </View>
    );
};

export default function CartScreen() {
    const cart = useCart();
    const isEmpty = cart.itemCount === 0;

    return (
        <View style={styles.safe}>
            <StatusBar style="dark" />

            <SafeAreaView edges={['top']} style={styles.flex}>
                <View style={styles.topBar}>
                    <Pressable onPress={() => router.back()} hitSlop={12} style={styles.back}>
                        <BackArrow />
                    </Pressable>
                    <Text style={styles.topTitle}>Your cart</Text>
                    <View style={styles.back} />
                </View>

                {isEmpty ? (
                    <View style={styles.empty}>
                        <EmptyBagIcon />
                        <Text style={styles.emptyTitle}>Your cart is empty</Text>
                        <Text style={styles.emptyBody}>Add items from a restaurant to start an order.</Text>
                        <Pressable style={styles.emptyButton} onPress={() => router.back()}>
                            <Text style={styles.emptyButtonText}>Go back</Text>
                        </Pressable>
                    </View>
                ) : (
                    <>
                        <ScrollView
                            showsVerticalScrollIndicator={false}
                            contentContainerStyle={styles.scroll}
                        >
                            {cart.restaurantName && (
                                <View style={styles.restaurantCard}>
                                    <Text style={styles.restaurantLabel}>Ordering from</Text>
                                    <Text style={styles.restaurantName}>{cart.restaurantName}</Text>
                                </View>
                            )}

                            <View style={styles.card}>
                                {cart.items.map((item, index) => (
                                    <React.Fragment key={item.lineId}>
                                        {index > 0 && <View style={styles.divider} />}
                                        <CartLine
                                            item={item}
                                            onQuantityChange={(quantity) => cart.updateQuantity(item.lineId, quantity)}
                                            onRemove={() => cart.removeItem(item.lineId)}
                                        />
                                    </React.Fragment>
                                ))}
                            </View>

                            <View style={styles.totalsCard}>
                                <View style={styles.totalRow}>
                                    <Text style={styles.totalLabel}>Subtotal</Text>
                                    <Text style={styles.totalValue}>{kd(cart.subtotalFils)}</Text>
                                </View>
                                <Text style={styles.checkoutNote}>
                                    Delivery fee, voucher, and final total will be calculated at checkout.
                                </Text>
                            </View>
                        </ScrollView>

                        <SafeAreaView edges={['bottom']} style={styles.bottom}>
                            <Pressable
                                style={({ pressed }) => [styles.checkoutButton, pressed && styles.pressed]}
                                onPress={() => router.push('/(tabs)/(home)/checkout')}
                            >
                                <Text style={styles.checkoutText}>Proceed to checkout</Text>
                            </Pressable>
                        </SafeAreaView>
                    </>
                )}
            </SafeAreaView>
        </View>
    );
}

const styles = StyleSheet.create({
    safe: { flex: 1, backgroundColor: colors.bg },
    flex: { flex: 1 },

    topBar: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: space[4],
        paddingVertical: space[3],
    },
    back: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
    topTitle: { color: colors.ink, fontFamily: fonts.bold, fontSize: fontSize.md },

    scroll: {
        padding: space[5],
        gap: space[4],
        paddingBottom: 130,
    },

    restaurantCard: {
        padding: space[4],
        borderRadius: radius.lg,
        backgroundColor: colors.surface,
        borderWidth: 1,
        borderColor: colors.border,
        gap: 2,
    },
    restaurantLabel: {
        color: colors.muted,
        fontFamily: fonts.regular,
        fontSize: fontSize.xs,
    },
    restaurantName: {
        color: colors.ink,
        fontFamily: fonts.bold,
        fontSize: fontSize.lg,
    },

    card: {
        backgroundColor: colors.surface,
        borderRadius: radius.lg,
        borderWidth: 1,
        borderColor: colors.border,
        overflow: 'hidden',
    },
    line: {
        padding: space[4],
        gap: space[3],
    },
    lineTop: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        gap: space[3],
    },
    lineText: { flex: 1, gap: 3 },
    itemName: {
        color: colors.ink,
        fontFamily: fonts.bold,
        fontSize: fontSize.md,
    },
    unitPrice: {
        color: colors.muted,
        fontFamily: fonts.regular,
        fontSize: fontSize.sm,
    },
    notes: {
        color: colors.text,
        fontFamily: fonts.regular,
        fontSize: fontSize.sm,
        lineHeight: 20,
        marginTop: space[1],
    },
    remove: {
        width: 34,
        height: 34,
        alignItems: 'center',
        justifyContent: 'center',
    },

    lineBottom: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    stepper: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: space[2],
    },
    stepButton: {
        width: 34,
        height: 34,
        borderRadius: radius.pill,
        borderWidth: 1,
        borderColor: colors.border,
        backgroundColor: colors.surface,
        alignItems: 'center',
        justifyContent: 'center',
    },
    quantity: {
        minWidth: 24,
        color: colors.ink,
        fontFamily: fonts.bold,
        fontSize: fontSize.base,
        textAlign: 'center',
    },
    lineTotal: {
        color: colors.ink,
        fontFamily: fonts.bold,
        fontSize: fontSize.base,
    },
    divider: {
        height: 1,
        backgroundColor: colors.border,
        marginStart: space[4],
    },

    totalsCard: {
        padding: space[4],
        borderRadius: radius.lg,
        backgroundColor: colors.surface,
        borderWidth: 1,
        borderColor: colors.border,
        gap: space[3],
    },
    totalRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    totalLabel: {
        color: colors.ink,
        fontFamily: fonts.bold,
        fontSize: fontSize.md,
    },
    totalValue: {
        color: colors.ink,
        fontFamily: fonts.bold,
        fontSize: fontSize.md,
    },
    checkoutNote: {
        color: colors.muted,
        fontFamily: fonts.regular,
        fontSize: fontSize.sm,
        lineHeight: 20,
    },

    bottom: {
        position: 'absolute',
        start: 0,
        end: 0,
        bottom: 0,
        padding: space[5],
        backgroundColor: colors.bg,
        borderTopWidth: 1,
        borderTopColor: colors.border,
    },
    checkoutButton: {
        minHeight: 56,
        borderRadius: radius.md,
        backgroundColor: colors.primary,
        alignItems: 'center',
        justifyContent: 'center',
    },
    checkoutText: {
        color: colors.onPrimary,
        fontFamily: fonts.bold,
        fontSize: fontSize.md,
    },
    pressed: { opacity: 0.85 },

    empty: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        padding: space[6],
        gap: space[3],
    },
    emptyTitle: {
        color: colors.ink,
        fontFamily: fonts.bold,
        fontSize: fontSize.lg,
        marginTop: space[2],
    },
    emptyBody: {
        color: colors.muted,
        fontFamily: fonts.regular,
        fontSize: fontSize.base,
        textAlign: 'center',
        lineHeight: 22,
    },
    emptyButton: {
        minHeight: 52,
        marginTop: space[3],
        paddingHorizontal: space[6],
        borderRadius: radius.md,
        backgroundColor: colors.primary,
        alignItems: 'center',
        justifyContent: 'center',
    },
    emptyButtonText: {
        color: colors.onPrimary,
        fontFamily: fonts.bold,
        fontSize: fontSize.md,
    },
});