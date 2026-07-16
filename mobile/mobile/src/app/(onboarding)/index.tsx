import React, { useRef, useEffect, useState } from 'react';
import {StyleSheet, View, Text, TouchableOpacity, Animated, Easing} from 'react-native';
import PagerView from 'react-native-pager-view';
import { router } from 'expo-router';
import WelcomeScreen from "../../components/onboarding/welcome";
import {colors, radius, space} from "../../theme/tokens";
import {WaselWordmark} from "../../components/brand/WaselWordmark";
import { StatusBar } from 'expo-status-bar';

// SCREEN-RECORDING STYLE TOUCH GESTURE TRACKER
const SwipeHint = ({ pageIndex }: { pageIndex: number }) => {
    const [visible, setVisible] = useState(false);
    const fadeAnim = useRef(new Animated.Value(0)).current;      // Soft overall container fade
    const gestureAnim = useRef(new Animated.Value(0)).current;   // Handles horizontal displacement

    useEffect(() => {
        let loopTimeout: NodeJS.Timeout;
        let sequenceAnimation: Animated.CompositeAnimation;

        const startHintCycle = () => {
            // 1. Wait for 5 seconds completely idle
            loopTimeout = setTimeout(() => {
                setVisible(true);
                gestureAnim.setValue(0);
                fadeAnim.setValue(0);

                // 2. Build the smooth fluid gesture motion sequence
                sequenceAnimation = Animated.sequence([
                    // Incredibly soft fade-in
                    Animated.timing(fadeAnim, {
                        toValue: 1,
                        duration: 600,
                        useNativeDriver: true,
                    }),
                    // Lazy, smooth horizontal drag across the screen (2.5 seconds long)
                    Animated.timing(gestureAnim, {
                        toValue: -200, // Distance to slide leftward
                        duration: 2500,
                        easing: Easing.bezier(0.25, 1, 0.5, 1), // Soft organic easing curve
                        useNativeDriver: true,
                    }),
                    // Soft fade-out at the destination tail end
                    Animated.timing(fadeAnim, {
                        toValue: 0,
                        duration: 600,
                        useNativeDriver: true,
                    }),
                ]);

                // 3. Fire animation tracking, then queue up the next 5s background wait loop
                sequenceAnimation.start((result) => {
                    if (result.finished) {
                        setVisible(false);
                        startHintCycle();
                    }
                });
            }, 5000);
        };

        startHintCycle();

        return () => {
            clearTimeout(loopTimeout);
            if (sequenceAnimation) sequenceAnimation.stop();
        };
    }, [pageIndex]);

    if (!visible) return null;

    // Trail Effect Interpolation: Staggers the position updates to form a smooth drag tail
    const leadPos = gestureAnim;
    const trail1 = Animated.multiply(gestureAnim, 0.85);
    const trail2 = Animated.multiply(gestureAnim, 0.70);
    const trail3 = Animated.multiply(gestureAnim, 0.55);

    return (
        <Animated.View style={[styles.hintWrapper, { opacity: fadeAnim }]}>
            {/* GESTURE TRACK RUNWAY */}
            <View style={styles.trackContainer}>

                {/* Trail Element 3 (Farthest back / Smallest) */}
                <Animated.View
                    style={[
                        styles.trailDot,
                        {
                            transform: [
                                { translateX: trail3 },
                                { scaleX: 0.6 },
                                { scaleY: 0.6 },
                            ],
                            opacity: 0.15,
                        },
                    ]}
                />

                {/* Trail Element 2 (Midway) */}
                <Animated.View
                    style={[
                        styles.trailDot,
                        {
                            transform: [
                                { translateX: trail2 },
                                { scaleX: 0.8 },
                                { scaleY: 0.8 },
                            ],
                            opacity: 0.25,
                        },
                    ]}
                />

                {/* Trail Element 1 (Directly behind core tracker) */}
                <Animated.View style={[styles.trailDot, { transform: [{ translateX: trail1 }], opacity: 0.4 }]} />

                {/* Lead Main Finger Tracker Circle */}
                <Animated.View style={[styles.touchIndicator, { transform: [{ translateX: leadPos }] }]} />

            </View>

            {/* Literal subtle text anchored smoothly under track runner */}
            <Text style={styles.hintText}>Swipe left to continue</Text>
        </Animated.View>
    );
};

