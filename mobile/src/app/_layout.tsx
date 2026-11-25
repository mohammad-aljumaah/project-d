import React, { useEffect } from "react";
import { ActivityIndicator, Platform, StyleSheet, View } from "react-native";
import { Stack } from "expo-router";
import * as NavigationBar from "expo-navigation-bar";
import { UserProvider } from "../lib/userStore";
import { AuthProvider } from "../context/authContext";
import { DeliveryProvider } from '../lib/deliveryStore';
import { CartProvider } from '../lib/cartStore';
import { LanguageProvider, useLanguage } from "../context/languageContext";
import { colors } from "../theme/tokens";

const RootStack = () => {
    const { ready } = useLanguage();

    if (!ready) {
        return (
            <View style={styles.boot}>
                <ActivityIndicator color={colors.primary} />
            </View>
        );
    }

    return (
        <AuthProvider>
            <UserProvider>
                <DeliveryProvider>
                    <CartProvider>
                        <Stack>
                            <Stack.Screen name="index" options={{ headerShown: false }} />
                            <Stack.Screen name="+not-found" options={{ headerShown: false }} />
                            <Stack.Screen name="(auth)" options={{ headerShown: false }} />
                            <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
                            <Stack.Screen name="(onboarding)" options={{ headerShown: false }} />
                        </Stack>
                    </CartProvider>
                </DeliveryProvider>
            </UserProvider>
        </AuthProvider>
    );
};

const RootLayout = () => {
    useEffect(() => {
        if (Platform.OS === "android") {
            NavigationBar.setVisibilityAsync("hidden").catch(() => {
                // Ignore failures on Android versions/devices that do not support this.
            });
        }
    }, []);

    return (
        <LanguageProvider>
            <RootStack />
        </LanguageProvider>
    );
};

const styles = StyleSheet.create({
    boot: {
        flex: 1,
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: colors.bg,
    },
});

export default RootLayout;