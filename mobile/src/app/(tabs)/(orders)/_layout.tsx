import { View, StyleSheet } from 'react-native';
import {Stack} from "expo-router";

const OrdersLayout  = () => {
    return (
        <Stack
            screenOptions={{
                headerShown: false,
            }}>
            <Stack.Screen name="index" options={{ headerShown: false }} />
            <Stack.Screen name="[id]" options={{ headerShown: false }} />
        </Stack>
    )
}

const styles = StyleSheet.create({});

export default OrdersLayout;