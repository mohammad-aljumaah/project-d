import {Stack} from "expo-router";

const HomeLayout  = () => {
    return (
        <Stack
            screenOptions={{
                headerShown: false,
            }}>
            <Stack.Screen name="index" options={{ headerShown: false }} />
            <Stack.Screen name="[branchId]" options={{ headerShown: false }} />
            <Stack.Screen name="item" options={{ headerShown: false }} />
            <Stack.Screen name="cart" options={{ headerShown: false }} />
            <Stack.Screen name="checkout" options={{ headerShown: false }} />
        </Stack>
    )
}



export default HomeLayout;