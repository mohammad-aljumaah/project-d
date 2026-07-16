import React from 'react';
import { StyleSheet, Text, View, TouchableOpacity, Dimensions } from 'react-native';
import { useRouter } from 'expo-router';
import { Compass, MoveLeft } from 'lucide-react-native';
import * as Haptics from 'expo-haptics';

const { width } = Dimensions.get('window');

export default function NotFoundScreen() {
    const router = useRouter();

    const handleGoHome = () => {
        // Soft vibration feel on native devices
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        router.replace('/');
    };

    return (
        <View style={styles.container}>
            {/* Visual Anchor / Abstract Graphic */}
            <View style={styles.iconContainer}>
                <View style={styles.pulseRing} />
                <Compass size={80} color="#6366F1" strokeWidth={1.5} />
            </View>

            {/* Hero Typography */}
            <Text style={styles.errorCode}>404</Text>
            <Text style={styles.title}>You've Wandered Off</Text>
            <Text style={styles.subtitle}>
                The page or resource you are looking for doesn't exist, has been moved, or is hiding.
            </Text>

            {/* Action CTA Button */}
            <TouchableOpacity
                style={styles.button}
                onPress={handleGoHome}
                activeOpacity={0.8}
            >
                <MoveLeft size={20} color="#FFFFFF" style={styles.buttonIcon} />
                <Text style={styles.buttonText}>Back to Safety</Text>
            </TouchableOpacity>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#0F172A', // Slate 900
        alignItems: 'center',
        justifyContent: 'center',
        padding: 24,
    },
    iconContainer: {
        position: 'relative',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 32,
    },
    pulseRing: {
        position: 'absolute',
        width: 140,
        height: 140,
        borderRadius: 70,
        borderWidth: 2,
        borderColor: '#312E81',
        opacity: 0.6,
    },
    errorCode: {
        fontSize: 96,
        fontWeight: '900',
        color: '#1E293B', // Subtle structural numbers
        letterSpacing: -2,
        lineHeight: 96,
        marginBottom: 8,
    },
    title: {
        fontSize: 24,
        fontWeight: '700',
        color: '#F8FAFC',
        textAlign: 'center',
        marginBottom: 12,
    },
    subtitle: {
        fontSize: 16,
        color: '#94A3B8',
        textAlign: 'center',
        lineHeight: 24,
        paddingHorizontal: 16,
        marginBottom: 40,
    },
    button: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#4F46E5', // Indigo 600
        paddingVertical: 16,
        paddingHorizontal: 32,
        borderRadius: 99,
        shadowColor: '#4F46E5',
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.3,
        shadowRadius: 20,
        elevation: 5,
    },
    buttonIcon: {
        marginRight: 8,
    },
    buttonText: {
        color: '#FFFFFF',
        fontSize: 16,
        fontWeight: '600',
    },
});
