import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { SwipeHint } from './SwipeHint';
import { colors, fonts, fontSize, radius, space } from '../../theme/tokens';

type TrackingPageProps = {
    currentPage: number;
};

const TrackingPage = ({ currentPage }: TrackingPageProps) => {
    return (
        <View style={styles.page}>
            <View style={styles.content}>
                <Text style={styles.eyebrow}>TRACK</Text>

                <Text style={styles.title}>Track your order live</Text>

                <Text style={styles.subtitle}>
                    From the kitchen to your door, step by step
                </Text>

                <View style={styles.map}>
                    {/* dashed brand route: restaurant → rider → home */}
                    <Svg
                        style={StyleSheet.absoluteFill}
                        viewBox="0 0 300 320"
                        preserveAspectRatio="none"
                    >
                        <Path
                            d="M70 215 C 110 190, 130 160, 165 150 S 230 110, 245 95"
                            fill="none"
                            stroke={colors.primary}
                            strokeWidth={4}
                            strokeLinecap="round"
                            strokeDasharray="1 12"
                        />
                    </Svg>

                    <View style={styles.restaurantMarker}>
                        <Text style={styles.markerEmoji}>🍽️</Text>
                    </View>

                    <View style={styles.riderMarker}>
                        <Text style={styles.markerEmoji}>🛵</Text>
                    </View>

                    <View style={styles.homeMarker}>
                        <Text style={styles.markerEmoji}>🏠</Text>
                    </View>

                    <View style={styles.statusCard}>
                        <Text style={styles.statusLabel}>
                            Your order is on the way
                        </Text>

                        <Text style={styles.statusTime}>
                            Arriving in 12 minutes
                        </Text>
                    </View>
                </View>
            </View>

            {currentPage === 2 && (
                <SwipeHint pageIndex={2} text="Swipe left to get started" />
            )}
        </View>
    );
};

const styles = StyleSheet.create({
    page: {
        flex: 1,
        justifyContent: 'center',
        paddingHorizontal: space[5],
        backgroundColor: colors.bg,
    },

    content: {
        transform: [{ translateY: -30 }],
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
        height: 320,
        marginTop: space[6],
        overflow: 'hidden',
        borderRadius: radius.lg,
        backgroundColor: colors.primarySoft,
        borderWidth: 1,
        borderColor: colors.border,
    },

    restaurantMarker: {
        position: 'absolute',
        top: 190,
        left: 45,
        width: 52,
        height: 52,
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: radius.pill,
        backgroundColor: colors.surface,
        borderWidth: 1,
        borderColor: colors.border,
    },

    riderMarker: {
        position: 'absolute',
        top: 120,
        left: 150,
        width: 58,
        height: 58,
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: radius.pill,
        backgroundColor: colors.surface,
        borderWidth: 1,
        borderColor: colors.border,
    },

    homeMarker: {
        position: 'absolute',
        top: 72,
        right: 42,
        width: 52,
        height: 52,
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: radius.pill,
        backgroundColor: colors.surface,
        borderWidth: 1,
        borderColor: colors.border,
    },

    markerEmoji: {
        fontSize: 24,
    },

    statusCard: {
        position: 'absolute',
        right: space[4],
        bottom: space[4],
        left: space[4],
        padding: space[4],
        borderRadius: radius.lg,
        backgroundColor: colors.surface,
        borderWidth: 1,
        borderColor: colors.border,
    },

    statusLabel: {
        color: colors.ink,
        fontFamily: fonts.bold,
        fontSize: fontSize.md,
    },

    statusTime: {
        marginTop: 4,
        color: colors.primary,
        fontFamily: fonts.medium,
        fontSize: fontSize.sm,
    },
});

export { TrackingPage };