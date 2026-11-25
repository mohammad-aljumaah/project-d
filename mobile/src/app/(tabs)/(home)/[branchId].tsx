import React, { useCallback, useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Image,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { router, useLocalSearchParams } from 'expo-router';
import Svg, { Path } from 'react-native-svg';

import {
    restaurantsApi,
    type ApiMenuCategory,
    type ApiMenuItem,
    type ApiRestaurantDetail,
} from '../../../api/restaurants';
import { ApiError } from '../../../api/client';
import { CartBar } from '../../../components/cart/CartBar';
import { useCart } from '../../../lib/cartStore';
import { colors, fonts, fontSize, radius, space } from '../../../theme/tokens';

const kd = (fils: number) => (fils === 0 ? 'Free' : `KD ${(fils / 1000).toFixed(3)}`);

const BackArrow = ({ color = colors.ink }: { color?: string }) => (
    <Svg width={22} height={22} viewBox="0 0 24 24">
        <Path
            d="M15 5 L8 12 L15 19"
            fill="none"
            stroke={color}
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
        />
    </Svg>
);

const ClockIcon = () => (
    <Svg width={16} height={16} viewBox="0 0 24 24">
        <Path
            d="M12 3 a9 9 0 1 0 0 18 a9 9 0 0 0 0 -18 M12 7 v5 l3.5 2"
            fill="none"
            stroke={colors.primary}
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
        />
    </Svg>
);

const BagIcon = () => (
    <Svg width={16} height={16} viewBox="0 0 24 24">
        <Path
            d="M5 8 h14 l-1 10 a1.5 1.5 0 0 1 -1.5 1.4 H7.5 A1.5 1.5 0 0 1 6 18 z M8 8 V6 a4 4 0 0 1 8 0 V8"
            fill="none"
            stroke={colors.primary}
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
        />
    </Svg>
);

const CardIcon = () => (
    <Svg width={16} height={16} viewBox="0 0 24 24">
        <Path
            d="M3 6 h18 a1.5 1.5 0 0 1 1.5 1.5 v9 A1.5 1.5 0 0 1 21 18 H3 a1.5 1.5 0 0 1 -1.5 -1.5 v-9 A1.5 1.5 0 0 1 3 6 M2 10 h20"
            fill="none"
            stroke={colors.primary}
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
        />
    </Svg>
);

const ItemRow = ({
    item,
    disabled,
    restaurantId,
    restaurantName,
}: {
    item: ApiMenuItem;
    disabled: boolean;
    restaurantId: string;
    restaurantName: string;
}) => (
    <Pressable
        style={({ pressed }) => [styles.itemRow, pressed && !disabled && styles.rowPressed, disabled && styles.disabledItem]}
        onPress={() => {
            router.push({
                pathname: '/(tabs)/(home)/item',
                params: {
                    itemId: item.id,
                    name: item.name,
                    description: item.description ?? '',
                    imageUrl: item.image_url ?? '',
                    priceFils: String(item.price_fils),
                    restaurantId,
                    restaurantName,
                },
            });
        }}
        disabled={disabled}
    >
        <View style={styles.itemText}>
            <Text style={styles.itemName} numberOfLines={1}>{item.name}</Text>
            {item.description && (
                <Text style={styles.itemDescription} numberOfLines={2}>{item.description}</Text>
            )}
            <Text style={styles.price}>{kd(item.price_fils)}</Text>
        </View>

        {item.image_url ? (
            <Image source={{ uri: item.image_url }} style={styles.itemImage} />
        ) : (
            <View style={styles.imagePlaceholder}>
                <BagIcon />
            </View>
        )}
    </Pressable>
);

export default function RestaurantDetailScreen() {
    const { branchId, companyId } = useLocalSearchParams<{ branchId: string; companyId?: string }>();
    const cart = useCart();

    const [restaurant, setRestaurant] = useState<ApiRestaurantDetail | null>(null);
    const [menu, setMenu] = useState<ApiMenuCategory[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const load = useCallback(async () => {
        if (!branchId || !companyId) {
            setError('Missing restaurant information');
            setLoading(false);
            return;
        }

        setLoading(true);
        setError(null);

        try {
            const [detail, categories] = await Promise.all([
                restaurantsApi.getDetail(companyId, branchId),
                restaurantsApi.getMenu(companyId, branchId),
            ]);

            setRestaurant(detail);
            setMenu(categories);
        } catch (e) {
            setError(e instanceof ApiError ? e.message : 'Could not load restaurant');
        } finally {
            setLoading(false);
        }
    }, [branchId, companyId]);

    useEffect(() => {
        load();
    }, [load]);

    const hasMenuItems = menu.some((category) => (category.items ?? []).length > 0);
    const closed = restaurant ? !restaurant.is_accepting_orders : false;
    const showCartBar = cart.itemCount > 0 && cart.restaurantId === branchId;

    if (loading) {
        return (
            <View style={[styles.safe, styles.center]}>
                <StatusBar style="dark" />
                <ActivityIndicator color={colors.primary} />
            </View>
        );
    }

    if (error || !restaurant) {
        return (
            <View style={styles.safe}>
                <StatusBar style="dark" />
                <SafeAreaView edges={['top']} style={styles.flex}>
                    <View style={styles.topBar}>
                        <Pressable onPress={() => router.back()} hitSlop={12} style={styles.back}>
                            <BackArrow />
                        </Pressable>
                        <Text style={styles.topTitle}>Restaurant</Text>
                        <View style={styles.back} />
                    </View>

                    <View style={styles.center}>
                        <Text style={styles.errorText}>{error ?? 'Restaurant not found'}</Text>
                        <Pressable style={styles.retry} onPress={load}>
                            <Text style={styles.retryText}>Retry</Text>
                        </Pressable>
                    </View>
                </SafeAreaView>
            </View>
        );
    }

    return (
        <View style={styles.safe}>
            <StatusBar style="light" />

            <ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={[
                    styles.scroll,
                    showCartBar && styles.scrollWithCartBar,
                ]}
            >
                <View style={styles.hero}>
                    {restaurant.logo_url ? (
                        <Image source={{ uri: restaurant.logo_url }} style={styles.heroImage} />
                    ) : (
                        <View style={styles.heroFallback} />
                    )}

                    <View style={styles.heroOverlay} />

                    <SafeAreaView edges={['top']} style={styles.heroTop}>
                        <Pressable onPress={() => router.back()} hitSlop={12} style={styles.heroBack}>
                            <BackArrow color={colors.onPrimary} />
                        </Pressable>
                    </SafeAreaView>

                    <View style={styles.heroContent}>
                        <Text style={styles.name}>{restaurant.company_name}</Text>
                        <Text style={styles.meta}>{restaurant.area} · {restaurant.branch_name}</Text>
                    </View>
                </View>

                <View style={styles.content}>
                    <View style={styles.infoStrip}>
                        <View style={styles.infoCell}>
                            <ClockIcon />
                            <Text style={styles.infoLabel}>
                                {restaurant.delivery_time_min ?? 0}–{restaurant.delivery_time_max ?? 0} min
                            </Text>
                        </View>

                        <View style={styles.infoDivider} />

                        <View style={styles.infoCell}>
                            <CardIcon />
                            <Text style={styles.infoLabel}>{kd(restaurant.delivery_fee_fils)}</Text>
                        </View>

                        <View style={styles.infoDivider} />

                        <View style={styles.infoCell}>
                            <BagIcon />
                            <Text style={styles.infoLabel}>Min {kd(restaurant.min_order_fils)}</Text>
                        </View>
                    </View>

                    <View style={[styles.openBadge, closed ? styles.closedBadge : styles.acceptingBadge]}>
                        <Text style={[styles.openText, closed ? styles.closedText : styles.acceptingText]}>
                            {closed ? 'Closed' : 'Open'}
                        </Text>
                    </View>

                    {restaurant.description && (
                        <Text style={styles.description}>{restaurant.description}</Text>
                    )}

                    {closed && (
                        <View style={styles.closedBanner}>
                            <Text style={styles.closedBannerTitle}>This restaurant is currently closed</Text>
                            <Text style={styles.closedBannerBody}>You can browse the menu, but ordering is disabled for now.</Text>
                        </View>
                    )}

                    <Text style={styles.menuTitle}>Menu</Text>

                    {!hasMenuItems ? (
                        <View style={styles.empty}>
                            <BagIcon />
                            <Text style={styles.emptyTitle}>No menu available</Text>
                            <Text style={styles.emptyBody}>This restaurant has not added items yet.</Text>
                        </View>
                    ) : (
                        <View style={styles.menu}>
                            {menu.map((category) => {
                                const items = category.items ?? [];
                                if (items.length === 0) return null;

                                return (
                                    <View key={category.id} style={styles.category}>
                                        <Text style={styles.categoryTitle}>{category.name}</Text>
                                        <View style={styles.card}>
                                            {items.map((item, index) => (
                                                <React.Fragment key={item.id}>
                                                    {index > 0 && <View style={styles.divider} />}
                                                    <ItemRow
                                                        item={item}
                                                        disabled={closed}
                                                        restaurantId={restaurant.branch_id}
                                                        restaurantName={restaurant.company_name}
                                                    />
                                                </React.Fragment>
                                            ))}
                                        </View>
                                    </View>
                                );
                            })}
                        </View>
                    )}
                </View>
            </ScrollView>

            <CartBar branchId={restaurant.branch_id} />
        </View>
    );
}

const styles = StyleSheet.create({
    safe: { flex: 1, backgroundColor: colors.bg },
    flex: { flex: 1 },
    center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: space[6], gap: space[3] },

    topBar: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: space[4],
        paddingVertical: space[3],
    },
    back: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
    topTitle: { color: colors.ink, fontFamily: fonts.bold, fontSize: fontSize.md },

    errorText: {
        color: colors.danger,
        fontFamily: fonts.regular,
        fontSize: fontSize.base,
        textAlign: 'center',
    },
    retry: {
        marginTop: space[2],
        paddingVertical: space[2],
        paddingHorizontal: space[5],
        borderRadius: radius.md,
        borderWidth: 1,
        borderColor: colors.primary,
    },
    retryText: { color: colors.primary, fontFamily: fonts.bold, fontSize: fontSize.base },

    scroll: { paddingBottom: space[6] },
    scrollWithCartBar: { paddingBottom: 150 },

    hero: {
        height: 260,
        backgroundColor: colors.primary,
    },
    heroImage: {
        width: '100%',
        height: '100%',
    },
    heroFallback: {
        flex: 1,
        backgroundColor: colors.primary,
    },
    heroOverlay: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: 'rgba(20,32,26,0.42)',
    },
    heroTop: {
        position: 'absolute',
        top: 0,
        start: 0,
    },
    heroBack: {
        margin: space[4],
        width: 44,
        height: 44,
        borderRadius: radius.pill,
        backgroundColor: 'rgba(20,32,26,0.35)',
        alignItems: 'center',
        justifyContent: 'center',
    },
    heroContent: {
        position: 'absolute',
        start: space[5],
        end: space[5],
        bottom: space[5],
        gap: space[1],
    },
    name: {
        color: colors.onPrimary,
        fontFamily: fonts.bold,
        fontSize: 30,
    },
    meta: {
        color: 'rgba(250,250,247,0.86)',
        fontFamily: fonts.medium,
        fontSize: fontSize.base,
    },

    content: {
        padding: space[5],
        gap: space[4],
    },
    infoStrip: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: colors.surface,
        borderRadius: radius.lg,
        borderWidth: 1,
        borderColor: colors.border,
        paddingVertical: space[3],
    },
    infoCell: {
        flex: 1,
        alignItems: 'center',
        gap: space[1],
        paddingHorizontal: space[2],
    },
    infoDivider: {
        width: 1,
        height: 34,
        backgroundColor: colors.border,
    },
    infoLabel: {
        color: colors.ink,
        fontFamily: fonts.medium,
        fontSize: fontSize.xs,
        textAlign: 'center',
    },

    openBadge: {
        alignSelf: 'flex-start',
        paddingVertical: 4,
        paddingHorizontal: space[3],
        borderRadius: radius.pill,
    },
    acceptingBadge: { backgroundColor: colors.primarySoft },
    closedBadge: { backgroundColor: colors.dangerSoft },
    openText: { fontFamily: fonts.bold, fontSize: fontSize.xs },
    acceptingText: { color: colors.primary },
    closedText: { color: colors.danger },

    description: {
        color: colors.text,
        fontFamily: fonts.regular,
        fontSize: fontSize.base,
        lineHeight: 23,
    },
    closedBanner: {
        padding: space[4],
        borderRadius: radius.lg,
        backgroundColor: colors.dangerSoft,
        borderWidth: 1,
        borderColor: colors.danger,
        gap: space[1],
    },
    closedBannerTitle: {
        color: colors.danger,
        fontFamily: fonts.bold,
        fontSize: fontSize.base,
    },
    closedBannerBody: {
        color: colors.danger,
        fontFamily: fonts.regular,
        fontSize: fontSize.sm,
        lineHeight: 20,
    },

    menuTitle: {
        color: colors.ink,
        fontFamily: fonts.bold,
        fontSize: fontSize.xl,
        marginTop: space[2],
    },
    menu: { gap: space[5] },
    category: { gap: space[3] },
    categoryTitle: {
        color: colors.ink,
        fontFamily: fonts.bold,
        fontSize: fontSize.lg,
    },
    card: {
        backgroundColor: colors.surface,
        borderRadius: radius.lg,
        borderWidth: 1,
        borderColor: colors.border,
        overflow: 'hidden',
    },
    itemRow: {
        flexDirection: 'row',
        gap: space[3],
        padding: space[4],
        alignItems: 'center',
    },
    rowPressed: { backgroundColor: colors.primarySoft },
    disabledItem: { opacity: 0.55 },
    itemText: { flex: 1, gap: 4 },
    itemName: {
        color: colors.ink,
        fontFamily: fonts.bold,
        fontSize: fontSize.md,
    },
    itemDescription: {
        color: colors.muted,
        fontFamily: fonts.regular,
        fontSize: fontSize.sm,
        lineHeight: 19,
    },
    price: {
        color: colors.primary,
        fontFamily: fonts.bold,
        fontSize: fontSize.base,
        marginTop: space[1],
    },
    itemImage: {
        width: 74,
        height: 74,
        borderRadius: radius.md,
        backgroundColor: colors.primarySoft,
    },
    imagePlaceholder: {
        width: 74,
        height: 74,
        borderRadius: radius.md,
        backgroundColor: colors.primarySoft,
        alignItems: 'center',
        justifyContent: 'center',
    },
    divider: {
        height: 1,
        backgroundColor: colors.border,
        marginStart: space[4],
    },

    empty: {
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: space[7],
        gap: space[2],
    },
    emptyTitle: {
        color: colors.ink,
        fontFamily: fonts.bold,
        fontSize: fontSize.lg,
    },
    emptyBody: {
        color: colors.muted,
        fontFamily: fonts.regular,
        fontSize: fontSize.base,
        textAlign: 'center',
    },
});
