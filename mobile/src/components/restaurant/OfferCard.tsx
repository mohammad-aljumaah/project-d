import React from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { colors, fonts, fontSize, radius, space } from '../../theme/tokens';

export type Offer = {
    id: string;
    discount: string;      // "30% Off"
    subtitle: string;      // "full menu"
    footnote?: string;     // "+ 100 fils delivery"
    imageUrl: string;
};

const CARD_WIDTH = 320;
const CARD_HEIGHT = 170;

const OfferCard = ({ offer, onPress }: { offer: Offer; onPress?: () => void }) => {
    return (
        <Pressable
            style={({ pressed }) => [styles.card, pressed && styles.pressed]}
            onPress={onPress}
        >
            {/* left text panel */}
            <View style={styles.textPanel}>
                <View style={styles.discountBadge}>
                    <Text style={styles.discountText}>{offer.discount}</Text>
                </View>
                <Text style={styles.subtitle} numberOfLines={1}>{offer.subtitle}</Text>
                {offer.footnote && (
                    <Text style={styles.footnote} numberOfLines={1}>{offer.footnote}</Text>
                )}
            </View>

            {/* right image with a diagonal edge */}
            <View style={styles.imageWrap}>
                <Image source={{ uri: offer.imageUrl }} style={styles.image} />
                {/* diagonal cream wedge overlapping the photo's left edge */}
                <Svg
                    width={40}
                    height={CARD_HEIGHT}
                    viewBox="0 0 40 170"
                    preserveAspectRatio="none"
                    style={styles.wedge}
                >
                    <Path d="M40 0 L14 0 L0 170 L40 170 Z" fill={colors.primarySoft} />
                </Svg>
            </View>
        </Pressable>
    );
};

const styles = StyleSheet.create({
    card: {
        width: CARD_WIDTH,
        height: CARD_HEIGHT,
        flexDirection: 'row',
        borderRadius: radius.lg,
        backgroundColor: colors.primarySoft,
        overflow: 'hidden',
    },
    pressed: { opacity: 0.92 },

    textPanel: {
        width: '54%',
        padding: space[4],
        justifyContent: 'center',
        gap: space[1],
    },

    discountBadge: {
        alignSelf: 'flex-start',
        paddingVertical: 4,
        paddingHorizontal: space[2],
        borderRadius: radius.sm,
        backgroundColor: colors.primary,
        marginBottom: space[1],
    },
    discountText: {
        color: colors.onPrimary,
        fontFamily: fonts.bold,
        fontSize: 26,
    },

    subtitle: {
        color: colors.ink,
        fontFamily: fonts.bold,
        fontSize: 24,
    },

    footnote: {
        color: colors.primary,
        fontFamily: fonts.bold,
        fontSize: fontSize.md,
        marginTop: 2,
    },

    imageWrap: {
        flex: 1,
        backgroundColor: colors.primarySoft,
    },
    image: {
        width: '100%',
        height: '100%',
    },
    wedge: {
        position: 'absolute',
        top: 0,
        start: -1,
    },
});

export { OfferCard };