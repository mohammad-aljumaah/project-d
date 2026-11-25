import React, { useMemo, useState } from 'react';
import {
    Alert,
    Image,
    KeyboardAvoidingView,
    Platform,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    View,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { router, useLocalSearchParams } from 'expo-router';
import Svg, { Path } from 'react-native-svg';

import { useCart, type CartItemInput } from '../../../lib/cartStore';
import { colors, fonts, fontSize, radius, space } from '../../../theme/tokens';

const kd = (fils: number) => `KD ${(fils / 1000).toFixed(3)}`;

const BackArrow = ({ color = colors.ink }: { color?: string }) => (
    <Svg width={22} height={22} viewBox="0 0 24 24">
        <Path
            d="M15 5 L8 12 L15 19"
            fill="none"
            stroke={color}
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
        />
    </Svg>
);

const MinusIcon = ({ color = colors.ink }: { color?: string }) => (
    <Svg width={18} height={18} viewBox="0 0 24 24">
        <Path d="M5 12 h14" fill="none" stroke={color} strokeWidth={2.2} strokeLinecap="round" />
    </Svg>
);

const PlusIcon = ({ color = colors.ink }: { color?: string }) => (
    <Svg width={18} height={18} viewBox="0 0 24 24">
        <Path d="M12 5 v14 M5 12 h14" fill="none" stroke={color} strokeWidth={2.2} strokeLinecap="round" />
    </Svg>
);

export default function ItemDetailScreen() {
    const insets = useSafeAreaInsets();
    const cart = useCart();

    const {
        itemId,
        name,
        description,
        imageUrl,
        priceFils,
        restaurantId,
        restaurantName,
    } = useLocalSearchParams<{
        itemId: string;
        name: string;
        description?: string;
        imageUrl?: string;
        priceFils: string;
        restaurantId: string;
        restaurantName: string;
    }>();

    const unitPriceFils = Number(priceFils ?? 0);

    const [quantity, setQuantity] = useState(1);
    const [notes, setNotes] = useState('');

    const totalFils = useMemo(
        () => unitPriceFils * quantity,
        [unitPriceFils, quantity]
    );

    const buildCartItem = (): CartItemInput => ({
        itemId,
        name,
        priceFils: unitPriceFils,
        quantity,
        notes: notes.trim() || undefined,
        imageUrl: imageUrl || undefined,
    });

    const addToCart = () => {
        const item = buildCartItem();
        const result = cart.addItem(restaurantId, restaurantName, item);

        if (!result.conflict) {
            router.back();
            return;
        }

        Alert.alert(
            'Start a new cart?',
            `Your cart has items from ${result.restaurantName ?? 'another restaurant'}. Adding this will clear it.`,
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Start new cart',
                    style: 'destructive',
                    onPress: () => {
                        cart.replaceCart(restaurantId, restaurantName, item);
                        router.back();
                    },
                },
            ]
        );
    };

    return (
        <View style={styles.safe}>
            <StatusBar style={imageUrl ? 'light' : 'dark'} />

            <KeyboardAvoidingView
                style={styles.flex}
                behavior={Platform.OS === 'ios' ? 'padding' : undefined}
            >
                <ScrollView
                    showsVerticalScrollIndicator={false}
                    contentContainerStyle={[styles.scroll, { paddingBottom: 130 + insets.bottom }]}
                    keyboardShouldPersistTaps="handled"
                >
                    {imageUrl ? (
                        <View style={styles.hero}>
                            <Image source={{ uri: imageUrl }} style={styles.heroImage} />
                            <View style={styles.heroOverlay} />
                            <SafeAreaView edges={['top']} style={styles.heroTop}>
                                <Pressable onPress={() => router.back()} hitSlop={12} style={styles.heroBack}>
                                    <BackArrow color={colors.onPrimary} />
                                </Pressable>
                            </SafeAreaView>
                        </View>
                    ) : (
                        <SafeAreaView edges={['top']} style={styles.topSafe}>
                            <View style={styles.topBar}>
                                <Pressable onPress={() => router.back()} hitSlop={12} style={styles.back}>
                                    <BackArrow />
                                </Pressable>
                                <Text style={styles.topTitle}>Item</Text>
                                <View style={styles.back} />
                            </View>
                        </SafeAreaView>
                    )}

                    <View style={styles.content}>
                        <Text style={styles.name}>{name}</Text>

                        {description ? (
                            <Text style={styles.description}>{description}</Text>
                        ) : null}

                        <Text style={styles.price}>{kd(unitPriceFils)}</Text>

                        <View style={styles.section}>
                            <Text style={styles.sectionTitle}>Special instructions</Text>
                            <TextInput
                                style={styles.notes}
                                value={notes}
                                onChangeText={setNotes}
                                placeholder="Add a note — e.g. no onions"
                                placeholderTextColor={colors.muted}
                                multiline
                                textAlignVertical="top"
                            />
                        </View>

                        <View style={styles.quantityRow}>
                            <Text style={styles.sectionTitle}>Quantity</Text>

                            <View style={styles.stepper}>
                                <Pressable
                                    style={[styles.stepButton, quantity === 1 && styles.stepDisabled]}
                                    onPress={() => setQuantity((current) => Math.max(1, current - 1))}
                                    disabled={quantity === 1}
                                >
                                    <MinusIcon color={quantity === 1 ? colors.muted : colors.ink} />
                                </Pressable>

                                <Text style={styles.quantity}>{quantity}</Text>

                                <Pressable
                                    style={styles.stepButton}
                                    onPress={() => setQuantity((current) => current + 1)}
                                >
                                    <PlusIcon />
                                </Pressable>
                            </View>
                        </View>
                    </View>
                </ScrollView>

                <SafeAreaView edges={['bottom']} style={styles.bottom}>
                    <Pressable
                        style={({ pressed }) => [styles.addButton, pressed && styles.pressed]}
                        onPress={addToCart}
                    >
                        <Text style={styles.addButtonText}>Add to cart — {kd(totalFils)}</Text>
                    </Pressable>
                </SafeAreaView>
            </KeyboardAvoidingView>
        </View>
    );
}

