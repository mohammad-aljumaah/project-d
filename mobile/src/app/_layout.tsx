import { StyleSheet, Text, View } from "react-native";
import React from "react";
import { Stack } from "expo-router";
import {UserProvider} from "../lib/userStore";


const RootLayout = () => {
    return (
        <UserProvider>
        <Stack>
            <Stack.Screen name="index" options={{ headerShown: false }} />
            <Stack.Screen name="+not-found" options={{ headerShown: false }} />
            <Stack.Screen name="(auth)" options={{ headerShown: false }} />
            <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
            <Stack.Screen name="(onboarding)" options={{ headerShown: false }} />
        </Stack>
        </UserProvider>
    );
};


const styles = StyleSheet.create({});

export default RootLayout;