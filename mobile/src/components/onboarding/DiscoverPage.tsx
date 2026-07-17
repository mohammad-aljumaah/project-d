import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Line, Path, Rect } from 'react-native-svg';

import { SwipeHint } from './SwipeHint';
import { colors, fonts, fontSize, radius, space } from '../../theme/tokens';

type DiscoverPageProps = { currentPage: number };

/* ---- tiny vector icons (no emojis) ---- */

const BurgerIcon = ({ size = 24, color = colors.ink }) => (
    <Svg width={size} height={size} viewBox="0 0 24 24">
        <Path d="M4 10 C4 5.5 8 4 12 4 C16 4 20 5.5 20 10 Z" fill={color} />
        <Rect x="4" y="11.6" width="16" height="2.6" rx="1.3" fill={color} />
        <Path d="M4 15.8 h16 v1.2 a3 3 0 0 1 -3 3 h-10 a3 3 0 0 1 -3 -3 z" fill={color} />
    </Svg>
);

const CoffeeIcon = ({ size = 22, color = colors.ink }) => (
    <Svg width={size} height={size} viewBox="0 0 24 24">
        <Path d="M4.5 8 h11.5 v6.5 a4.5 4.5 0 0 1 -4.5 4.5 h-2.5 a4.5 4.5 0 0 1 -4.5 -4.5 z" fill={color} />
        <Path
            d="M16.5 9.5 h1.6 a2.6 2.6 0 0 1 0 5.2 h-1.6"
            fill="none" stroke={color} strokeWidth={1.8}
        />
    </Svg>
);

const PizzaIcon = ({ size = 22, color = colors.ink }) => (
    <Svg width={size} height={size} viewBox="0 0 24 24">
        <Path d="M4 7 A 13 13 0 0 1 20 7 L12 21 Z" fill={color} />
        <Circle cx="10" cy="8.5" r="1.5" fill={colors.primarySoft} />
        <Circle cx="14.5" cy="10.5" r="1.4" fill={colors.primarySoft} />
        <Circle cx="11.5" cy="13.5" r="1.3" fill={colors.primarySoft} />
    </Svg>
);

/* ---- the page ---- */

const DiscoverPage = ({ currentPage }: DiscoverPageProps) => {
    const pulse = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        const loop = Animated.loop(
            Animated.sequence([
                Animated.timing(pulse, { toValue: 1, duration: 1400, useNativeDriver: true }),
                Animated.timing(pulse, { toValue: 0, duration: 0, useNativeDriver: true }),
            ])
        );
        loop.start();
        return () => loop.stop();
    }, [pulse]);

    const ringScale = pulse.interpolate({ inputRange: [0, 1], outputRange: [1, 2.1] });
    const ringFade = pulse.interpolate({ inputRange: [0, 0.7, 1], outputRange: [0.45, 0.12, 0] });

    return (
        <View style={styles.page}>
            <View style={styles.header}>
                <Text style={styles.eyebrow}>DISCOVER</Text>
                <Text style={styles.title}>Every restaurant around you</Text>
                <Text style={styles.subtitle}>Browse nearby restaurants and order directly</Text>
            </View>

            {/* full-bleed map, runs to the bottom edge */}
            <View style={styles.map}>
                <Svg
                    style={StyleSheet.absoluteFill}
                    viewBox="0 0 320 440"
                    preserveAspectRatio="none"
                >
                    {/* street grid */}
                    <Line x1="0" y1="64" x2="320" y2="56" stroke={colors.surface} strokeWidth="13" />
                    <Line x1="0" y1="150" x2="320" y2="158" stroke={colors.surface} strokeWidth="16" />
                    <Line x1="0" y1="262" x2="320" y2="254" stroke={colors.surface} strokeWidth="14" />
                    <Line x1="0" y1="368" x2="320" y2="374" stroke={colors.surface} strokeWidth="16" />
                    <Line x1="64" y1="0" x2="72" y2="440" stroke={colors.surface} strokeWidth="13" />
                    <Line x1="180" y1="0" x2="172" y2="440" stroke={colors.surface} strokeWidth="16" />
                    <Line x1="268" y1="0" x2="262" y2="440" stroke={colors.surface} strokeWidth="12" />

                    {/* roundabout where the two big streets meet */}
                    <Circle cx="176" cy="154" r="20" fill="none"
                            stroke={colors.surface} strokeWidth="12" />

                    {/* parks */}
                    <Rect x="92" y="70" width="58" height="52" rx="12"
                          fill={colors.primary} opacity={0.12} />
                    <Rect x="200" y="286" width="64" height="46" rx="12"
                          fill={colors.primary} opacity={0.12} />

                    {/* city blocks — faint building footprints */}
                    <Rect x="14" y="76" width="34" height="22" rx="5" fill={colors.surface} opacity={0.55} />
                    <Rect x="14" y="106" width="26" height="18" rx="5" fill={colors.surface} opacity={0.55} />
                    <Rect x="212" y="70" width="30" height="24" rx="5" fill={colors.surface} opacity={0.55} />
                    <Rect x="92" y="180" width="28" height="20" rx="5" fill={colors.surface} opacity={0.55} />
                    <Rect x="128" y="180" width="22" height="20" rx="5" fill={colors.surface} opacity={0.55} />
                    <Rect x="26" y="290" width="30" height="22" rx="5" fill={colors.surface} opacity={0.55} />
                    <Rect x="96" y="392" width="34" height="24" rx="5" fill={colors.surface} opacity={0.55} />

                    {/* the route: from YOU to the featured restaurant */}
                    <Path
                        d="M42 396 C 80 360, 60 290, 110 250 S 200 280, 224 210 S 246 110, 254 62"
                        fill="none"
                        stroke={colors.primary}
                        strokeWidth={4.5}
                        strokeLinecap="round"
                        strokeDasharray="1 12"
                    />
                </Svg>

                {/* area names — it's a real neighborhood */}
                <Text style={[styles.areaLabel, { top: '30%', left: '7%' }]}>SALMIYA</Text>
                <Text style={[styles.areaLabel, { top: '68%', right: '9%' }]}>HAWALLY</Text>

                {/* you — start of the route */}
                <View style={styles.userLocation}>
                    <Animated.View
                        style={[styles.userRing, { transform: [{ scale: ringScale }], opacity: ringFade }]}
                    />
                    <View style={styles.userLocationCore} />
                </View>

                {/* neighborhood restaurants */}
                <View style={[styles.restaurantPin, { top: '34%', left: '24%' }]}>
                    <CoffeeIcon />
                </View>
                <View style={[styles.restaurantPin, { top: '52%', left: '52%' }]}>
                    <PizzaIcon />
                </View>

                {/* the featured one — where the route arrives */}
                <View style={[styles.restaurantPin, styles.featuredPin]}>
                    <BurgerIcon size={26} />
                </View>

                <View style={styles.featuredCard}>
                    <Text style={styles.featuredName}>Burger House</Text>
                    <Text style={styles.featuredMeta}>
                        <Text style={styles.featuredRating}>4.8 ★</Text>
                        {'  ·  25–35 min  ·  KD 0.500'}
                    </Text>
                </View>
            </View>

            {currentPage === 1 && <SwipeHint pageIndex={1} text="Swipe left to continue" />}
        </View>
    );
};

