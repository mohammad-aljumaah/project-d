import { I18nManager } from 'react-native';
import { Stack } from 'expo-router';

import { colors } from '../../theme/tokens';

const AuthLayout = () => {
    return (
        <Stack
            screenOptions={{
                headerShown: false,
                animation: I18nManager.isRTL ? 'slide_from_left' : 'slide_from_right',
                contentStyle: { backgroundColor: colors.bg },
            }}
        >
            <Stack.Screen name="index" />
            <Stack.Screen name="login" />
            <Stack.Screen name="register" />
        </Stack>
    );
};

export default AuthLayout;