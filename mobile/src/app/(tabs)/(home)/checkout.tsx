import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
    ActivityIndicator,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { router } from 'expo-router';
import Svg, { Path } from 'react-native-svg';

import { useAuth } from '../../../context/authContext';
import { useCart } from '../../../lib/cartStore';
import { useDelivery, addressName } from '../../../lib/deliveryStore';
import { restaurantsApi, type ApiRestaurantDetail } from '../../../api/restaurants';
import { ordersApi } from '../../../api/orders';
import { ApiError } from '../../../api/client';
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

const CheckIcon = () => (
    <Svg width={16} height={16} viewBox="0 0 24 24">
        <Path
            d="M5 12 l4 4 L19 7"
            fill="none"
            stroke={colors.primary}
            strokeWidth={2.5}
            strokeLinecap="round"
            strokeLinejoin="round"
        />
    </Svg>
);

const CloseIcon = () => (
    <Svg width={16} height={16} viewBox="0 0 24 24">
        <Path
            d="M6 6 L18 18 M18 6 L6 18"
            fill="none"
            stroke={colors.danger}
            strokeWidth={2}
            strokeLinecap="round"
        />
    </Svg>
);

const normalizePaymentLabel = (method: string) => {
    switch (method) {
        case 'cash':
            return 'Cash';
        case 'knet':
            return 'KNET';
        case 'visa':
            return 'Visa';
        case 'mastercard':
            return 'Mastercard';
        case 'apple_pay':
            return 'Apple Pay';
        case 'google_pay':
            return 'Google Pay';
        default:
            return method.replace(/_/g, ' ');
    }
};