const styles = StyleSheet.create({
    page: {
        flex: 1,
        backgroundColor: colors.bg,
    },

    header: {
        paddingTop: 84,
        paddingHorizontal: space[5],
    },

    eyebrow: {
        color: colors.primary,
        fontFamily: fonts.bold,
        fontSize: fontSize.xs,
        letterSpacing: 2,
    },
    title: {
        marginTop: space[2],
        color: colors.ink,
        fontFamily: fonts.bold,
        fontSize: 30,
        lineHeight: 38,
    },
    subtitle: {
        marginTop: space[3],
        color: colors.muted,
        fontFamily: fonts.regular,
        fontSize: fontSize.md,
        lineHeight: 24,
    },

    map: {
        flex: 1,
        marginTop: space[5],
        overflow: 'hidden',
        borderTopLeftRadius: radius.lg,
        borderTopRightRadius: radius.lg,
        backgroundColor: colors.primarySoft,
        borderTopWidth: 1,
        borderColor: colors.border,
    },

    areaLabel: {
        position: 'absolute',
        fontFamily: fonts.bold,
        fontSize: 10,
        letterSpacing: 2,
        color: colors.ink,
        opacity: 0.25,
    },

    userLocation: {
        position: 'absolute',
        top: '87%',
        left: '9%',
        width: 28,
        height: 28,
        alignItems: 'center',
        justifyContent: 'center',
    },
    userRing: {
        position: 'absolute',
        width: 28,
        height: 28,
        borderRadius: radius.pill,
        backgroundColor: colors.primary,
    },
    userLocationCore: {
        width: 13,
        height: 13,
        borderRadius: radius.pill,
        backgroundColor: colors.primary,
        borderWidth: 2.5,
        borderColor: colors.surface,
    },

    restaurantPin: {
        position: 'absolute',
        width: 48,
        height: 48,
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: radius.pill,
        backgroundColor: colors.surface,
        borderWidth: 1,
        borderColor: colors.border,
        shadowColor: colors.ink,
        shadowOpacity: 0.06,
        shadowRadius: 6,
        shadowOffset: { width: 0, height: 2 },
        elevation: 2,
    },
    featuredPin: {
        top: '8%',
        right: '7%',
        width: 58,
        height: 58,
        borderWidth: 2,
        borderColor: colors.primary,
    },
    pinTextUnused: {},

    featuredCard: {
        position: 'absolute',
        top: '22%',
        right: '4%',
        paddingVertical: space[2],
        paddingHorizontal: space[3],
        borderRadius: radius.md,
        backgroundColor: colors.surface,
        borderWidth: 1,
        borderColor: colors.border,
        shadowColor: colors.ink,
        shadowOpacity: 0.08,
        shadowRadius: 8,
        shadowOffset: { width: 0, height: 3 },
        elevation: 3,
    },
    featuredName: {
        fontFamily: fonts.bold,
        fontSize: fontSize.sm,
        color: colors.ink,
    },
    featuredMeta: {
        marginTop: 2,
        fontFamily: fonts.regular,
        fontSize: fontSize.xs,
        color: colors.muted,
    },
    featuredRating: {
        color: colors.warning,
        fontFamily: fonts.medium,
    },
});

export { DiscoverPage };