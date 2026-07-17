import { StyleSheet, Text, View } from "react-native";
import React from "react";
import { Stack } from "expo-router";


const RootLayout = () => {
    return (
        <Stack>
            <Stack.Screen name="index" options={{ headerShown: false }} />
            <Stack.Screen name="+not-found" options={{ headerShown: false }} />
            <Stack.Screen name="(auth)" options={{ headerShown: false }} />
            <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
            <Stack.Screen name="(onboarding)" options={{ headerShown: false }} />
        </Stack>
    );
};


const styles = StyleSheet.create({});

export default RootLayout;