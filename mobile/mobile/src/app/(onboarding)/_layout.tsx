import { Stack } from 'expo-router';

const  OnboardingLayout = () => {
    return (
        <Stack
            screenOptions={{
                headerShown: false,       // Hides the default top header bar
                animation: 'slide_from_right', // Ensures smooth horizontal sliding
            }}
        >
            <Stack.Screen name="index" options={{ headerShown: false }} />
        </Stack>
    );
}

export default OnboardingLayout;