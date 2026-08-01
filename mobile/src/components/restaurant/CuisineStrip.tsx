import React from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { colors, fonts, fontSize, radius, space } from '../../theme/tokens';

export type Cuisine = { id: string; label: string; imageUrl: string };

const CuisineStrip = ({
                          cuisines,
                          onSelect,
                      }: {
    cuisines: Cuisine[];
    onSelect?: (id: string) => void;
}) => {
    return (
        <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.row}
        >
            {cuisines.map((c) => (
                <Pressable
                    key={c.id}
                    style={({ pressed }) => [styles.item, pressed && styles.pressed]}
                    onPress={() => onSelect?.(c.id)}
                >
                    <View style={styles.ring}>
                        <Image source={{ uri: c.imageUrl }} style={styles.image} />
                    </View>
                    <Text style={styles.label} numberOfLines={1}>{c.label}</Text>
                </Pressable>
            ))}
        </ScrollView>
    );
};

const styles = StyleSheet.create({
    row: { paddingEnd: space[5], gap: space[4] },
    item: { alignItems: 'center', gap: space[2], width: 72 },
    pressed: { opacity: 0.7 },
    ring: {
        width: 68,
        height: 68,
        borderRadius: radius.pill,
        padding: 3,
        borderWidth: 2,
        borderColor: colors.primary,
        backgroundColor: colors.surface,
    },
    image: {
        width: '100%',
        height: '100%',
        borderRadius: radius.pill,
    },
    label: {
        color: colors.text,
        fontFamily: fonts.medium,
        fontSize: fontSize.xs,
        textAlign: 'center',
    },
});

export { CuisineStrip };