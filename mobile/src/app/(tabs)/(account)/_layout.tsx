import { View, StyleSheet } from 'react-native';
import {Stack} from "expo-router";

const AccountLayout  = () => {
    return (
        <Stack
            screenOptions={{
                headerShown: false,
            }}>
            <Stack.Screen name="index" options={{ headerShown: false }} />
            <Stack.Screen name="profile" options={{ headerShown: false }} />
            <Stack.Screen name="edit-field" options={{ headerShown: false }} />
            <Stack.Screen name="edit-country" options={{ headerShown: false }} />
            <Stack.Screen name="password" options={{ headerShown: false }} />
            <Stack.Screen name="help" options={{ headerShown: false }} />
            <Stack.Screen name="contact" options={{ headerShown: false }} />
            <Stack.Screen name="about" options={{ headerShown: false }} />
        </Stack>
    )
}

const styles = StyleSheet.create({});

export default AccountLayout;