const styles = StyleSheet.create({
    safe: { flex: 1, backgroundColor: colors.bg },
    flex: { flex: 1 },

    topSafe: { backgroundColor: colors.bg },
    topBar: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: space[4],
        paddingVertical: space[3],
    },
    back: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
    topTitle: { color: colors.ink, fontFamily: fonts.bold, fontSize: fontSize.md },

    scroll: { paddingBottom: space[7] },

    hero: {
        height: 300,
        backgroundColor: colors.primarySoft,
    },
    heroImage: {
        width: '100%',
        height: '100%',
    },
    heroOverlay: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: 'rgba(20,32,26,0.28)',
    },
    heroTop: {
        position: 'absolute',
        top: 0,
        start: 0,
    },
    heroBack: {
        margin: space[4],
        width: 44,
        height: 44,
        borderRadius: radius.pill,
        backgroundColor: 'rgba(20,32,26,0.35)',
        alignItems: 'center',
        justifyContent: 'center',
    },

    content: {
        padding: space[5],
        gap: space[4],
    },
    name: {
        color: colors.ink,
        fontFamily: fonts.bold,
        fontSize: 28,
        lineHeight: 36,
    },
    description: {
        color: colors.text,
        fontFamily: fonts.regular,
        fontSize: fontSize.base,
        lineHeight: 24,
    },
    price: {
        color: colors.primary,
        fontFamily: fonts.bold,
        fontSize: fontSize.lg,
    },

    section: { gap: space[2] },
    sectionTitle: {
        color: colors.ink,
        fontFamily: fonts.bold,
        fontSize: fontSize.md,
    },
    notes: {
        minHeight: 110,
        padding: space[4],
        borderRadius: radius.md,
        borderWidth: 1,
        borderColor: colors.border,
        backgroundColor: colors.surface,
        color: colors.ink,
        fontFamily: fonts.regular,
        fontSize: fontSize.base,
    },

    quantityRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: space[4],
    },
    stepper: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: space[3],
    },
    stepButton: {
        width: 40,
        height: 40,
        borderRadius: radius.pill,
        borderWidth: 1,
        borderColor: colors.border,
        backgroundColor: colors.surface,
        alignItems: 'center',
        justifyContent: 'center',
    },
    stepDisabled: { opacity: 0.45 },
    quantity: {
        minWidth: 24,
        textAlign: 'center',
        color: colors.ink,
        fontFamily: fonts.bold,
        fontSize: fontSize.lg,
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
    addButton: {
        minHeight: 56,
        borderRadius: radius.md,
        backgroundColor: colors.primary,
        alignItems: 'center',
        justifyContent: 'center',
    },
    addButtonText: {
        color: colors.onPrimary,
        fontFamily: fonts.bold,
        fontSize: fontSize.md,
    },
    pressed: { opacity: 0.85 },
});