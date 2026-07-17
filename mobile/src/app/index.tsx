import { useEffect, useState } from 'react';
import {View, StyleSheet, TouchableOpacity, Text} from 'react-native';
import {Redirect, router} from 'expo-router';
import Svg, { Path, Circle } from 'react-native-svg';
import { colors } from '../theme/tokens';
import { getHasOnboarded } from '../lib/storage';

export default function Index() {
    const [destination, setDestination] = useState<string | null>(null);

    useEffect(() => {
        async function decide() {
            const hasOnboarded = await getHasOnboarded();
            setDestination(!hasOnboarded ? '/(main)/home' : '/(onboarding)'); // temp '!'
        }
        decide();
    }, []);

    if (destination) return <Redirect href={destination} />;


    return (
        <View style={styles.container}>
            <Svg width={140} height={140} viewBox="0 0 1024 1024">
                <Path
                    d="M213 341 L352 683 L512 405 L672 683 L790 427"
                    fill="none"
                    stroke={colors.primary}
                    strokeWidth={86}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                />
                <Circle cx={822} cy={331} r={69} fill={colors.primary} />
            </Svg>

            <TouchableOpacity
                onPress={() => router.push("/(onboarding)")}
                activeOpacity={0.8}>
                <Text style={{ color: colors.text, fontSize: 25 }}>Test</Text>
             </TouchableOpacity>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.bg,
        alignItems: 'center',
        justifyContent: 'center',
    },
});