export default function CheckoutScreen() {
    const { status } = useAuth();
    const cart = useCart();
    const delivery = useDelivery();

    const [restaurant, setRestaurant] = useState<ApiRestaurantDetail | null>(null);
    const [loadingRestaurant, setLoadingRestaurant] = useState(true);

    const [paymentMethod, setPaymentMethod] = useState('cash');
    const [voucherCode, setVoucherCode] = useState('');
    const [appliedVoucher, setAppliedVoucher] = useState<{ code: string; discountFils: number } | null>(null);
    const [voucherError, setVoucherError] = useState<string | null>(null);
    const [applyingVoucher, setApplyingVoucher] = useState(false);

    const [orderNotes, setOrderNotes] = useState('');
    const [placing, setPlacing] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (status === 'guest') {
            router.replace('/(auth)');
        }
    }, [status]);

    const loadRestaurant = useCallback(async () => {
        if (!cart.restaurantId) {
            setLoadingRestaurant(false);
            return;
        }

        setLoadingRestaurant(true);
        try {
            const restaurants = await restaurantsApi.list();
            const found = restaurants.find((r) => r.branch_id === cart.restaurantId);

            if (!found) {
                setError('Restaurant not found');
                return;
            }

            const detail = await restaurantsApi.getDetail(found.company_id, found.branch_id);
            setRestaurant(detail);

            if (detail.payment_methods?.length > 0) {
                setPaymentMethod(detail.payment_methods[0]);
            }
        } catch (e) {
            setError(e instanceof ApiError ? e.message : 'Could not load checkout');
        } finally {
            setLoadingRestaurant(false);
        }
    }, [cart.restaurantId]);

    useEffect(() => {
        loadRestaurant();
    }, [loadRestaurant]);

    const deliveryFeeFils = restaurant?.delivery_fee_fils ?? 0;
    const discountFils = appliedVoucher?.discountFils ?? 0;
    const totalFils = useMemo(
        () => cart.subtotalFils + deliveryFeeFils - discountFils,
        [cart.subtotalFils, deliveryFeeFils, discountFils]
    );

    const canPlaceOrder =
        cart.itemCount > 0 &&
        !!cart.restaurantId &&
        !!delivery.selected &&
        !!restaurant &&
        !placing &&
        status === 'authed';

    const applyVoucher = async () => {
        if (!cart.restaurantId || !voucherCode.trim()) return;

        setApplyingVoucher(true);
        setVoucherError(null);

        try {
            const result = await ordersApi.validateVoucher(
                voucherCode.trim(),
                cart.subtotalFils,
                cart.restaurantId
            );

            setAppliedVoucher({
                code: result.code ?? voucherCode.trim().toUpperCase(),
                discountFils: result.discount_fils,
            });
            setVoucherCode('');
        } catch (e) {
            setAppliedVoucher(null);
            setVoucherError(e instanceof ApiError ? e.message : 'Could not apply voucher');
        } finally {
            setApplyingVoucher(false);
        }
    };

    const placeOrder = async () => {
        if (!canPlaceOrder || !cart.restaurantId || !delivery.selected) return;

        setPlacing(true);
        setError(null);

        try {
            const order = await ordersApi.create({
                branch_id: cart.restaurantId,
                address_id: delivery.selected.id,
                payment_method: paymentMethod,
                voucher_code: appliedVoucher?.code,
                include_cutlery: false,
                special_instructions: orderNotes.trim() || undefined,
                items: cart.items.map((item) => ({
                    item_id: item.itemId,
                    quantity: item.quantity,
                    notes: item.notes,
                })),
            });

            cart.clearCart();
            router.replace(`/(tabs)/(orders)/${order.id}`);
        } catch (e) {
            setError(e instanceof ApiError ? e.message : 'Could not place order');
        } finally {
            setPlacing(false);
        }
    };

    if (status === 'loading' || loadingRestaurant) {
        return (
            <View style={[styles.safe, styles.center]}>
                <StatusBar style="dark" />
                <ActivityIndicator color={colors.primary} />
            </View>
        );
    }

    if (cart.itemCount === 0) {
        return (
            <View style={styles.safe}>
                <StatusBar style="dark" />
                <SafeAreaView edges={['top']} style={styles.flex}>
                    <View style={styles.topBar}>
                        <Pressable onPress={() => router.back()} hitSlop={12} style={styles.back}>
                            <BackArrow />
                        </Pressable>
                        <Text style={styles.topTitle}>Checkout</Text>
                        <View style={styles.back} />
                    </View>

                    <View style={styles.center}>
                        <Text style={styles.emptyTitle}>Your cart is empty</Text>
                        <Pressable style={styles.primaryButton} onPress={() => router.back()}>
                            <Text style={styles.primaryButtonText}>Go back</Text>
                        </Pressable>
                    </View>
                </SafeAreaView>
            </View>
        );
    }

    return (
        <View style={styles.safe}>
            <StatusBar style="dark" />

            <SafeAreaView edges={['top']} style={styles.flex}>
                <View style={styles.topBar}>
                    <Pressable onPress={() => router.back()} hitSlop={12} style={styles.back}>
                        <BackArrow />
                    </Pressable>
                    <Text style={styles.topTitle}>Checkout</Text>
                    <View style={styles.back} />
                </View>

                <ScrollView
                    showsVerticalScrollIndicator={false}
                    contentContainerStyle={styles.scroll}
                    keyboardShouldPersistTaps="handled"
                >
                    {error && (
                        <View style={styles.errorBanner}>
                            <Text style={styles.errorText}>{error}</Text>
                        </View>
                    )}

                    <View style={styles.card}>
                        <Text style={styles.sectionTitle}>Delivery address</Text>

                        {delivery.selected ? (
                            <Pressable
                                style={styles.addressRow}
                                onPress={() => router.push('/(tabs)/(account)/addresses')}
                            >
                                <View style={styles.addressText}>
                                    <Text style={styles.addressName}>{addressName(delivery.selected)}</Text>
                                    <Text style={styles.addressBody} numberOfLines={2}>
                                        {delivery.selected.area}, Block {delivery.selected.block}, St {delivery.selected.street}, Bldg {delivery.selected.building_number}
                                    </Text>
                                </View>
                                <Text style={styles.changeText}>Change</Text>
                            </Pressable>
                        ) : (
                            <View style={styles.missingBox}>
                                <Text style={styles.missingText}>Add a delivery address before placing your order.</Text>
                                <Pressable
                                    style={styles.outlineButton}
                                    onPress={() => router.push('/(tabs)/(account)/edit-address')}
                                >
                                    <Text style={styles.outlineButtonText}>Add address</Text>
                                </Pressable>
                            </View>
                        )}
                    </View>

                    <View style={styles.card}>
                        <Text style={styles.sectionTitle}>Payment method</Text>

                        <View style={styles.paymentList}>
                            {(restaurant?.payment_methods ?? ['cash']).map((method) => {
                                const selected = paymentMethod === method;

                                return (
                                    <Pressable
                                        key={method}
                                        style={[styles.paymentRow, selected && styles.paymentSelected]}
                                        onPress={() => setPaymentMethod(method)}
                                    >
                                        <Text style={[styles.paymentText, selected && styles.paymentTextSelected]}>
                                            {normalizePaymentLabel(method)}
                                        </Text>
                                        {selected && <CheckIcon />}
                                    </Pressable>
                                );
                            })}
                        </View>
                    </View>

                    <View style={styles.card}>
                        <Text style={styles.sectionTitle}>Voucher</Text>

                        {appliedVoucher ? (
                            <View style={styles.appliedVoucher}>
                                <View>
                                    <Text style={styles.appliedCode}>{appliedVoucher.code}</Text>
                                    <Text style={styles.appliedDiscount}>Discount {kd(appliedVoucher.discountFils)}</Text>
                                </View>

                                <Pressable onPress={() => setAppliedVoucher(null)} hitSlop={8}>
                                    <CloseIcon />
                                </Pressable>
                            </View>
                        ) : (
                            <>
                                <View style={styles.voucherRow}>
                                    <TextInput
                                        style={styles.voucherInput}
                                        value={voucherCode}
                                        onChangeText={(text) => {
                                            setVoucherCode(text.toUpperCase());
                                            setVoucherError(null);
                                        }}
                                        placeholder="Enter voucher code"
                                        placeholderTextColor={colors.muted}
                                        autoCapitalize="characters"
                                    />

                                    <Pressable
                                        style={[styles.applyButton, applyingVoucher && styles.disabled]}
                                        onPress={applyVoucher}
                                        disabled={applyingVoucher || voucherCode.trim().length === 0}
                                    >
                                        {applyingVoucher ? (
                                            <ActivityIndicator color={colors.onPrimary} size="small" />
                                        ) : (
                                            <Text style={styles.applyText}>Apply</Text>
                                        )}
                                    </Pressable>
                                </View>

                                {voucherError && <Text style={styles.fieldError}>{voucherError}</Text>}
                            </>
                        )}
                    </View>

                    <View style={styles.card}>
                        <Text style={styles.sectionTitle}>Order notes</Text>
                        <TextInput
                            style={styles.notesInput}
                            value={orderNotes}
                            onChangeText={setOrderNotes}
                            placeholder="Any instructions for this order?"
                            placeholderTextColor={colors.muted}
                            multiline
                            textAlignVertical="top"
                        />
                    </View>

                    <View style={styles.card}>
                        <Text style={styles.sectionTitle}>Summary</Text>

                        <View style={styles.totalRow}>
                            <Text style={styles.totalLabel}>Subtotal</Text>
                            <Text style={styles.totalValue}>{kd(cart.subtotalFils)}</Text>
                        </View>

                        <View style={styles.totalRow}>
                            <Text style={styles.totalLabel}>Delivery</Text>
                            <Text style={styles.totalValue}>{kd(deliveryFeeFils)}</Text>
                        </View>

                        {discountFils > 0 && (
                            <View style={styles.totalRow}>
                                <Text style={styles.totalLabel}>Discount</Text>
                                <Text style={[styles.totalValue, styles.discountValue]}>−{kd(discountFils)}</Text>
                            </View>
                        )}

                        <View style={styles.divider} />

                        <View style={styles.totalRow}>
                            <Text style={styles.grandLabel}>Total</Text>
                            <Text style={styles.grandValue}>{kd(totalFils)}</Text>
                        </View>
                    </View>
                </ScrollView>

                <SafeAreaView edges={['bottom']} style={styles.bottom}>
                    <Pressable
                        style={({ pressed }) => [
                            styles.placeButton,
                            !canPlaceOrder && styles.disabled,
                            pressed && canPlaceOrder && styles.pressed,
                        ]}
                        onPress={placeOrder}
                        disabled={!canPlaceOrder}
                    >
                        {placing ? (
                            <ActivityIndicator color={colors.onPrimary} />
                        ) : (
                            <Text style={styles.placeText}>Place order · {kd(totalFils)}</Text>
                        )}
                    </Pressable>
                </SafeAreaView>
            </SafeAreaView>
        </View>
    );
}

