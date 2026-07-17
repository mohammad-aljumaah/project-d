import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { SwipeHint } from './SwipeHint';
import { colors, fonts, fontSize, radius, space } from '../../theme/tokens';

type DiscoverPageProps = { currentPage: number };

const DiscoverPage = ({ currentPage }: DiscoverPageProps) => {
    return (
        <View style={styles.page}>
            <View style={styles.content}>
                <Text style={styles.eyebrow}>DISCOVER</Text>
                <Text style={styles.title}>Every restaurant around you</Text>
                <Text style={styles.subtitle}>Browse nearby restaurants and order directly</Text>

                <View style={styles.map}>
                    <View style={[styles.road, styles.roadHorizontal]} />
                    <View style={[styles.road, styles.roadVertical]} />

                    {/* the brand route, weaving between the pins */}
                    <Svg style={StyleSheet.absoluteFill} viewBox="0 0 300 300" preserveAspectRatio="none">
                        <Path
                            d="M60 80 C 140 40, 200 140, 235 190 S 150 280, 100 250"
                            fill="none"
                            stroke={colors.primary}
                            strokeWidth={4}
                            strokeLinecap="round"
                            strokeDasharray="1 12"
                        />
                    </Svg>

                    <View style={[styles.restaurantPin, styles.pinOne]}>
                        <Text style={styles.pinText}>🍔</Text>
                    </View>
                    <View style={[styles.restaurantPin, styles.pinTwo]}>
                        <Text style={styles.pinText}>🍕</Text>
                    </View>
                    <View style={[styles.restaurantPin, styles.pinThree]}>
                        <Text style={styles.pinText}>☕</Text>
                    </View>

                    <View style={styles.userLocation}>
                        <View style={styles.userLocationCore} />
                    </View>
                </View>
            </View>

            {currentPage === 1 && <SwipeHint pageIndex={1} text="Swipe left to continue" />}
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
    content: { transform: [{ translateY: -30 }] },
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
        height: 300,
        marginTop: space[6],
        overflow: 'hidden',
        borderRadius: radius.lg,
        backgroundColor: colors.primarySoft,
        borderWidth: 1,
        borderColor: colors.border,
    },
    road: { position: 'absolute', backgroundColor: colors.surface },
    roadHorizontal: {
        top: 125, left: -20, width: '120%', height: 45,
        transform: [{ rotate: '-8deg' }],
    },
    roadVertical: {
        top: -20, left: 145, width: 48, height: '120%',
        transform: [{ rotate: '18deg' }],
    },
    restaurantPin: {
        position: 'absolute', width: 48, height: 48,
        alignItems: 'center', justifyContent: 'center',
        borderRadius: radius.pill, backgroundColor: colors.surface,
        borderWidth: 1, borderColor: colors.border,
    },
    pinOne: { top: 45, left: 45 },
    pinTwo: { top: 170, right: 48 },
    pinThree: { bottom: 36, left: 80 },
    pinText: { fontSize: 22 },
    userLocation: {
        position: 'absolute', top: 132, left: 155,
        width: 28, height: 28, alignItems: 'center', justifyContent: 'center',
        borderRadius: radius.pill, backgroundColor: colors.primarySoft,
        borderWidth: 1, borderColor: colors.primary,
    },
    userLocationCore: {
        width: 12, height: 12, borderRadius: radius.pill,
        backgroundColor: colors.primary,
    },
});

export { DiscoverPage };