import React, { useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import PagerView from 'react-native-pager-view';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

import { WelcomePage } from '../../components/onboarding/WelcomePage';
import { DiscoverPage } from '../../components/onboarding/DiscoverPage';
import { TrackingPage } from '../../components/onboarding/TrackingPage';
import { AuthPage } from '../../components/onboarding/AuthPage';
import { setHasOnboarded, setLanguage } from '../../lib/storage';
import {SafeAreaView} from "react-native-safe-area-context";

type Language = 'en' | 'ar';

export default function OnboardingScreen() {
    const pagerRef = useRef<PagerView>(null);

    const [currentPage, setCurrentPage] = useState(0);
    const [selectedLanguage, setSelectedLanguage] = useState<Language>('en');

    // every exit marks onboarding done, so it never shows again
    const leaveTo = async (path: string) => {
        await setHasOnboarded();
        router.replace(path);
    };

    const changeLanguage = (language: Language) => {
        setSelectedLanguage(language);   // updates the UI now
        setLanguage(language);           // persists it for next launch
    };

    const continueWithGoogle = () => {
        console.log('Google OAuth');
    };

    const continueWithApple = () => {
        console.log('Apple OAuth');
    };

    const continueWithEmail = () => {
        leaveTo('/(auth)/login');
    };

    const continueAsGuest = () => {
        leaveTo('/(home)');
    };

    return (
        <View style={styles.container} >
            {/* page 0 is the only dark (green) background now */}
            <StatusBar style={currentPage === 0 ? 'light' : 'dark'} />

            <PagerView
                ref={pagerRef}
                style={styles.pager}
                initialPage={0}
                onPageSelected={(event) => {
                    setCurrentPage(event.nativeEvent.position);
                }}
            >
                <WelcomePage
                    key="language"
                    currentPage={currentPage}
                    selectedLanguage={selectedLanguage}
                    onLanguageChange={changeLanguage}
                />

                <DiscoverPage key="discover" currentPage={currentPage} />

                <TrackingPage key="tracking" currentPage={currentPage} />

                <AuthPage
                    key="auth"
                    onGooglePress={continueWithGoogle}
                    onApplePress={continueWithApple}
                    onEmailPress={continueWithEmail}
                    onGuestPress={continueAsGuest}
                />
            </PagerView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },

    pager: {
        flex: 1,
    },
});