import React, { useState } from 'react';
import { View, StyleSheet, Text, Pressable, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import Svg, { Path } from 'react-native-svg';

import { colors, fonts, fontSize, radius, space } from '../../../theme/tokens';
import { CategoryGrid } from '../../../components/restaurant/CategoryGrid';
import { RestaurantCard } from '../../../components/restaurant/RestaurantCard';
import { OfferCard } from '../../../components/restaurant/OfferCard';
import {CUISINES, OFFERS, RESTAURANTS} from '../../../lib/mockData';
import {RouteBackdrop} from "../../../components/brand/RouteBackdrop";
import {DiscoverButton} from "../../../components/restaurant/DiscoverButton";
import {CuisineStrip} from "../../../components/restaurant/CuisineStrip";

const OFFER_SNAP = 332; // card width (320) + gap (12)

const HomeScreen = () => {
    const [offerIndex, setOfferIndex] = useState(0);

    return (
        <View style={styles.safe}>
            <StatusBar style="light" />
            <RouteBackdrop />



            <SafeAreaView edges={['top']} style={styles.headerSafe}>
                <View style={styles.header}>
                    <View style={styles.greetingRow}>
                        <View>
                            <Text style={styles.greetingName}>What are you craving?</Text>
                        </View>
                    </View>

                    <Pressable style={styles.deliverTo} hitSlop={8}>
                        <Text style={styles.deliverLabel}>Deliver to</Text>
                        <Text style={styles.deliverValue}>Salmiya</Text>
                        <Svg width={16} height={16} viewBox="0 0 24 24">
                            <Path
                                d="M7 10 L12 15 L17 10"
                                fill="none"
                                stroke={colors.onPrimary}
                                strokeWidth={2}
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            />
                        </Svg>
                    </Pressable>

                    <Pressable style={styles.search} hitSlop={4}>
                        <Svg width={18} height={18} viewBox="0 0 24 24">
                            <Path
                                d="M11 4 a7 7 0 1 0 0 14 a7 7 0 0 0 0 -14 M20 20 l-4 -4"
                                fill="none"
                                stroke={colors.muted}
                                strokeWidth={2}
                                strokeLinecap="round"
                            />
                        </Svg>
                        <Text style={styles.searchText}>Search restaurants or dishes</Text>
                    </Pressable>
                </View>
            </SafeAreaView>

            {/* scrolling content */}
            <ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.scroll}
            >
                {/* categories — the main way to find food */}
                {/* cuisines — browse by mood, horizontal */}
                <View style={styles.section}>
                    <CuisineStrip cuisines={CUISINES} onSelect={(id) => console.log('cuisine', id)} />
                </View>

                {/* divider */}
                <View style={styles.divider} />

                {/* categories — browse by dish */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Categories</Text>
                    <CategoryGrid onSelect={(id) => console.log('category', id)} />
                    <DiscoverButton onPress={() => console.log('discover')} />
                </View>

                {/* offers */}
                {OFFERS.length > 0 && (
                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>Special offers</Text>

                        <ScrollView
                            horizontal
                            showsHorizontalScrollIndicator={false}
                            contentContainerStyle={styles.offerRow}
                            snapToInterval={OFFER_SNAP}
                            decelerationRate="fast"
                            onMomentumScrollEnd={(e) =>
                                setOfferIndex(
                                    Math.round(e.nativeEvent.contentOffset.x / OFFER_SNAP)
                                )
                            }
                        >
                            {OFFERS.map((o) => (
                                <OfferCard key={o.id} offer={o} />
                            ))}
                        </ScrollView>

                        <View style={styles.dots}>
                            {OFFERS.map((o, i) => (
                                <View
                                    key={o.id}
                                    style={[styles.dot, i === offerIndex && styles.dotActive]}
                                />
                            ))}
                        </View>
                    </View>
                )}

                {/* nearby restaurants */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Nearby you</Text>
                    <View style={styles.list}>
                        {RESTAURANTS.map((r) => (
                            <RestaurantCard key={r.id} r={r} />
                        ))}
                    </View>
                </View>
            </ScrollView>
        </View>
    );
};

const styles = StyleSheet.create({
    safe: { flex: 1, backgroundColor: colors.bg },

    headerSafe: {
        backgroundColor: colors.primary,
        borderBottomLeftRadius: 28,
        borderBottomRightRadius: 28,
        overflow: 'hidden',
    },

    header: {
        paddingHorizontal: space[5],
        paddingTop: space[3],
        paddingBottom: space[5],
        gap: space[4],
    },

    greetingRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },

    greetingName: {
        color: colors.onPrimary,
        fontFamily: fonts.bold,
        fontSize: fontSize.xl,
        marginTop: 2,
    },

    deliverTo: { flexDirection: 'row', alignItems: 'center', gap: space[1] },

    deliverLabel: {
        color: 'rgba(255,255,255,0.75)',
        fontFamily: fonts.regular,
        fontSize: fontSize.sm,
    },

    deliverValue: {
        color: colors.onPrimary,
        fontFamily: fonts.bold,
        fontSize: fontSize.md,
        marginStart: space[1],
    },

    search: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: space[2],
        minHeight: 48,
        paddingHorizontal: space[4],
        borderRadius: radius.md,
        backgroundColor: colors.surface,
        borderWidth: 1,
        borderColor: colors.border,
    },

    searchText: {
        color: colors.muted,
        fontFamily: fonts.regular,
        fontSize: fontSize.base,
    },

    scroll: { paddingBottom: space[6] },

    section: { marginTop: space[5], paddingHorizontal: space[5], gap: space[3] },

    sectionTitle: { color: colors.ink, fontFamily: fonts.bold, fontSize: fontSize.lg },

    offerRow: { paddingEnd: space[5], gap: space[3] },

    divider: {
        height: 1,
        backgroundColor: colors.border,
        marginHorizontal: space[5],
        marginTop: space[5],
    },

    dots: {
        flexDirection: 'row',
        justifyContent: 'center',
        gap: space[2],
        marginTop: space[2],
    },
    dot: {
        width: 7,
        height: 7,
        borderRadius: radius.pill,
        backgroundColor: colors.border,
    },
    dotActive: {
        backgroundColor: colors.ink,
        width: 20,
    },

    list: { gap: space[3] },
});

export default HomeScreen;