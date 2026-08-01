import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Path, Rect } from 'react-native-svg';

import { colors, fonts, fontSize, radius, space } from '../../theme/tokens';

/* ---- category icons ---- */

const icons: Record<string, React.FC<{ color: string }>> = {
    burgers: ({ color }) => (
        <Svg width={30} height={30} viewBox="0 0 24 24">
            <Path d="M4 10 C4 5.5 8 4 12 4 C16 4 20 5.5 20 10 Z" fill={color} />
            <Rect x="4" y="11.4" width="16" height="2.6" rx="1.3" fill={color} />
            <Path d="M4 15.6 h16 v1.4 a3 3 0 0 1 -3 3 h-10 a3 3 0 0 1 -3 -3 z" fill={color} />
        </Svg>
    ),
    pizza: ({ color }) => (
        <Svg width={30} height={30} viewBox="0 0 24 24">
            <Path d="M4 7 A 13 13 0 0 1 20 7 L12 21 Z" fill={color} />
            <Circle cx="10" cy="8.5" r="1.4" fill={colors.surface} />
            <Circle cx="14.5" cy="10.5" r="1.3" fill={colors.surface} />
            <Circle cx="11.5" cy="13.5" r="1.2" fill={colors.surface} />
        </Svg>
    ),
    arabic: ({ color }) => (
        <Svg width={30} height={30} viewBox="0 0 24 24">
            {/* shawarma wrap */}
            <Path d="M9 3 C 13 3, 15 6, 15 12 C 15 18, 13 21, 9 21 C 11 18, 11 6, 9 3 Z" fill={color} />
            <Path d="M9 3 L7 4 M9.6 7 L7 8 M10 11 L7.4 12 M10 15 L7.4 16 M9.4 18 L7 19"
                  stroke={color} strokeWidth={1.3} strokeLinecap="round" />
        </Svg>
    ),
    coffee: ({ color }) => (
        <Svg width={30} height={30} viewBox="0 0 24 24">
            <Path d="M4.5 8 h11.5 v6.5 a4.5 4.5 0 0 1 -4.5 4.5 h-2.5 a4.5 4.5 0 0 1 -4.5 -4.5 z" fill={color} />
            <Path d="M16.5 9.5 h1.6 a2.6 2.6 0 0 1 0 5.2 h-1.6" fill="none" stroke={color} strokeWidth={1.8} />
            <Path d="M7 3 v2 M10 3 v2 M13 3 v2" stroke={color} strokeWidth={1.5} strokeLinecap="round" />
        </Svg>
    ),
    desserts: ({ color }) => (
        <Svg width={30} height={30} viewBox="0 0 24 24">
            {/* cupcake */}
            <Path d="M6 11 h12 l-1.4 8 a1.5 1.5 0 0 1 -1.5 1.3 H8.9 a1.5 1.5 0 0 1 -1.5 -1.3 z" fill={color} />
            <Path d="M6 11 a6 6 0 0 1 12 0 Z" fill={color} opacity={0.55} />
            <Circle cx="12" cy="4.2" r="1.3" fill={color} />
        </Svg>
    ),
    sushi: ({ color }) => (
        <Svg width={30} height={30} viewBox="0 0 24 24">
            <Rect x="4" y="9" width="16" height="8" rx="4" fill={color} />
            <Rect x="10.5" y="9" width="3" height="8" fill={colors.surface} opacity={0.5} />
            <Circle cx="12" cy="13" r="2" fill={colors.surface} />
        </Svg>
    ),
    chicken: ({ color }) => (
        <Svg width={30} height={30} viewBox="0 0 24 24">
            <Path d="M13 4 a6 6 0 1 0 -5 9.5 L6 19 a2 2 0 0 0 3 1 l2.5 -4.5 A6 6 0 0 0 13 4 Z" fill={color} />
        </Svg>
    ),
    grocery: ({ color }) => (
        <Svg width={30} height={30} viewBox="0 0 24 24">
            <Path d="M4 6 h2 l2 11 a1.5 1.5 0 0 0 1.5 1.2 h7 a1.5 1.5 0 0 0 1.5 -1.2 L20 9 H7"
                  fill="none" stroke={color} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" />
            <Circle cx="10" cy="21" r="1.2" fill={color} />
            <Circle cx="17" cy="21" r="1.2" fill={color} />
        </Svg>
    ),
};

export type Category = { id: string; label: string; icon: keyof typeof icons };

export const CATEGORIES: Category[] = [
    { id: 'burgers', label: 'Burgers', icon: 'burgers' },
    { id: 'pizza', label: 'Pizza', icon: 'pizza' },
    { id: 'arabic', label: 'Arabic', icon: 'arabic' },
    { id: 'coffee', label: 'Coffee', icon: 'coffee' },
    { id: 'desserts', label: 'Desserts', icon: 'desserts' },
    { id: 'sushi', label: 'Sushi', icon: 'sushi' },
    { id: 'chicken', label: 'Chicken', icon: 'chicken' },
    { id: 'grocery', label: 'Grocery', icon: 'grocery' },
];

const CategoryGrid = ({
                          onSelect,
                      }: {
    onSelect?: (id: string) => void;
}) => {
    return (
        <View style={styles.grid}>
            {CATEGORIES.map((cat) => {
                const Icon = icons[cat.icon];
                return (
                    <Pressable
                        key={cat.id}
                        style={({ pressed }) => [styles.cell, pressed && styles.pressed]}
                        onPress={() => onSelect?.(cat.id)}
                    >
                        <View style={styles.iconTile}>
                            <Icon color={colors.primary} />
                        </View>
                        <Text style={styles.label} numberOfLines={1}>{cat.label}</Text>
                    </Pressable>
                );
            })}
        </View>
    );
};

const styles = StyleSheet.create({
    grid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        rowGap: space[4],
    },
    cell: {
        width: '25%',        // 4 per row
        alignItems: 'center',
        gap: space[2],
    },
    pressed: { opacity: 0.6 },
    iconTile: {
        width: 60,
        height: 60,
        borderRadius: radius.lg,
        backgroundColor: colors.primarySoft,
        alignItems: 'center',
        justifyContent: 'center',
    },
    label: {
        color: colors.text,
        fontFamily: fonts.medium,
        fontSize: fontSize.xs,
        textAlign: 'center',
    },
});

export { CategoryGrid };