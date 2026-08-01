import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';

import { colors, fonts, fontSize, radius, space } from '../../theme/tokens';

const DiscoverButton = ({ onPress }: { onPress?: () => void }) => {
    return (
        <Pressable
            style={({ pressed }) => [styles.button, pressed && styles.pressed]}
            onPress={onPress}
        >
            {/* compass icon */}
            <Svg width={20} height={20} viewBox="0 0 24 24">
                <Circle cx="12" cy="12" r="9" fill="none" stroke={colors.onPrimary} strokeWidth={2} />
                <Path d="M15.5 8.5 L13 13 L8.5 15.5 L11 11 Z" fill={colors.onPrimary} />
            </Svg>
            <Text style={styles.text}>Can't decide? Discover</Text>
        </Pressable>
    );
};

const styles = StyleSheet.create({
    button: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: space[2],
        minHeight: 54,
        borderRadius: radius.md,
        backgroundColor: colors.primary,
    },
    pressed: { opacity: 0.9 },
    text: {
        color: colors.onPrimary,
        fontFamily: fonts.bold,
        fontSize: fontSize.md,
    },
});

export { DiscoverButton };