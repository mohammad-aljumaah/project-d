import React, {useEffect, useRef, useState} from 'react';
import {Animated, Easing, StyleSheet, Text, View,} from 'react-native';
import {colors} from "../../theme/tokens";

type SwipeHintProps = {
    pageIndex: number;
    text?: string;
    tone?: 'light' | 'dark';
};

const SwipeHint = ({ pageIndex, text = 'Swipe left to continue', tone = 'dark'}: SwipeHintProps)=> {

    const [visible, setVisible] = useState(false);

    const fadeAnim = useRef(new Animated.Value(0)).current;
    const gestureAnim = useRef(new Animated.Value(0)).current;

    const c = tone === 'light'
        ? { ring: 'rgba(255,255,255,0.7)', fill: 'rgba(255,255,255,0.45)', trail: 'rgba(255,255,255,0.3)', text: '#FFFFFF' }
        : { ring: 'rgba(20,32,26,0.45)',  fill: 'rgba(20,32,26,0.25)',  trail: 'rgba(20,32,26,0.18)', text: colors.muted };

    useEffect(() => {
        let loopTimeout: ReturnType<typeof setTimeout> | undefined;
        let sequenceAnimation: Animated.CompositeAnimation | undefined;
        let isMounted = true;

        const startHintCycle = () => {
            loopTimeout = setTimeout(() => {
                if (!isMounted) {
                    return;
                }

                setVisible(true);
                gestureAnim.setValue(0);
                fadeAnim.setValue(0);

                sequenceAnimation = Animated.sequence([
                    Animated.timing(fadeAnim, {
                        toValue: 1,
                        duration: 600,
                        useNativeDriver: true,
                    }),

                    Animated.timing(gestureAnim, {
                        toValue: -200,
                        duration: 2500,
                        easing: Easing.bezier(0.25, 1, 0.5, 1),
                        useNativeDriver: true,
                    }),

                    Animated.timing(fadeAnim, {
                        toValue: 0,
                        duration: 600,
                        useNativeDriver: true,
                    }),
                ]);

                sequenceAnimation.start(({finished}) => {
                    if (!finished || !isMounted) {
                        return;
                    }

                    setVisible(false);
                    startHintCycle();
                });
            }, 5000);
        };

        startHintCycle();

        return () => {
            isMounted = false;

            if (loopTimeout) {
                clearTimeout(loopTimeout);
            }

            sequenceAnimation?.stop();
        };
    }, [pageIndex, fadeAnim, gestureAnim]);

    if (!visible) {
        return null;
    }

    const trail1 = Animated.multiply(gestureAnim, 0.85);
    const trail2 = Animated.multiply(gestureAnim, 0.7);
    const trail3 = Animated.multiply(gestureAnim, 0.55);

    return (
        <Animated.View
            pointerEvents="none"
            style={[
                styles.hintWrapper,
                {
                    opacity: fadeAnim,
                },
            ]}
        >
            <View style={styles.trackContainer}>
                <Animated.View
                    style={[
                        styles.trailDot,
                        {
                            opacity: 0.15,
                            transform: [
                                {translateX: trail3},
                                {scale: 0.6},
                            ],
                        },
                    ]}
                />

                <Animated.View
                    style={[
                        styles.trailDot,
                        {
                            opacity: 0.25,
                            transform: [
                                {translateX: trail2},
                                {scale: 0.8},
                            ],
                        },
                    ]}
                />

                <Animated.View
                    style={[
                        styles.trailDot,
                        {
                            opacity: 0.4,
                            transform: [{translateX: trail1}],
                        },
                    ]}
                />

                <Animated.View
                    style={[
                        styles.touchIndicator,
                        {
                            transform: [{translateX: gestureAnim}],
                        },
                    ]}
                />
            </View>

            <Text style={styles.hintText}>{text}</Text>
        </Animated.View>
    );
}

const styles = StyleSheet.create({
    hintWrapper: {
        position: 'absolute',
        right: 0,
        bottom: 130,
        left: 0,
        alignItems: 'center',
    },

    trackContainer: {
        width: 300,
        height: 80,
        position: 'relative',
        justifyContent: 'center',
        alignItems: 'flex-end',
        paddingRight: 15,
    },

    touchIndicator: {
        position: 'absolute',
        width: 48,
        height: 48,
        borderRadius: 24,
        borderWidth: 2,
        borderColor: 'rgba(255, 255, 255, 0.7)',
        backgroundColor: 'rgba(255, 255, 255, 0.45)',
    },

    trailDot: {
        position: 'absolute',
        width: 42,
        height: 42,
        borderRadius: 21,
        backgroundColor: 'rgba(255, 255, 255, 0.3)',
    },

    hintText: {
        marginTop: 12,
        color: '#fff',
        fontSize: 16,
        fontWeight: '500',
        letterSpacing: 0.5,
        opacity: 0.65,
    },
});

export { SwipeHint };