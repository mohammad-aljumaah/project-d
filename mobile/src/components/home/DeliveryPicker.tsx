import React from 'react';
import { Modal, Pressable, StyleSheet, Text, View, ScrollView } from 'react-native';
import { router } from 'expo-router';
import Svg, { Path } from 'react-native-svg';

import { colors, fonts, fontSize, radius, space } from '../../theme/tokens';
import { addressName, useDelivery } from '../../lib/deliveryStore';

const PinIcon = () => (
    <Svg width={20} height={20} viewBox="0 0 24 24">
        <Path d="M12 21 C12 21 5 14.5 5 9.5 A7 7 0 0 1 19 9.5 C19 14.5 12 21 12 21 Z" fill="none" stroke={colors.primary} strokeWidth={1.8} strokeLinejoin="round" />
        <Path d="M12 12 a2.5 2.5 0 1 0 0 -5 a2.5 2.5 0 0 0 0 5" fill="none" stroke={colors.primary} strokeWidth={1.8} />
    </Svg>
);

const Check = () => (
    <Svg width={18} height={18} viewBox="0 0 24 24">
        <Path d="M5 12 l4 4 L19 7" fill="none" stroke={colors.primary} strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
);

const DeliveryPicker = ({ visible, onClose }: { visible: boolean; onClose: () => void }) => {
    const { addresses, selected, setSelected } = useDelivery();

    const pick = async (id: string) => {
        await setSelected(id);
        onClose();
    };

    const goToAddresses = () => {
        onClose();
        router.push('/(tabs)/(account)/addresses');
    };

    return (
        <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
            <Pressable style={styles.backdrop} onPress={onClose}>
                <Pressable style={styles.sheet} onPress={(e) => e.stopPropagation()}>
                    <Text style={styles.title}>Deliver to</Text>

                    {addresses.length === 0 ? (
                        <Text style={styles.empty}>You have no saved addresses yet.</Text>
                    ) : (
                        <ScrollView style={styles.list} showsVerticalScrollIndicator={false}>
                            {addresses.map((a) => {
                                const active = a.id === selected?.id;
                                return (
                                    <Pressable
                                        key={a.id}
                                        style={({ pressed }) => [styles.row, pressed && styles.rowPressed]}
                                        onPress={() => pick(a.id)}
                                    >
                                        <View style={styles.rowIcon}><PinIcon /></View>
                                        <View style={styles.rowText}>
                                            <Text style={styles.rowLabel}>{addressName(a)}</Text>
                                            <Text style={styles.rowSub} numberOfLines={1}>
                                                {a.area}, Block {a.block}, St {a.street}
                                            </Text>
                                        </View>
                                        {active && <Check />}
                                    </Pressable>
                                );
                            })}
                        </ScrollView>
                    )}

                    <Pressable style={styles.manageBtn} onPress={goToAddresses}>
                        <Text style={styles.manageBtnText}>Manage addresses</Text>
                    </Pressable>
                </Pressable>
            </Pressable>
        </Modal>
    );
};

const styles = StyleSheet.create({
    backdrop: { flex: 1, backgroundColor: 'rgba(20,32,26,0.4)', justifyContent: 'flex-end' },
    sheet: {
        backgroundColor: colors.surface, borderTopLeftRadius: radius.lg, borderTopRightRadius: radius.lg,
        padding: space[5], paddingBottom: space[6], maxHeight: '70%',
    },
    title: { color: colors.ink, fontFamily: fonts.bold, fontSize: fontSize.lg, marginBottom: space[3] },
    empty: { color: colors.muted, fontFamily: fonts.regular, fontSize: fontSize.base, paddingVertical: space[4] },

    list: { flexGrow: 0 },
    row: { flexDirection: 'row', alignItems: 'center', gap: space[3], paddingVertical: space[3], paddingHorizontal: space[2], borderRadius: radius.md },
    rowPressed: { backgroundColor: colors.primarySoft },
    rowIcon: { width: 40, height: 40, borderRadius: radius.md, backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center' },
    rowText: { flex: 1, gap: 2 },
    rowLabel: { color: colors.ink, fontFamily: fonts.bold, fontSize: fontSize.base },
    rowSub: { color: colors.muted, fontFamily: fonts.regular, fontSize: fontSize.sm },

    manageBtn: {
        marginTop: space[4], minHeight: 52, alignItems: 'center', justifyContent: 'center',
        borderRadius: radius.md, borderWidth: 1, borderColor: colors.primary,
    },
    manageBtnText: { color: colors.primary, fontFamily: fonts.bold, fontSize: fontSize.base },
});

export { DeliveryPicker };