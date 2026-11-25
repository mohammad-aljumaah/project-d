import React from 'react';
import { Tabs } from 'expo-router';
import { useTranslation } from 'react-i18next';

import { TabBar } from '../../components/navigation/TabBar';

const TabsLayout = () => {
    const { t } = useTranslation();

    return (
        <Tabs
            screenOptions={{ headerShown: false }}
            tabBar={(props) => <TabBar {...props} />}
        >
            <Tabs.Screen name="(home)" options={{ title: t('tabs.home') }} />
            <Tabs.Screen name="(orders)" options={{ title: t('tabs.orders') }} />
            <Tabs.Screen name="(account)" options={{ title: t('tabs.profile') }} />
        </Tabs>
    );
};

export default TabsLayout;