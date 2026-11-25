import { useEffect, useState } from 'react';
import { View, StyleSheet, ActivityIndicator } from 'react-native';
import { Redirect } from 'expo-router';
import Svg, { Path, Circle } from 'react-native-svg';

import { colors } from '../theme/tokens';
import { getHasOnboarded } from '../lib/storage';
import { useAuth } from '../context/authContext';

export default function Index() {
    const { status } = useAuth();
    const [onboarded, setOnboarded] = useState<boolean | null>(null);

    useEffect(() => {
        getHasOnboarded().then(setOnboarded);
    }, []);

    // wait until BOTH the session restore and the onboarding flag resolve
    if (status === 'loading' || onboarded === null) {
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
                <ActivityIndicator color={colors.primary} style={{ marginTop: 24 }} />
            </View>
        );
    }

    // logged in → straight into the app
    if (status === 'authed') return <Redirect href="/(tabs)/(home)" />;

    // not logged in
    if (!onboarded) return <Redirect href="/(onboarding)" />;
    return <Redirect href="/(auth)" />;
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.bg,
        alignItems: 'center',
        justifyContent: 'center',
    },
});