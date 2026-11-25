import React, {useEffect, useRef} from 'react';
import {Animated, StyleSheet, Text, View} from 'react-native';
import Svg, {Circle, Line, Path, Rect} from 'react-native-svg';

import {SwipeHint} from './SwipeHint';
import {colors, fonts, fontSize, radius, space} from '../../theme/tokens';

type TrackingPageProps = {
    currentPage: number;
};

/* ---- tiny vector icons (no emojis) ---- */

const StoreIcon = ({size = 24, color = colors.ink}) => (
    <Svg width={size} height={size} viewBox="0 0 24 24">
        {/* awning */}
        <Path d="M3 9 L5 4 h14 l2 5 a2.5 2.5 0 0 1 -5 0 a2.5 2.5 0 0 1 -4 0 a2.5 2.5 0 0 1 -4 0 a2.5 2.5 0 0 1 -5 0 z"
              fill={color}/>
        {/* shop body + door */}
        <Path d="M5 12 h14 v8 h-5 v-5 h-4 v5 H5 z" fill={color}/>
    </Svg>
);

interface RiderIconProps {
    color?: string
}

const RiderIcon = ({size = 26, color = colors.ink,}) => (
    <Svg width={size} height={size} viewBox="0 0 24 24">
        {/* wheels */}
        <Circle cx="6" cy="18" r="2.6" fill="none" stroke={color} strokeWidth="1.8"/>
        <Circle cx="18.5" cy="18" r="2.6" fill="none" stroke={color} strokeWidth="1.8"/>
        {/* body + handlebar */}
        <Path
            d="M6 18 L10 18 L13 11 h4 M13 11 l2.5 7"
            fill="none" stroke={color} strokeWidth="1.9"
            strokeLinecap="round" strokeLinejoin="round"
        />
        {/* delivery box */}
        <Rect x="14.6" y="4.2" width="5.6" height="5" rx="1.2" fill={color}/>
    </Svg>
);

const HomeIcon = ({size = 24, color = colors.ink}) => (
    <Svg width={size} height={size} viewBox="0 0 24 24">
        <Path d="M12 3.5 L21 11 v9 h-5.6 v-5.4 h-6.8 V20 H3 v-9 z" fill={color}/>
    </Svg>
);

/* ---- the page ---- */

