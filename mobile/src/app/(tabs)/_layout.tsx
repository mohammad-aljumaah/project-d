import React from 'react';
import { Tabs } from 'expo-router';

import { TabBar } from '../../components/navigation/TabBar';

const TabsLayout = () => {
    return (
        <Tabs
            screenOptions={{ headerShown: false }}
            tabBar={(props) => <TabBar {...props} />}
        >
            <Tabs.Screen name="(home)" options={{ title: 'Home' }} />
            <Tabs.Screen name="(orders)" options={{ title: 'Orders' }} />
            <Tabs.Screen name="(account)" options={{ title: 'Profile' }} />
        </Tabs>
    );
};

export default TabsLayout;