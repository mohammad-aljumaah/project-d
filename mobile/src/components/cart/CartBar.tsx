import React, { useEffect, useRef } from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';

import { useCart } from '../../lib/cartStore';
import { colors, fonts, fontSize, radius, space } from '../../theme/tokens';

const kd = (fils: number) => `KD ${(fils / 1000).toFixed(3)}`;

const BagIcon = () => (
    <Svg width={24} height={24} viewBox="0 0 24 24">
        <Path
            d="M5 8 h14 l-1 10 a1.5 1.5 0 0 1 -1.5 1.4 H7.5 A1.5 1.5 0 0 1 6 18 z M8 8 V6 a4 4 0 0 1 8 0 V8"
            fill="none"
            stroke={colors.onPrimary}
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
        />
    </Svg>
);

const CartBar = ({ branchId }: { branchId: string }) => {
    const insets = useSafeAreaInsets();
    const cart = useCart();
    const slide = useRef(new Animated.Value(100)).current;

    const visible = cart.itemCount > 0 && cart.restaurantId === branchId;

    useEffect(() => {
        Animated.spring(slide, {
            toValue: visible ? 0 : 100,
            damping: 18,
            stiffness: 180,
            useNativeDriver: true,
        }).start();
    }, [slide, visible]);

    return (
        <Animated.View
            pointerEvents={visible ? 'auto' : 'none'}
            style={[
                styles.wrapper,
                {
                    paddingBottom: Math.max(insets.bottom, space[3]),
                    transform: [{ translateY: slide }],
                },
            ]}
        >
            <Pressable
                style={({ pressed }) => [styles.bar, pressed && styles.pressed]}
                onPress={() => router.push('/(tabs)/(home)/cart')}
            >
                <View style={styles.iconWrap}>
                    <BagIcon />
                    <View style={styles.badge}>
                        <Text style={styles.badgeText}>{cart.itemCount}</Text>
                    </View>
                </View>

                <Text style={styles.title} numberOfLines={1}>
                    View cart
                </Text>

                <Text style={styles.total}>{kd(cart.subtotalFils)}</Text>
            </Pressable>
        </Animated.View>
    );
};

const styles = StyleSheet.create({
    wrapper: {
        position: 'absolute',
        start: 0,
        end: 0,
        bottom: 0,
        paddingHorizontal: space[4],
        paddingTop: space[2],
    },

    bar: {
        minHeight: 56,
        flexDirection: 'row',
        alignItems: 'center',
        gap: space[3],
        paddingHorizontal: space[4],
        borderRadius: radius.lg,
        backgroundColor: colors.primary,

        shadowColor: colors.ink,
        shadowOpacity: 0.2,
        shadowRadius: 10,
        shadowOffset: { width: 0, height: 5 },
        elevation: 8,
    },

    pressed: { opacity: 0.9 },

    iconWrap: {
        width: 34,
        height: 34,
        alignItems: 'center',
        justifyContent: 'center',
    },

    badge: {
        position: 'absolute',
        top: -5,
        end: -7,
        minWidth: 18,
        height: 18,
        paddingHorizontal: 4,
        borderRadius: radius.pill,
        backgroundColor: colors.onPrimary,
        alignItems: 'center',
        justifyContent: 'center',
    },

    badgeText: {
        color: colors.primary,
        fontFamily: fonts.bold,
        fontSize: 10,
        lineHeight: 14,
    },

    title: {
        flex: 1,
        color: colors.onPrimary,
        fontFamily: fonts.bold,
        fontSize: fontSize.md,
    },

    total: {
        color: colors.onPrimary,
        fontFamily: fonts.bold,
        fontSize: fontSize.md,
    },
});

export { CartBar };