import React, { useEffect, useRef, useState } from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { useRouter } from 'expo-router';
import Svg, { Circle, Path } from 'react-native-svg';
import { useTranslation } from 'react-i18next';

import { colors, fonts, fontSize, radius, space } from '../../theme/tokens';

const BAR_HEIGHT = 76;
const DIP_HEIGHT = 36;
const BUBBLE = 52;

/* ---- icons ---- */

const HomeIcon = ({ color, active }: { color: string; active: boolean }) =>
    active ? (
        <Svg width={24} height={24} viewBox="0 0 24 24">
            <Path d="M12 3.2 L21 11 v8.2 a1.6 1.6 0 0 1 -1.6 1.6 h-4.2 v-5.6 h-4.4 v5.6 H6.6 A1.6 1.6 0 0 1 5 19.2 V11 z" fill={color} />
        </Svg>
    ) : (
        <Svg width={24} height={24} viewBox="0 0 24 24">
            <Path
                d="M12 3.8 L20 10.8 v8.2 a1 1 0 0 1 -1 1 h-4.6 v-5.6 h-4.8 v5.6 H5 a1 1 0 0 1 -1 -1 V10.8 z"
                fill="none" stroke={color} strokeWidth={1.8} strokeLinejoin="round"
            />
        </Svg>
    );

const OrdersIcon = ({ color, active }: { color: string; active: boolean }) => (
    <Svg width={24} height={24} viewBox="0 0 24 24">
        <Path
            d="M5.4 8 h13.2 l-1 11.4 a1.6 1.6 0 0 1 -1.6 1.4 H8 a1.6 1.6 0 0 1 -1.6 -1.4 z"
            fill={active ? color : 'none'}
            stroke={color}
            strokeWidth={active ? 0 : 1.8}
            strokeLinejoin="round"
        />
        <Path d="M9 8 V6.2 a3 3 0 0 1 6 0 V8" fill="none" stroke={color} strokeWidth={1.8} strokeLinecap="round" />
    </Svg>
);

const ProfileIcon = ({ color, active }: { color: string; active: boolean }) => (
    <Svg width={24} height={24} viewBox="0 0 24 24">
        <Circle cx="12" cy="8" r="3.6" fill={active ? color : 'none'} stroke={color} strokeWidth={active ? 0 : 1.8} />
        <Path
            d="M4.8 20.4 a7.2 7.2 0 0 1 14.4 0"
            fill={active ? color : 'none'}
            stroke={color}
            strokeWidth={active ? 0 : 1.8}
            strokeLinecap="round"
        />
    </Svg>
);

const ICONS: Record<string, React.FC<{ color: string; active: boolean }>> = {
    '(home)': HomeIcon,
    '(orders)': OrdersIcon,
    '(account)': ProfileIcon,
};

const LABEL_KEYS: Record<string, string> = {
    '(home)': 'tabs.home',
    '(orders)': 'tabs.orders',
    '(account)': 'tabs.profile',
};

/* ---- the bar ---- */

const TabBar = ({ state, navigation }: BottomTabBarProps) => {
    const { t } = useTranslation();
    const insets = useSafeAreaInsets();
    const router = useRouter();
    const [barWidth, setBarWidth] = useState(0);

    const tabWidth = barWidth / state.routes.length;
    const slide = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        if (!tabWidth) return;
        Animated.spring(slide, {
            toValue: state.index * tabWidth,
            useNativeDriver: true,
            damping: 16,
            stiffness: 160,
            mass: 0.7,
        }).start();
    }, [state.index, tabWidth, slide]);

    const ActiveIcon = ICONS[state.routes[state.index]?.name];

    return (
        <View
            style={[styles.bar, { paddingBottom: Math.max(insets.bottom + 8, space[4]) }]}
            onLayout={(e) => setBarWidth(e.nativeEvent.layout.width)}
        >
            {barWidth > 0 && (
                <Animated.View
                    pointerEvents="none"
                    style={[styles.indicator, { width: tabWidth, transform: [{ translateX: slide }] }]}
                >
                    {/* the wave: a dip carved out of the bar's top edge */}
                    <Svg
                        width={tabWidth}
                        height={DIP_HEIGHT}
                        viewBox="0 0 100 36"
                        preserveAspectRatio="none"
                        style={styles.wave}
                    >
                        <Path
                            d="M0 0 H100 C 82 0, 76 36, 50 36 C 24 36, 18 0, 0 0 Z"
                            fill={colors.bg}
                        />
                    </Svg>

                    {/* the bubble riding in the dip */}
                    <View style={styles.bubble}>
                        {ActiveIcon && <ActiveIcon color={colors.onPrimary} active />}
                    </View>
                </Animated.View>
            )}

            {state.routes.map((route, index) => {
                const focused = state.index === index;
                const Icon = ICONS[route.name];

                const onPress = () => {
                    const event = navigation?.emit?.({
                        type: 'tabPress',
                        target: route.key,
                        canPreventDefault: true,
                    });

                    if (!focused && !event?.defaultPrevented) {
                        if (navigation?.navigate) {
                            navigation.navigate(route.name);
                        } else {
                            router.navigate(route.name as never);
                        }
                    }
                };

                const onLongPress = () => {
                    navigation?.emit?.({
                        type: 'tabLongPress',
                        target: route.key,
                    });
                };

                return (
                    <Pressable
                        key={route.key}
                        onPress={onPress}
                        onLongPress={onLongPress}
                        style={styles.tab}
                        accessibilityRole="button"
                        accessibilityState={focused ? { selected: true } : {}}
                        accessibilityLabel={t(LABEL_KEYS[route.name])}
                    >
                        <View style={styles.iconSlot}>
                            {!focused && Icon && (
                                <Icon
                                    color={colors.onPrimary}
                                    active={false}
                                />
                            )}
                        </View>

                        <Text
                            style={[
                                styles.label,
                                focused && styles.labelActive,
                            ]}
                            numberOfLines={1}
                        >
                            {t(LABEL_KEYS[route.name])}
                        </Text>
                    </Pressable>
                );
            })}
        </View>
    );
};

const styles = StyleSheet.create({
    bar: {
        flexDirection: 'row',
        height: BAR_HEIGHT,
        backgroundColor: colors.primary,
    },

    indicator: {
        position: 'absolute',
        top: 0,
        start: 0,
        height: BAR_HEIGHT,
        alignItems: 'center',
    },

    wave: {
        position: 'absolute',
        top: 0,
        start: 0,
    },

    bubble: {
        position: 'absolute',
        top: -24,
        width: BUBBLE,
        height: BUBBLE,
        borderRadius: radius.pill,
        backgroundColor: colors.primary,
        alignItems: 'center',
        justifyContent: 'center',

        shadowColor: colors.ink,
        shadowOpacity: 0.2,
        shadowRadius: 8,
        shadowOffset: {
            width: 0,
            height: 4,
        },

        elevation: 6,
    },

    tab: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        paddingTop: 18,
    },

    iconSlot: {
        width: 24,
        height: 24,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: space[1],
        opacity: 0.7,
    },

    label: {
        color: colors.onPrimary,
        fontFamily: fonts.medium,
        fontSize: fontSize.xs,
        lineHeight: 16,
        textAlign: 'center',
        opacity: 0.7,
    },

    labelActive: {
        fontFamily: fonts.bold,
        opacity: 1,
    },
});

export { TabBar };