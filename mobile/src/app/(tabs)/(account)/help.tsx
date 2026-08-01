import React, { useState } from 'react';
import { View, StyleSheet, Text, Pressable, ScrollView, LayoutAnimation, Platform, UIManager } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { router } from 'expo-router';
import Svg, { Path } from 'react-native-svg';

import { colors, fonts, fontSize, radius, space } from '../../../theme/tokens';
import { RouteBackdrop } from '../../../components/brand/RouteBackdrop';

if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
    UIManager.setLayoutAnimationEnabledExperimental(true);
}

const FAQS = [
    { q: 'How do I track my order?', a: 'Once your order is placed, open the Orders tab and tap your active order to see live tracking from the kitchen to your door.' },
    { q: 'How do I add a delivery address?', a: 'Go to Account → My Addresses → Add address. You can drop a pin on the map or enter your area, block, and street manually.' },
    { q: 'How do I use a voucher?', a: 'Add a voucher code at checkout, in the voucher field above the order total. The discount applies instantly if the code is valid.' },
    { q: 'What payment methods can I use?', a: 'Wasel accepts cash on delivery, KNET, and credit or debit cards, depending on the restaurant.' },
    { q: 'Can I cancel my order?', a: 'You can cancel while the order is still pending. Once the restaurant starts preparing it, cancellation may not be possible.' },
    { q: 'My order is late — what do I do?', a: 'Check the live tracking first. If your order is significantly delayed, contact us through the Contact us page and we\u2019ll help right away.' },
];

const BackArrow = () => (
    <Svg width={22} height={22} viewBox="0 0 24 24">
        <Path d="M15 5 L8 12 L15 19" fill="none" stroke={colors.ink} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
);

const FaqItem = ({ q, a }: { q: string; a: string }) => {
    const [open, setOpen] = useState(false);
    const toggle = () => {
        LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
        setOpen((o) => !o);
    };
    return (
        <Pressable style={styles.faq} onPress={toggle}>
            <View style={styles.faqHead}>
                <Text style={styles.faqQ}>{q}</Text>
                <Svg width={20} height={20} viewBox="0 0 24 24" style={{ transform: [{ rotate: open ? '180deg' : '0deg' }] }}>
                    <Path d="M7 10 L12 15 L17 10" fill="none" stroke={colors.muted} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
                </Svg>
            </View>
            {open && <Text style={styles.faqA}>{a}</Text>}
        </Pressable>
    );
};

const HelpScreen = () => {
    return (
        <View style={styles.safe}>
            <StatusBar style="dark" />
            <RouteBackdrop />
            <SafeAreaView edges={['top']} style={styles.flex}>
                <View style={styles.topBar}>
                    <Pressable onPress={() => router.back()} hitSlop={12} style={styles.back}>
                        <BackArrow />
                    </Pressable>
                    <Text style={styles.topTitle}>Help Center</Text>
                    <View style={styles.back} />
                </View>

                <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
                    <Text style={styles.intro}>Frequently asked questions</Text>
                    <View style={styles.card}>
                        {FAQS.map((f, i) => (
                            <React.Fragment key={i}>
                                {i > 0 && <View style={styles.divider} />}
                                <FaqItem q={f.q} a={f.a} />
                            </React.Fragment>
                        ))}
                    </View>

                    <Pressable style={styles.contactCta} onPress={() => router.push('/(tabs)/(account)/contact')}>
                        <Text style={styles.contactCtaText}>Still need help? Contact us</Text>
                    </Pressable>
                </ScrollView>
            </SafeAreaView>
        </View>
    );
};

const styles = StyleSheet.create({
    safe: { flex: 1, backgroundColor: colors.bg },
    flex: { flex: 1 },
    topBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: space[4], paddingVertical: space[3] },
    back: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
    topTitle: { color: colors.ink, fontFamily: fonts.bold, fontSize: fontSize.md },
    scroll: { padding: space[5], gap: space[3] },
    intro: { color: colors.muted, fontFamily: fonts.bold, fontSize: fontSize.xs, letterSpacing: 1, textTransform: 'uppercase', marginStart: space[1] },
    card: { backgroundColor: colors.surface, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.border, overflow: 'hidden' },
    faq: { paddingHorizontal: space[4], paddingVertical: space[4], gap: space[2] },
    faqHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: space[3] },
    faqQ: { flex: 1, color: colors.ink, fontFamily: fonts.medium, fontSize: fontSize.base },
    faqA: { color: colors.text, fontFamily: fonts.regular, fontSize: fontSize.sm, lineHeight: 22 },
    divider: { height: 1, backgroundColor: colors.border },
    contactCta: { minHeight: 54, marginTop: space[2], alignItems: 'center', justifyContent: 'center', borderRadius: radius.md, borderWidth: 1, borderColor: colors.primary },
    contactCtaText: { color: colors.primary, fontFamily: fonts.bold, fontSize: fontSize.base },
});

export default HelpScreen;