const OnboardingScreen = () => {
    const pagerRef = useRef<PagerView>(null);
    const [currentPage, setCurrentPage] = useState(0);

    const finishOnboarding = () => {
        router.replace('/(main)');
    };

    return (
        <View style={styles.container} >
            <StatusBar style="light" />

            <PagerView
                style={styles.pagerView}
                initialPage={0}
                ref={pagerRef}
                onPageSelected={(e) => setCurrentPage(e.nativeEvent.position)}
            >
                {/* PAGE 1 */}
                <View key="1"  style={[styles.page, { backgroundColor: colors.primary }]}>
                    {/*<Text style={styles.text}>Welcome to Page 1</Text>*/}
                    {/*<Text style={styles.subtext}>Swipe left to continue</Text>*/}

                    <View style={{ backgroundColor: colors.primary, padding: space[5], borderRadius: radius.lg, transform: [{ translateY: -55 }]}}>
                        <WaselWordmark textColor={colors.onPrimary} routeColor={colors.onPrimary} width={400}  />
                    </View>

                    {currentPage === 0 && <SwipeHint pageIndex={currentPage} />}
                </View>

                {/* PAGE 2 */}
                <View key="2" style={[styles.page, { backgroundColor: '#ff8e53' }]}>
                    <Text style={styles.text}>This is Page 2</Text>
                    <Text style={styles.subtext}>Swipe left to continue</Text>
                    {currentPage === 1 && <SwipeHint pageIndex={currentPage} />}
                </View>

                {/* PAGE 3 */}
                <View key="4" style={[styles.page, { backgroundColor: '#ff9f43' }]}>
                    <Text style={styles.text}>This is Page 3</Text>
                    <Text style={styles.subtext}>Swipe left for the final step</Text>
                    {currentPage === 2 && <SwipeHint pageIndex={currentPage} />}
                </View>

                {/* PAGE 4 */}
                <View key="3" style={[styles.page, { backgroundColor: '#4a00e0' }]}>
                    <Text style={styles.text}>Final Page 4</Text>
                    <TouchableOpacity style={styles.button} onPress={finishOnboarding}>
                        <Text style={styles.buttonText}>Get Started</Text>
                    </TouchableOpacity>
                </View>
            </PagerView>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    pagerView: {
        flex: 1,
    },
    page: {
        justifyContent: 'center',
        alignItems: 'center',
        padding: 10,
    },
    text: {
        fontSize: 30,
        fontWeight: 'bold',
        color: '#fff',
        marginBottom: 10,
    },
    subtext: {
        fontSize: 16,
        color: 'rgba(255,255,255,0.8)',
        marginBottom: 40, // Shifts text up to frame the gesture neatly below it
    },
    button: {
        marginTop: 30,
        backgroundColor: '#fff',
        paddingVertical: 12,
        paddingHorizontal: 30,
        borderRadius: 25,
    },
    buttonText: {
        color: '#4a00e0',
        fontWeight: 'bold',
        fontSize: 16,
    },
    /* NO BOXES - OPEN TRANSPARENT HINT SYSTEM */
    // hintWrapper: {
    //     marginTop: 20,
    //     alignItems: 'center',
    //     justifyContent: 'center',
    //     width: '100%',
    // },
    hintWrapper: {
        position: 'absolute',
        bottom: 130,
        left: 0,
        right: 0,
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
        width: 48,
        height: 48,
        borderRadius: 24,
        backgroundColor: 'rgba(255, 255, 255, 0.45)',
        borderWidth: 2,
        borderColor: 'rgba(255, 255, 255, 0.7)',
        position: 'absolute',
    },

    trailDot: {
        width: 42,
        height: 42,
        borderRadius: 21,
        backgroundColor: 'rgba(255, 255, 255, 0.3)',
        position: 'absolute',
    },

    hintText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '500',
        letterSpacing: 0.5,
        opacity: 0.65,
        marginTop: 12,
    },
});

export default OnboardingScreen;
