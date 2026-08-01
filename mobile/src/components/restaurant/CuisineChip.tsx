import React from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';

import { colors, fonts, fontSize, radius, space } from '../../theme/tokens';

const CuisineChip = ({
                         label,
                         active,
                         onPress,
                     }: { label: string; active: boolean; onPress: () => void }) => {
    return (
        <Pressable
            onPress={onPress}
            style={[styles.chip, active && styles.chipActive]}
        >
            <Text style={[styles.text, active && styles.textActive]}>{label}</Text>
        </Pressable>
    );
};

const styles = StyleSheet.create({
    chip: {
        paddingVertical: space[2],
        paddingHorizontal: space[4],
        borderRadius: radius.pill,
        backgroundColor: colors.surface,
        borderWidth: 1,
        borderColor: colors.border,
    },
    chipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
    text: { color: colors.text, fontFamily: fonts.medium, fontSize: fontSize.sm },
    textActive: { color: colors.onPrimary, fontFamily: fonts.bold },
});

export { CuisineChip };