import React from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { colors, fonts, fontSize, radius, space } from '../../theme/tokens';

export type Restaurant = {
    id: string;
    companyId?: string;
    name: string;
    imageUrl: string;
    logoUrl: string;
    cuisine: string;
    rating: number;
    deliveryTimeMin: number;
    deliveryTimeMax: number;
    deliveryFeeFils: number;
    isOpen: boolean;
    offer?: string;
};

const kd = (fils: number) => (fils === 0 ? 'Free' : `KD ${(fils / 1000).toFixed(3)}`);

const RestaurantCard = ({ r, onPress }: { r: Restaurant; onPress?: () => void }) => {
    return (
        <Pressable
            style={({ pressed }) => [styles.card, pressed && styles.pressed]}
            onPress={onPress}
        >
            {/* image with logo badge + offer */}
            <View style={styles.imageWrap}>
                <Image source={{ uri: r.imageUrl }} style={styles.image} />

                {/* logo badge, top-left */}
                <View style={styles.logoBadge}>
                    <Image source={{ uri: r.logoUrl }} style={styles.logo} />
                </View>

                {r.offer && (
                    <View style={styles.offerBadge}>
                        <Text style={styles.offerText}>{r.offer}</Text>
                    </View>
                )}

                {!r.isOpen && (
                    <View style={styles.closedOverlay}>
                        <Text style={styles.closedText}>Closed</Text>
                    </View>
                )}
            </View>

            {/* info row */}
            <View style={styles.body}>
                <View style={styles.titleRow}>
                    <Text style={styles.name} numberOfLines={1}>{r.name}</Text>
                    <View style={styles.rating}>
                        <Svg width={13} height={13} viewBox="0 0 24 24">
                            <Path
                                d="M12 2 l3 6.5 l7 .6 l-5.3 4.6 l1.6 6.8 L12 17.5 L5.7 20.5 l1.6 -6.8 L2 9.1 l7 -.6 z"
                                fill={colors.warning}
                            />
                        </Svg>
                        <Text style={styles.ratingText}>{r.rating.toFixed(1)}</Text>
                    </View>
                </View>

                <View style={styles.metaRow}>
                    <View style={styles.metaItem}>
                        <Svg width={14} height={14} viewBox="0 0 24 24">
                            <Path
                                d="M12 3 a9 9 0 1 0 0 18 a9 9 0 0 0 0 -18 M12 7 v5 l3.5 2"
                                fill="none"
                                stroke={colors.muted}
                                strokeWidth={2}
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            />
                        </Svg>
                        <Text style={styles.metaText}>{r.deliveryTimeMin}–{r.deliveryTimeMax} min</Text>
                    </View>

                    <View style={styles.metaDot} />

                    <View style={styles.metaItem}>
                        <Svg width={14} height={14} viewBox="0 0 24 24">
                            <Path
                                d="M5 8 h14 l-1 10 a1.5 1.5 0 0 1 -1.5 1.4 H7.5 A1.5 1.5 0 0 1 6 18 z M8 8 V6 a4 4 0 0 1 8 0 V8"
                                fill="none"
                                stroke={colors.muted}
                                strokeWidth={2}
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            />
                        </Svg>
                        <Text style={styles.metaText}>{kd(r.deliveryFeeFils)}</Text>
                    </View>
                </View>
            </View>
        </Pressable>
    );
};

const styles = StyleSheet.create({
    card: {
        borderRadius: radius.lg,
        backgroundColor: colors.surface,
        borderWidth: 1,
        borderColor: colors.border,
        overflow: 'hidden',
    },
    pressed: { opacity: 0.9 },

    imageWrap: { height: 150, backgroundColor: colors.primarySoft },
    image: { width: '100%', height: '100%' },

    logoBadge: {
        position: 'absolute',
        top: space[3],
        start: space[3],
        width: 48,
        height: 48,
        borderRadius: radius.md,
        backgroundColor: colors.surface,
        alignItems: 'center',
        justifyContent: 'center',
        padding: 3,
        shadowColor: colors.ink,
        shadowOpacity: 0.15,
        shadowRadius: 6,
        shadowOffset: { width: 0, height: 2 },
        elevation: 4,
    },
    logo: {
        width: '100%',
        height: '100%',
        borderRadius: radius.sm,
    },

    offerBadge: {
        position: 'absolute',
        top: space[3],
        end: space[3],
        paddingVertical: 4,
        paddingHorizontal: space[3],
        borderRadius: radius.pill,
        backgroundColor: colors.warning,
    },
    offerText: {
        color: colors.onWarning,
        fontFamily: fonts.bold,
        fontSize: fontSize.xs,
    },

    closedOverlay: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: 'rgba(20,32,26,0.45)',
        alignItems: 'center',
        justifyContent: 'center',
    },
    closedText: {
        color: colors.onPrimary,
        fontFamily: fonts.bold,
        fontSize: fontSize.lg,
    },

    body: { padding: space[3], gap: space[2] },

    titleRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: space[2],
    },
    name: { flex: 1, color: colors.ink, fontFamily: fonts.bold, fontSize: fontSize.md },

    rating: { flexDirection: 'row', alignItems: 'center', gap: 3 },
    ratingText: { color: colors.ink, fontFamily: fonts.medium, fontSize: fontSize.sm },

    metaRow: { flexDirection: 'row', alignItems: 'center', gap: space[3] },
    metaItem: { flexDirection: 'row', alignItems: 'center', gap: space[1] },
    metaText: { color: colors.muted, fontFamily: fonts.regular, fontSize: fontSize.sm },
    metaDot: { width: 3, height: 3, borderRadius: radius.pill, backgroundColor: colors.muted },
});

export { RestaurantCard };