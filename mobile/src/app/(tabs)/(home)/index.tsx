import React, { useCallback, useState } from 'react';
import { View, StyleSheet, Text, Pressable, ScrollView, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { useFocusEffect, router } from 'expo-router';
import Svg, { Path } from 'react-native-svg';
import { useTranslation } from 'react-i18next';
import { useDelivery, addressName } from '../../../lib/deliveryStore';
import { DeliveryPicker } from '../../../components/home/DeliveryPicker';

import { colors, fonts, fontSize, radius, space } from '../../../theme/tokens';
import { CategoryGrid } from '../../../components/restaurant/CategoryGrid';
import { CuisineStrip } from '../../../components/restaurant/CuisineStrip';
import { DiscoverButton } from '../../../components/restaurant/DiscoverButton';
import { RestaurantCard, type Restaurant } from '../../../components/restaurant/RestaurantCard';
import { OfferCard } from '../../../components/restaurant/OfferCard';
import { RouteBackdrop } from '../../../components/brand/RouteBackdrop';
import { CUISINES, OFFERS } from '../../../lib/mockData';
import { restaurantsApi, toRestaurant } from '../../../api/restaurants';
import { ApiError } from '../../../api/client';

const OFFER_SNAP = 332;

const HomeScreen = () => {
    const { t } = useTranslation();
    const [offerIndex, setOfferIndex] = useState(0);

    // real restaurants from the API
    const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
    const [loadingR, setLoadingR] = useState(true);
    const [errorR, setErrorR] = useState<string | null>(null);

    const { selected, refresh: refreshDelivery } = useDelivery();

    const [pickerOpen, setPickerOpen] = useState(false);

    const deliverLabel = selected ? addressName(selected) : 'Add an address';

    const loadRestaurants = useCallback(async () => {
        setErrorR(null);
        try {
            const list = await restaurantsApi.list();
            setRestaurants(list.map(toRestaurant));
        } catch (e) {
            setErrorR(e instanceof ApiError ? e.message : t('home.loadRestaurantsError'));
        } finally {
            setLoadingR(false);
        }
    }, [t]);

    useFocusEffect(useCallback(() => { loadRestaurants(); }, [loadRestaurants]));

    useFocusEffect(
        useCallback(() => {
            refreshDelivery();
        }, [refreshDelivery])
    );

    return (
        <View style={styles.safe}>
            <StatusBar style="light" />
            <RouteBackdrop />

            {/* green header */}
            <SafeAreaView edges={['top']} style={styles.headerSafe}>
                <View style={styles.header}>
                    <View style={styles.greetingRow}>
                        <View>
                            <Text style={styles.greeting}>{t('home.greeting')}</Text>
                            <Text style={styles.greetingName}>{t('home.craving')}</Text>
                        </View>
                    </View>

                    <Pressable style={styles.deliverTo} hitSlop={8} onPress={() => setPickerOpen(true)}>
                        <Text style={styles.deliverLabel}>Deliver to</Text>
                        <Text style={styles.deliverValue} numberOfLines={1}>{deliverLabel}</Text>
                        <Svg width={16} height={16} viewBox="0 0 24 24">
                            <Path d="M7 10 L12 15 L17 10" fill="none" stroke={colors.onPrimary} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
                        </Svg>
                    </Pressable>

                    <Pressable style={styles.search} hitSlop={4}>
                        <Svg width={18} height={18} viewBox="0 0 24 24">
                            <Path d="M11 4 a7 7 0 1 0 0 14 a7 7 0 0 0 0 -14 M20 20 l-4 -4" fill="none" stroke={colors.muted} strokeWidth={2} strokeLinecap="round" />
                        </Svg>
                        <Text style={styles.searchText}>{t('home.search')}</Text>
                    </Pressable>
                </View>
            </SafeAreaView>

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
                {/* cuisines */}
                <View style={styles.section}>
                    <CuisineStrip cuisines={CUISINES} onSelect={(id) => console.log('cuisine', id)} />
                </View>

                <View style={styles.divider} />

                {/* categories */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>{t('home.categories')}</Text>
                    <CategoryGrid onSelect={(id) => console.log('category', id)} />
                    <DiscoverButton onPress={() => console.log('discover')} />
                </View>

                {/* offers (still mock) */}
                {OFFERS.length > 0 && (
                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>{t('home.specialOffers')}</Text>
                        <ScrollView
                            horizontal
                            showsHorizontalScrollIndicator={false}
                            contentContainerStyle={styles.offerRow}
                            snapToInterval={OFFER_SNAP}
                            decelerationRate="fast"
                            onMomentumScrollEnd={(e) =>
                                setOfferIndex(Math.round(e.nativeEvent.contentOffset.x / OFFER_SNAP))
                            }
                        >
                            {OFFERS.map((o) => (
                                <OfferCard key={o.id} offer={o} />
                            ))}
                        </ScrollView>
                        <View style={styles.dots}>
                            {OFFERS.map((o, i) => (
                                <View key={o.id} style={[styles.dot, i === offerIndex && styles.dotActive]} />
                            ))}
                        </View>
                    </View>
                )}

                {/* real restaurants */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>{t('home.nearby')}</Text>

                    {loadingR ? (
                        <ActivityIndicator color={colors.primary} style={{ marginTop: space[4] }} />
                    ) : errorR ? (
                        <View style={styles.errorBox}>
                            <Text style={styles.errorText}>{errorR}</Text>
                            <Pressable onPress={loadRestaurants}>
                                <Text style={styles.retryText}>{t('common.retry')}</Text>
                            </Pressable>
                        </View>
                    ) : restaurants.length === 0 ? (
                        <Text style={styles.emptyText}>{t('home.emptyRestaurants')}</Text>
                    ) : (
                        <View style={styles.list}>
                            {restaurants.map((r) => (
                                <RestaurantCard
                                    key={r.id}
                                    r={r}
                                    onPress={() =>
                                        router.push(`/(tabs)/(home)/${r.id}?companyId=${r.companyId}`)
                                    }
                                />
                            ))}
                        </View>
                    )}
                </View>
            </ScrollView>

            <DeliveryPicker visible={pickerOpen} onClose={() => setPickerOpen(false)} />
        </View>
    );
};

const styles = StyleSheet.create({
    safe: { flex: 1, backgroundColor: colors.bg },

    headerSafe: {
        backgroundColor: colors.primary,
        borderBottomLeftRadius: 28,
        borderBottomRightRadius: 28,
        overflow: 'hidden',
    },
    header: { paddingHorizontal: space[5], paddingTop: space[3], paddingBottom: space[5], gap: space[4] },
    greetingRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
    greeting: { color: 'rgba(255,255,255,0.8)', fontFamily: fonts.medium, fontSize: fontSize.sm },
    greetingName: { color: colors.onPrimary, fontFamily: fonts.bold, fontSize: fontSize.xl, marginTop: 2 },

    deliverTo: { flexDirection: 'row', alignItems: 'center', gap: space[1] },
    deliverLabel: { color: 'rgba(255,255,255,0.75)', fontFamily: fonts.regular, fontSize: fontSize.sm },
    deliverValue: { color: colors.onPrimary, fontFamily: fonts.bold, fontSize: fontSize.md, marginStart: space[1] },

    search: {
        flexDirection: 'row', alignItems: 'center', gap: space[2], minHeight: 48,
        paddingHorizontal: space[4], borderRadius: radius.md, backgroundColor: colors.surface,
        borderWidth: 1, borderColor: colors.border,
    },
    searchText: { color: colors.muted, fontFamily: fonts.regular, fontSize: fontSize.base },

    scroll: { paddingBottom: space[6] },
    section: { marginTop: space[5], paddingHorizontal: space[5], gap: space[3] },
    sectionTitle: { color: colors.ink, fontFamily: fonts.bold, fontSize: fontSize.lg },
    divider: { height: 1, backgroundColor: colors.border, marginHorizontal: space[5], marginTop: space[5] },

    offerRow: { paddingEnd: space[5], gap: space[3] },
    dots: { flexDirection: 'row', justifyContent: 'center', gap: space[2], marginTop: space[2] },
    dot: { width: 7, height: 7, borderRadius: radius.pill, backgroundColor: colors.border },
    dotActive: { backgroundColor: colors.ink, width: 20 },

    list: { gap: space[3] },
    errorBox: { alignItems: 'center', gap: space[2], paddingVertical: space[5] },
    errorText: { color: colors.danger, fontFamily: fonts.regular, fontSize: fontSize.base },
    retryText: { color: colors.primary, fontFamily: fonts.bold, fontSize: fontSize.base },
    emptyText: { color: colors.muted, fontFamily: fonts.regular, fontSize: fontSize.base, paddingVertical: space[4] },
});

export default HomeScreen;