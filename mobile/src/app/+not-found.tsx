import React, { useEffect, useRef } from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import Svg, { Path, Circle } from 'react-native-svg';

import { colors, fonts, fontSize, radius, space } from '../theme/tokens';
import {StatusBar} from "expo-status-bar";

export default function NotFound() {
    // the missing arrival dot, searching for itself
    const pulse = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        const loop = Animated.loop(
            Animated.sequence([
                Animated.timing(pulse, {
                    toValue: 1,
                    duration: 1100,
                    useNativeDriver: true,
                }),
                Animated.timing(pulse, {
                    toValue: 0,
                    duration: 1100,
                    useNativeDriver: true,
                }),
            ])
        );
        loop.start();
        return () => loop.stop();
    }, [pulse]);

    const scale = pulse.interpolate({
        inputRange: [0, 1],
        outputRange: [1, 1.35],
    });
    const fade = pulse.interpolate({
        inputRange: [0, 1],
        outputRange: [0.55, 0.1],
    });

    return (
        <View style={styles.page}>
            <StatusBar style={'dark'} />

            <View style={styles.stage}>
                {/* the route that leads nowhere */}
                <Svg width={280} height={200} viewBox="0 0 280 200">
                    <Path
                        d="M10 170 C 60 120, 40 80, 100 90 S 180 140, 200 100 S 235 55, 244 48"
                        fill="none"
                        stroke={colors.primary}
                        strokeWidth={5}
                        strokeLinecap="round"
                        strokeDasharray="1 14"
                    />
                    {/* faint start point — where the journey began */}
                    <Circle cx={10} cy={170} r={7} fill={colors.primary} opacity={0.35} />
                </Svg>

                {/* where the arrival dot SHOULD be — pulsing empty */}
                <Animated.View
                    style={[
                        styles.ghostDot,
                        { transform: [{ scale }], opacity: fade },
                    ]}
                />
                <View style={styles.ghostDotCore} />
            </View>

            <Text style={styles.code}>404</Text>

            <Text style={styles.title}>This page never arrived</Text>

            <Text style={styles.body}>
                The route ran out before it got here.{'\n'}الصفحة ضاعت بالطريق
            </Text>

            <Pressable
                style={({ pressed }) => [styles.button, pressed && styles.pressed]}
                onPress={() => router.replace('/')}
            >
                <Text style={styles.buttonText}>Take me home</Text>
            </Pressable>
        </View>
    );
}

const styles = StyleSheet.create({
    page: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: space[6],
        backgroundColor: colors.bg,
    },

    stage: {
        width: 280,
        height: 200,
        marginBottom: space[4],
    },

    // pulsing ring where the dot should have landed
    ghostDot: {
        position: 'absolute',
        top: 30,
        right: 10,
        width: 36,
        height: 36,
        borderRadius: radius.pill,
        borderWidth: 3,
        borderColor: colors.primary,
        borderStyle: 'dashed',
    },

    // tiny hollow center, so the spot isn't fully empty
    ghostDotCore: {
        position: 'absolute',
        top: 44,
        right: 24,
        width: 8,
        height: 8,
        borderRadius: radius.pill,
        backgroundColor: colors.primarySoft,
        borderWidth: 1,
        borderColor: colors.primary,
    },

    code: {
        fontFamily: fonts.bold,
        fontSize: 64,
        color: colors.ink,
        letterSpacing: 2,
    },

    title: {
        marginTop: space[1],
        fontFamily: fonts.bold,
        fontSize: fontSize.lg,
        color: colors.ink,
        textAlign: 'center',
    },

    body: {
        marginTop: space[2],
        fontFamily: fonts.regular,
        fontSize: fontSize.base,
        color: colors.muted,
        textAlign: 'center',
        lineHeight: 24,
    },

    button: {
        marginTop: space[6],
        minHeight: 52,
        paddingHorizontal: space[6],
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: radius.md,
        backgroundColor: colors.primary,
    },

    buttonText: {
        fontFamily: fonts.bold,
        fontSize: fontSize.md,
        color: colors.onPrimary,
    },

    pressed: {
        opacity: 0.85,
    },
});