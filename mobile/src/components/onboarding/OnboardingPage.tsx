import React, {ReactNode} from 'react';
import {StyleSheet, Text, View,} from 'react-native';

import  { SwipeHint }  from './SwipeHint';

type OnboardingPageProps = {
    backgroundColor: string;
    title?: string;
    subtitle?: string;
    pageIndex: number;
    currentPage: number;
    swipeText?: string;
    children?: ReactNode;
};

const OnboardingPage = ({
                            backgroundColor,
                            title,
                            subtitle,
                            pageIndex,
                            currentPage,
                            swipeText,
                            children,
                        }: OnboardingPageProps) => {
    const isActive = currentPage === pageIndex;

    return (
        <View style={[styles.page, {backgroundColor}]}>
            {children}

            {title && <Text style={styles.title}>{title}</Text>}

            {subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}

            {isActive && (
                <SwipeHint
                    pageIndex={pageIndex}
                    text={swipeText}
                />
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    page: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 10,
    },

    title: {
        marginBottom: 10,
        color: '#fff',
        fontSize: 30,
        fontWeight: 'bold',
        textAlign: 'center',
    },

    subtitle: {
        marginBottom: 40,
        color: 'rgba(255, 255, 255, 0.8)',
        fontSize: 16,
        textAlign: 'center',
    },
});

export default OnboardingPage;