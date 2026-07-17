import { View, StyleSheet } from 'react-native';
import {Tabs} from "expo-router";

const TabsLayout  = () => {
    return (
        <Tabs>
            <Tabs.Screen name="(home)" options={{ headerShown: false }} />
            <Tabs.Screen name="(orders)" options={{ headerShown: false }} />
            <Tabs.Screen name="(account)" options={{ headerShown: false }} />
        </Tabs>
    )
}

const styles = StyleSheet.create({});

export default TabsLayout;