const TrackingPage = ({currentPage}: TrackingPageProps) => {
    // "live" pulse on the rider
    const pulse = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        const loop = Animated.loop(
            Animated.sequence([
                Animated.timing(pulse, {toValue: 1, duration: 1400, useNativeDriver: true}),
                Animated.timing(pulse, {toValue: 0, duration: 0, useNativeDriver: true}),
            ])
        );
        loop.start();
        return () => loop.stop();
    }, [pulse]);

    const ringScale = pulse.interpolate({inputRange: [0, 1], outputRange: [1, 1.9]});
    const ringFade = pulse.interpolate({inputRange: [0, 0.7, 1], outputRange: [0.4, 0.1, 0]});

    return (
        <View style={styles.page}>
            <View style={styles.header}>
                <Text style={styles.eyebrow}>TRACK</Text>
                <Text style={styles.title}>Track your order live</Text>
                <Text style={styles.subtitle}>
                    From the kitchen to your door, step by step
                </Text>
            </View>

            {/* full-bleed map */}
            <View style={styles.map}>
                <Svg
                    style={StyleSheet.absoluteFill}
                    viewBox="0 0 320 440"
                    preserveAspectRatio="none"
                >
                    {/* street grid — same world as Discover */}
                    <Line x1="0" y1="70" x2="320" y2="78" stroke={colors.surface} strokeWidth="14"/>
                    <Line x1="0" y1="176" x2="320" y2="168" stroke={colors.surface} strokeWidth="16"/>
                    <Line x1="0" y1="280" x2="320" y2="288" stroke={colors.surface} strokeWidth="13"/>
                    <Line x1="0" y1="386" x2="320" y2="380" stroke={colors.surface} strokeWidth="15"/>
                    <Line x1="84" y1="0" x2="76" y2="440" stroke={colors.surface} strokeWidth="14"/>
                    <Line x1="208" y1="0" x2="216" y2="440" stroke={colors.surface} strokeWidth="16"/>

                    {/* park + building footprints */}
                    <Rect x="106" y="88" width="60" height="48" rx="12"
                          fill={colors.primary} opacity={0.12}/>
                    <Rect x="16" y="90" width="32" height="22" rx="5" fill={colors.surface} opacity={0.55}/>
                    <Rect x="232" y="196" width="34" height="24" rx="5" fill={colors.surface} opacity={0.55}/>
                    <Rect x="120" y="308" width="30" height="22" rx="5" fill={colors.surface} opacity={0.55}/>
                    <Rect x="24" y="404" width="36" height="24" rx="5" fill={colors.surface} opacity={0.55}/>

                    {/* traveled: restaurant → rider (solid) */}
                    <Path
                        d="M52 386 C 96 356, 80 300, 128 268 S 176 232, 176 210"
                        fill="none"
                        stroke={colors.primary}
                        strokeWidth={4.5}
                        strokeLinecap="round"
                    />
                    {/* remaining: rider → home (dashed) */}
                    <Path
                        d="M176 210 C 176 170, 226 150, 244 118 S 258 80, 262 62"
                        fill="none"
                        stroke={colors.primary}
                        strokeWidth={4.5}
                        strokeLinecap="round"
                        strokeDasharray="1 12"
                    />
                </Svg>

                {/* restaurant — start */}
                <View style={[styles.marker, { top: '84%', start: '9%' }]}>
                    <StoreIcon />
                </View>

                {/* rider — live, featured */}
                <View style={[styles.marker, styles.riderMarker]}>
                    <Animated.View
                        style={[styles.riderRing, { transform: [{ scale: ringScale }], opacity: ringFade }]}
                    />
                    <RiderIcon color={colors.primary} />
                </View>

                {/* home — destination */}
                <View style={[styles.marker, { top: '9%', end: '9%' }]}>
                    <HomeIcon />
                </View>

                {/* live status card */}
                <View style={styles.statusCard}>
                    <View style={styles.statusTopRow}>
                        <Text style={styles.statusLabel}>Your order is on the way</Text>
                        <View style={styles.etaPill}>
                            <Text style={styles.etaText}>12 min</Text>
                        </View>
                    </View>

                    {/* progress: preparing ✓ → on the way (now) → delivered */}
                    <View style={styles.progressTrack}>
                        <View style={styles.progressDone}/>
                        <View style={styles.progressRemaining}/>
                    </View>

                    <View style={styles.stepsRow}>
                        <Text style={[styles.stepText, styles.stepDone]}>Preparing</Text>
                        <Text style={[styles.stepText, styles.stepActive]}>On the way</Text>
                        <Text style={styles.stepText}>Delivered</Text>
                    </View>
                </View>
            </View>

            {currentPage === 2 && (
                <SwipeHint pageIndex={2} text="Swipe left to get started"/>
            )}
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

    marker: {
        position: 'absolute',
        width: 52,
        height: 52,
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: radius.pill,
        backgroundColor: colors.surface,
        borderWidth: 1,
        borderColor: colors.border,
        shadowColor: colors.ink,
        shadowOpacity: 0.06,
        shadowRadius: 6,
        shadowOffset: {width: 0, height: 2},
        elevation: 2,
    },

    riderMarker: {
        top: '42%',
        start: '46%',
        width: 60,
        height: 60,
        borderWidth: 2,
        borderColor: colors.primary,
    },

    riderRing: {
        position: 'absolute',
        width: 60,
        height: 60,
        borderRadius: radius.pill,
        backgroundColor: colors.primary,
    },

    statusCard: {
        position: 'absolute',
        end: space[4],
        bottom: space[4],
        start: space[4],
        padding: space[4],
        borderRadius: radius.lg,
        backgroundColor: colors.surface,
        borderWidth: 1,
        borderColor: colors.border,
        shadowColor: colors.ink,
        shadowOpacity: 0.08,
        shadowRadius: 10,
        shadowOffset: { width: 0, height: 4 },
        elevation: 4,
    },

    statusTopRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },

    statusLabel: {
        color: colors.ink,
        fontFamily: fonts.bold,
        fontSize: fontSize.md,
    },

    etaPill: {
        paddingVertical: 4,
        paddingHorizontal: space[3],
        borderRadius: radius.pill,
        backgroundColor: colors.primarySoft,
    },

    etaText: {
        color: colors.primary,
        fontFamily: fonts.bold,
        fontSize: fontSize.sm,
    },

    progressTrack: {
        flexDirection: 'row',
        height: 6,
        marginTop: space[3],
        borderRadius: radius.pill,
        overflow: 'hidden',
        gap: 3,
    },

    progressDone: {
        flex: 55,
        backgroundColor: colors.primary,
        borderRadius: radius.pill,
    },

    progressRemaining: {
        flex: 45,
        backgroundColor: colors.border,
        borderRadius: radius.pill,
    },

    stepsRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginTop: space[2],
    },

    stepText: {
        fontFamily: fonts.regular,
        fontSize: fontSize.xs,
        color: colors.muted,
    },

    stepDone: {
        color: colors.primary,
    },

    stepActive: {
        color: colors.ink,
        fontFamily: fonts.medium,
    },
});

export {TrackingPage};