const styles = StyleSheet.create({
    safe: { flex: 1, backgroundColor: colors.bg },
    flex: { flex: 1 },
    center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: space[6], gap: space[3] },

    topBar: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: space[4],
        paddingVertical: space[3],
    },
    back: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
    topTitle: { color: colors.ink, fontFamily: fonts.bold, fontSize: fontSize.md },

    scroll: { padding: space[5], gap: space[4], paddingBottom: 130 },

    card: {
        padding: space[4],
        borderRadius: radius.lg,
        backgroundColor: colors.surface,
        borderWidth: 1,
        borderColor: colors.border,
        gap: space[3],
    },
    sectionTitle: {
        color: colors.ink,
        fontFamily: fonts.bold,
        fontSize: fontSize.md,
    },

    addressRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: space[3],
    },
    addressText: { flex: 1, gap: 3 },
    addressName: { color: colors.ink, fontFamily: fonts.bold, fontSize: fontSize.base },
    addressBody: { color: colors.muted, fontFamily: fonts.regular, fontSize: fontSize.sm, lineHeight: 20 },
    changeText: { color: colors.primary, fontFamily: fonts.bold, fontSize: fontSize.sm },

    missingBox: { gap: space[3] },
    missingText: { color: colors.danger, fontFamily: fonts.regular, fontSize: fontSize.sm },
    outlineButton: {
        alignSelf: 'flex-start',
        minHeight: 42,
        paddingHorizontal: space[4],
        borderRadius: radius.md,
        borderWidth: 1,
        borderColor: colors.primary,
        alignItems: 'center',
        justifyContent: 'center',
    },
    outlineButtonText: { color: colors.primary, fontFamily: fonts.bold, fontSize: fontSize.sm },

    paymentList: { gap: space[2] },
    paymentRow: {
        minHeight: 48,
        paddingHorizontal: space[3],
        borderRadius: radius.md,
        borderWidth: 1,
        borderColor: colors.border,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    paymentSelected: { backgroundColor: colors.primarySoft, borderColor: colors.primary },
    paymentText: { color: colors.ink, fontFamily: fonts.medium, fontSize: fontSize.base },
    paymentTextSelected: { color: colors.primary, fontFamily: fonts.bold },

    voucherRow: { flexDirection: 'row', gap: space[2] },
    voucherInput: {
        flex: 1,
        minHeight: 48,
        paddingHorizontal: space[3],
        borderRadius: radius.md,
        borderWidth: 1,
        borderColor: colors.border,
        backgroundColor: colors.surface,
        color: colors.ink,
        fontFamily: fonts.regular,
        fontSize: fontSize.base,
    },
    applyButton: {
        minWidth: 86,
        minHeight: 48,
        borderRadius: radius.md,
        backgroundColor: colors.primary,
        alignItems: 'center',
        justifyContent: 'center',
    },
    applyText: { color: colors.onPrimary, fontFamily: fonts.bold, fontSize: fontSize.sm },
    appliedVoucher: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: space[3],
        borderRadius: radius.md,
        backgroundColor: colors.primarySoft,
    },
    appliedCode: { color: colors.primary, fontFamily: fonts.bold, fontSize: fontSize.base },
    appliedDiscount: { color: colors.primary, fontFamily: fonts.regular, fontSize: fontSize.sm },
    fieldError: { color: colors.danger, fontFamily: fonts.regular, fontSize: fontSize.xs },

    notesInput: {
        minHeight: 90,
        padding: space[3],
        borderRadius: radius.md,
        borderWidth: 1,
        borderColor: colors.border,
        color: colors.ink,
        fontFamily: fonts.regular,
        fontSize: fontSize.base,
    },

    totalRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    totalLabel: { color: colors.muted, fontFamily: fonts.regular, fontSize: fontSize.base },
    totalValue: { color: colors.ink, fontFamily: fonts.medium, fontSize: fontSize.base },
    discountValue: { color: colors.primary },
    divider: { height: 1, backgroundColor: colors.border },
    grandLabel: { color: colors.ink, fontFamily: fonts.bold, fontSize: fontSize.md },
    grandValue: { color: colors.ink, fontFamily: fonts.bold, fontSize: fontSize.md },

    errorBanner: {
        padding: space[3],
        borderRadius: radius.md,
        backgroundColor: colors.dangerSoft,
        borderWidth: 1,
        borderColor: colors.danger,
    },
    errorText: { color: colors.danger, fontFamily: fonts.medium, fontSize: fontSize.sm },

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
    placeButton: {
        minHeight: 56,
        borderRadius: radius.md,
        backgroundColor: colors.primary,
        alignItems: 'center',
        justifyContent: 'center',
    },
    placeText: { color: colors.onPrimary, fontFamily: fonts.bold, fontSize: fontSize.md },
    disabled: { opacity: 0.45 },
    pressed: { opacity: 0.85 },

    emptyTitle: { color: colors.ink, fontFamily: fonts.bold, fontSize: fontSize.lg },
    primaryButton: {
        minHeight: 52,
        paddingHorizontal: space[6],
        borderRadius: radius.md,
        backgroundColor: colors.primary,
        alignItems: 'center',
        justifyContent: 'center',
    },
    primaryButtonText: { color: colors.onPrimary, fontFamily: fonts.bold, fontSize: fontSize.md },
});