import React, { useEffect, useState } from 'react';
import {
    ActivityIndicator, Alert, KeyboardAvoidingView, Platform, Pressable,
    ScrollView, StyleSheet, Text, TextInput, View, Modal,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { router, useLocalSearchParams } from 'expo-router';
import MapView, { Marker } from 'react-native-maps';
import * as Location from 'expo-location';
import Svg, { Path } from 'react-native-svg';

import { colors, fonts, fontSize, radius, space } from '../../../theme/tokens';
import { addressesApi, type AddressInput } from '../../../api/addresses';
import { ApiError } from '../../../api/client';

const GOVERNORATES = [
    'Al Asimah', 'Hawalli', 'Farwaniya',
    'Mubarak Al-Kabeer', 'Ahmadi', 'Jahra',
];

const DEFAULT_REGION = {
    latitude: 29.3759,
    longitude: 47.9774,
    latitudeDelta: 0.05,
    longitudeDelta: 0.05,
};

// fuzzy-match a geocoder region name to one of our 6 governorates
const matchGovernorate = (region: string): string => {
    const r = region.toLowerCase();
    const found = GOVERNORATES.find(
        (g) => g.toLowerCase().includes(r) || r.includes(g.toLowerCase())
    );
    return found ?? '';
};

const BackArrow = () => (
    <Svg width={22} height={22} viewBox="0 0 24 24">
        <Path d="M15 5 L8 12 L15 19" fill="none" stroke={colors.ink} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
);

const EditAddress = () => {
    const { id } = useLocalSearchParams<{ id?: string }>();
    const isEditing = !!id;

    const [label, setLabel] = useState('');
    const [governorate, setGovernorate] = useState('');
    const [area, setArea] = useState('');
    const [block, setBlock] = useState('');
    const [street, setStreet] = useState('');
    const [building, setBuilding] = useState('');
    const [floor, setFloor] = useState('');
    const [apartment, setApartment] = useState('');
    const [notes, setNotes] = useState('');
    const [isDefault, setIsDefault] = useState(false);
    const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null);

    const [govPickerOpen, setGovPickerOpen] = useState(false);
    const [mapExpanded, setMapExpanded] = useState(false);
    const [geocoding, setGeocoding] = useState(false);
    const [loading, setLoading] = useState(isEditing);
    const [saving, setSaving] = useState(false);
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [banner, setBanner] = useState<string | null>(null);

    const clearError = (field: string) => setErrors((e) => ({ ...e, [field]: '' }));

    useEffect(() => {
        if (!isEditing) return;
        (async () => {
            try {
                const list = await addressesApi.list();
                const a = list.find((x) => x.id === id);
                if (a) {
                    setLabel(a.label ?? '');
                    setGovernorate(a.governorate);
                    setArea(a.area);
                    setBlock(a.block);
                    setStreet(a.street);
                    setBuilding(a.building_number);
                    setFloor(a.floor ?? '');
                    setApartment(a.apartment ?? '');
                    setNotes(a.notes ?? '');
                    setIsDefault(a.is_default);
                    if (a.latitude != null && a.longitude != null) {
                        setCoords({ lat: a.latitude, lng: a.longitude });
                    }
                }
            } catch {
                setBanner('Could not load this address');
            } finally {
                setLoading(false);
            }
        })();
    }, [id, isEditing]);

    // drop pin + reverse-geocode to auto-fill fields
    const fillFromCoords = async (lat: number, lng: number) => {
        setCoords({ lat, lng });
        setGeocoding(true);
        try {
            const results = await Location.reverseGeocodeAsync({ latitude: lat, longitude: lng });
            const place = results[0];
            if (place) {
                if (place.region) {
                    const g = matchGovernorate(place.region);
                    if (g) { setGovernorate(g); clearError('governorate'); }
                }
                const areaValue = place.district || place.subregion || place.city;
                if (areaValue) { setArea(areaValue); clearError('area'); }
                if (place.street) { setStreet(place.street); clearError('street'); }
                if (place.name && /\d/.test(place.name)) { setBuilding(place.name); clearError('building'); }
            }
        } catch {
            // offline or no result — pin still dropped, fields stay editable
        } finally {
            setGeocoding(false);
        }
    };

    const useMyLocation = async () => {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== 'granted') {
            Alert.alert('Location off', 'Enable location permission to drop a pin at your spot.');
            return;
        }
        const pos = await Location.getCurrentPositionAsync({});
        await fillFromCoords(pos.coords.latitude, pos.coords.longitude);
    };

    const checkField = (field: string, value: string): string => {
        switch (field) {
            case 'area': return value.trim().length >= 2 ? '' : 'Required';
            case 'block': return value.trim().length >= 1 ? '' : 'Required';
            case 'street': return value.trim().length >= 1 ? '' : 'Required';
            case 'building': return value.trim().length >= 1 ? '' : 'Required';
            default: return '';
        }
    };

    const blurCheck = (field: string, value: string) =>
        setErrors((e) => ({ ...e, [field]: checkField(field, value) }));

    const validate = (): boolean => {
        const e: Record<string, string> = {};
        if (!governorate) e.governorate = 'Select a governorate';
        e.area = checkField('area', area);
        e.block = checkField('block', block);
        e.street = checkField('street', street);
        e.building = checkField('building', building);
        Object.keys(e).forEach((k) => { if (!e[k]) delete e[k]; });
        setErrors(e);
        return Object.keys(e).length === 0;
    };

    const save = async () => {
        setBanner(null);
        if (!validate()) return;

        const payload: AddressInput = {
            label: label.trim() || null,
            latitude: coords?.lat ?? null,
            longitude: coords?.lng ?? null,
            governorate,
            area: area.trim(),
            block: block.trim(),
            street: street.trim(),
            building_number: building.trim(),
            floor: floor.trim() || null,
            apartment: apartment.trim() || null,
            notes: notes.trim() || null,
            is_default: isDefault,
        };

        setSaving(true);
        try {
            if (isEditing) await addressesApi.update(id!, payload);
            else await addressesApi.create(payload);
            router.back();
        } catch (e) {
            setBanner(e instanceof ApiError ? e.message : 'Could not save address');
        } finally {
            setSaving(false);
        }
    };

    const onDelete = () => {
        Alert.alert('Delete address?', 'This can\u2019t be undone.', [
            { text: 'Cancel', style: 'cancel' },
            {
                text: 'Delete', style: 'destructive',
                onPress: async () => {
                    try {
                        await addressesApi.remove(id!);
                        router.back();
                    } catch {
                        Alert.alert('Couldn\u2019t delete', 'Please try again.');
                    }
                },
            },
        ]);
    };

    if (loading) {
        return (
            <View style={[styles.safe, styles.center]}>
                <ActivityIndicator color={colors.primary} />
            </View>
        );
    }

    return (
        <View style={styles.safe}>
            <StatusBar style="dark" />
            <SafeAreaView edges={['top']} style={styles.flex}>
                <View style={styles.topBar}>
                    <Pressable onPress={() => router.back()} hitSlop={12} style={styles.back}>
                        <BackArrow />
                    </Pressable>
                    <Text style={styles.topTitle}>{isEditing ? 'Edit address' : 'Add address'}</Text>
                    <View style={styles.back} />
                </View>

                <KeyboardAvoidingView
                    style={styles.flex}
                    behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                >
                    <ScrollView
                        contentContainerStyle={styles.scroll}
                        keyboardShouldPersistTaps="handled"
                        keyboardDismissMode="interactive"
                        showsVerticalScrollIndicator={false}
                    >
                        {banner && (
                            <View style={styles.banner}><Text style={styles.bannerText}>{banner}</Text></View>
                        )}

                        {/* map preview — tap to open fullscreen picker */}
                        <View style={styles.mapWrap}>
                            <MapView
                                style={styles.map}
                                region={
                                    coords
                                        ? { latitude: coords.lat, longitude: coords.lng, latitudeDelta: 0.01, longitudeDelta: 0.01 }
                                        : DEFAULT_REGION
                                }
                                pointerEvents="none"
                            >
                                {coords && (
                                    <Marker coordinate={{ latitude: coords.lat, longitude: coords.lng }} pinColor={colors.primary} />
                                )}
                            </MapView>
                            <Pressable style={styles.expandOverlay} onPress={() => setMapExpanded(true)}>
                                <View style={styles.expandBadge}>
                                    <Svg width={16} height={16} viewBox="0 0 24 24">
                                        <Path d="M4 9 V4 h5 M20 9 V4 h-5 M4 15 v5 h5 M20 15 v5 h-5" fill="none" stroke={colors.primary} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
                                    </Svg>
                                    <Text style={styles.expandText}>
                                        {coords ? 'Tap to adjust location' : 'Tap to set location'}
                                    </Text>
                                </View>
                            </Pressable>
                        </View>
                        <View style={styles.hintRow}>
                            <Text style={styles.mapHint}>Tap the map to auto-fill your address — you can edit after.</Text>
                            {geocoding && <ActivityIndicator size="small" color={colors.primary} />}
                        </View>

                        <Field label="Label (optional)">
                            <TextInput style={styles.input} value={label} onChangeText={setLabel} placeholder="Home, Work…" placeholderTextColor={colors.muted} editable={!saving} />
                        </Field>

                        <Field label="Governorate" error={errors.governorate}>
                            <Pressable style={[styles.input, styles.pickerRow, errors.governorate && styles.inputError]} onPress={() => setGovPickerOpen(true)}>
                                <Text style={[styles.pickerText, !governorate && styles.pickerPlaceholder]}>
                                    {governorate || 'Select governorate'}
                                </Text>
                                <Svg width={18} height={18} viewBox="0 0 24 24">
                                    <Path d="M7 10 L12 15 L17 10" fill="none" stroke={colors.muted} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
                                </Svg>
                            </Pressable>
                        </Field>

                        <Field label="Area" error={errors.area}>
                            <TextInput
                                style={[styles.input, errors.area && styles.inputError]}
                                value={area}
                                onChangeText={(t) => { setArea(t); clearError('area'); }}
                                onBlur={() => blurCheck('area', area)}
                                placeholder="Salmiya" placeholderTextColor={colors.muted} editable={!saving}
                            />
                        </Field>

                        <View style={styles.row2}>
                            <View style={styles.flex}>
                                <Field label="Block" error={errors.block}>
                                    <TextInput
                                        style={[styles.input, errors.block && styles.inputError]}
                                        value={block}
                                        onChangeText={(t) => { setBlock(t); clearError('block'); }}
                                        onBlur={() => blurCheck('block', block)}
                                        placeholder="12" placeholderTextColor={colors.muted} editable={!saving}
                                    />
                                </Field>
                            </View>
                            <View style={styles.flex}>
                                <Field label="Street" error={errors.street}>
                                    <TextInput
                                        style={[styles.input, errors.street && styles.inputError]}
                                        value={street}
                                        onChangeText={(t) => { setStreet(t); clearError('street'); }}
                                        onBlur={() => blurCheck('street', street)}
                                        placeholder="1" placeholderTextColor={colors.muted} editable={!saving}
                                    />
                                </Field>
                            </View>
                        </View>

                        <Field label="Building number" error={errors.building}>
                            <TextInput
                                style={[styles.input, errors.building && styles.inputError]}
                                value={building}
                                onChangeText={(t) => { setBuilding(t); clearError('building'); }}
                                onBlur={() => blurCheck('building', building)}
                                placeholder="45" placeholderTextColor={colors.muted} editable={!saving}
                            />
                        </Field>

                        <View style={styles.row2}>
                            <View style={styles.flex}>
                                <Field label="Floor (optional)">
                                    <TextInput style={styles.input} value={floor} onChangeText={setFloor} placeholder="3" placeholderTextColor={colors.muted} editable={!saving} />
                                </Field>
                            </View>
                            <View style={styles.flex}>
                                <Field label="Apartment (optional)">
                                    <TextInput style={styles.input} value={apartment} onChangeText={setApartment} placeholder="7" placeholderTextColor={colors.muted} editable={!saving} />
                                </Field>
                            </View>
                        </View>

                        <Field label="Delivery notes (optional)">
                            <TextInput style={[styles.input, styles.notesInput]} value={notes} onChangeText={setNotes} placeholder="Ring the bell twice" placeholderTextColor={colors.muted} multiline editable={!saving} />
                        </Field>

                        <Pressable style={styles.defaultRow} onPress={() => setIsDefault((v) => !v)}>
                            <View style={[styles.checkbox, isDefault && styles.checkboxOn]}>
                                {isDefault && (
                                    <Svg width={14} height={14} viewBox="0 0 24 24">
                                        <Path d="M5 12 l4 4 L19 7" fill="none" stroke={colors.onPrimary} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
                                    </Svg>
                                )}
                            </View>
                            <Text style={styles.defaultLabel}>Set as default address</Text>
                        </Pressable>

                        <Pressable
                            style={({ pressed }) => [styles.save, saving && styles.disabled, pressed && !saving && styles.pressed]}
                            onPress={save}
                            disabled={saving}
                        >
                            {saving ? <ActivityIndicator color={colors.onPrimary} /> : <Text style={styles.saveText}>{isEditing ? 'Save changes' : 'Add address'}</Text>}
                        </Pressable>

                        {isEditing && (
                            <Pressable style={styles.deleteRow} onPress={onDelete}>
                                <Text style={styles.deleteText}>Delete address</Text>
                            </Pressable>
                        )}
                    </ScrollView>
                </KeyboardAvoidingView>
            </SafeAreaView>

            {/* fullscreen map picker */}
            <Modal visible={mapExpanded} animationType="slide" onRequestClose={() => setMapExpanded(false)}>
                <View style={styles.fullMapContainer}>
                    <MapView
                        style={StyleSheet.absoluteFill}
                        initialRegion={
                            coords
                                ? { latitude: coords.lat, longitude: coords.lng, latitudeDelta: 0.01, longitudeDelta: 0.01 }
                                : DEFAULT_REGION
                        }
                        onPress={(e) => {
                            const { latitude, longitude } = e.nativeEvent.coordinate;
                            fillFromCoords(latitude, longitude);
                        }}
                    >
                        {coords && (
                            <Marker
                                coordinate={{ latitude: coords.lat, longitude: coords.lng }}
                                draggable
                                onDragEnd={(e) => {
                                    const { latitude, longitude } = e.nativeEvent.coordinate;
                                    fillFromCoords(latitude, longitude);
                                }}
                                pinColor={colors.primary}
                            />
                        )}
                    </MapView>

                    <SafeAreaView edges={['top']} style={styles.fullMapTop}>
                        <Pressable style={styles.fullMapClose} onPress={() => setMapExpanded(false)}>
                            <Svg width={22} height={22} viewBox="0 0 24 24">
                                <Path d="M6 6 L18 18 M18 6 L6 18" fill="none" stroke={colors.ink} strokeWidth={2} strokeLinecap="round" />
                            </Svg>
                        </Pressable>
                    </SafeAreaView>

                    <SafeAreaView edges={['bottom']} style={styles.fullMapBottom}>
                        {geocoding && (
                            <View style={styles.geocodePill}>
                                <ActivityIndicator size="small" color={colors.primary} />
                                <Text style={styles.geocodeText}>Finding address…</Text>
                            </View>
                        )}
                        <Pressable style={styles.fullMapLoc} onPress={useMyLocation}>
                            <Text style={styles.fullMapLocText}>Use my location</Text>
                        </Pressable>
                        <Pressable style={styles.fullMapConfirm} onPress={() => setMapExpanded(false)}>
                            <Text style={styles.fullMapConfirmText}>Confirm location</Text>
                        </Pressable>
                    </SafeAreaView>
                </View>
            </Modal>

            {/* governorate picker */}
            <Modal visible={govPickerOpen} transparent animationType="slide" onRequestClose={() => setGovPickerOpen(false)}>
                <Pressable style={styles.modalBackdrop} onPress={() => setGovPickerOpen(false)}>
                    <View style={styles.modalSheet}>
                        <Text style={styles.modalTitle}>Select governorate</Text>
                        {GOVERNORATES.map((g) => (
                            <Pressable
                                key={g}
                                style={({ pressed }) => [styles.modalRow, pressed && styles.rowPressed]}
                                onPress={() => { setGovernorate(g); clearError('governorate'); setGovPickerOpen(false); }}
                            >
                                <Text style={[styles.modalRowText, governorate === g && styles.modalRowActive]}>{g}</Text>
                                {governorate === g && (
                                    <Svg width={18} height={18} viewBox="0 0 24 24">
                                        <Path d="M5 12 l4 4 L19 7" fill="none" stroke={colors.primary} strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" />
                                    </Svg>
                                )}
                            </Pressable>
                        ))}
                    </View>
                </Pressable>
            </Modal>
        </View>
    );
};

const Field = ({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) => (
    <View style={styles.field}>
        <Text style={styles.fieldLabel}>{label}</Text>
        {children}
        {error ? <Text style={styles.fieldError}>{error}</Text> : null}
    </View>
);

const styles = StyleSheet.create({
    safe: { flex: 1, backgroundColor: colors.bg },
    flex: { flex: 1 },
    center: { alignItems: 'center', justifyContent: 'center' },

    topBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: space[4], paddingVertical: space[3] },
    back: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
    topTitle: { color: colors.ink, fontFamily: fonts.bold, fontSize: fontSize.md },

    scroll: { padding: space[5], gap: space[3], paddingBottom: 140 },

    banner: { padding: space[3], borderRadius: radius.md, backgroundColor: colors.dangerSoft, borderWidth: 1, borderColor: colors.danger },
    bannerText: { color: colors.danger, fontFamily: fonts.medium, fontSize: fontSize.sm },

    mapWrap: { height: 200, borderRadius: radius.lg, overflow: 'hidden', borderWidth: 1, borderColor: colors.border },
    map: { ...StyleSheet.absoluteFillObject },
    expandOverlay: { ...StyleSheet.absoluteFillObject, alignItems: 'center', justifyContent: 'center' },
    expandBadge: {
        flexDirection: 'row', alignItems: 'center', gap: 6,
        backgroundColor: colors.surface, paddingVertical: space[2], paddingHorizontal: space[4],
        borderRadius: radius.pill, borderWidth: 1, borderColor: colors.border,
    },
    expandText: { color: colors.primary, fontFamily: fonts.bold, fontSize: fontSize.sm },
    hintRow: { flexDirection: 'row', alignItems: 'center', gap: space[2], marginTop: -space[1] },
    mapHint: { flex: 1, color: colors.muted, fontFamily: fonts.regular, fontSize: fontSize.xs },

    field: { gap: space[2] },
    fieldLabel: { color: colors.ink, fontFamily: fonts.medium, fontSize: fontSize.sm },
    fieldError: { color: colors.danger, fontFamily: fonts.regular, fontSize: fontSize.xs },

    input: {
        minHeight: 52, paddingHorizontal: space[4], borderRadius: radius.md,
        borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface,
        color: colors.ink, fontFamily: fonts.regular, fontSize: fontSize.md,
    },
    inputError: { borderColor: colors.danger },
    notesInput: { minHeight: 80, paddingTop: space[3], textAlignVertical: 'top' },

    pickerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
    pickerText: { color: colors.ink, fontFamily: fonts.regular, fontSize: fontSize.md },
    pickerPlaceholder: { color: colors.muted },

    row2: { flexDirection: 'row', gap: space[3] },

    defaultRow: { flexDirection: 'row', alignItems: 'center', gap: space[3], paddingVertical: space[2] },
    checkbox: { width: 24, height: 24, borderRadius: radius.sm, borderWidth: 2, borderColor: colors.border, alignItems: 'center', justifyContent: 'center' },
    checkboxOn: { backgroundColor: colors.primary, borderColor: colors.primary },
    defaultLabel: { color: colors.ink, fontFamily: fonts.medium, fontSize: fontSize.base },

    save: { minHeight: 56, marginTop: space[2], alignItems: 'center', justifyContent: 'center', borderRadius: radius.md, backgroundColor: colors.primary },
    disabled: { opacity: 0.45 },
    saveText: { color: colors.onPrimary, fontFamily: fonts.bold, fontSize: fontSize.md },
    pressed: { opacity: 0.85 },

    deleteRow: { alignItems: 'center', paddingVertical: space[4] },
    deleteText: { color: colors.danger, fontFamily: fonts.medium, fontSize: fontSize.base },

    fullMapContainer: { flex: 1, backgroundColor: colors.bg },
    fullMapTop: { position: 'absolute', top: 0, start: 0 },
    fullMapClose: {
        margin: space[4], width: 44, height: 44, borderRadius: radius.pill,
        backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center',
        shadowColor: colors.ink, shadowOpacity: 0.15, shadowRadius: 6, shadowOffset: { width: 0, height: 2 }, elevation: 4,
    },
    fullMapBottom: { position: 'absolute', bottom: 0, start: 0, end: 0, padding: space[5], gap: space[3] },
    geocodePill: {
        flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: space[2],
        backgroundColor: colors.surface, borderRadius: radius.pill, paddingVertical: space[2],
        borderWidth: 1, borderColor: colors.border,
    },
    geocodeText: { color: colors.ink, fontFamily: fonts.medium, fontSize: fontSize.sm },
    fullMapLoc: { minHeight: 50, alignItems: 'center', justifyContent: 'center', borderRadius: radius.md, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border },
    fullMapLocText: { color: colors.primary, fontFamily: fonts.bold, fontSize: fontSize.base },
    fullMapConfirm: { minHeight: 54, alignItems: 'center', justifyContent: 'center', borderRadius: radius.md, backgroundColor: colors.primary },
    fullMapConfirmText: { color: colors.onPrimary, fontFamily: fonts.bold, fontSize: fontSize.md },

    modalBackdrop: { flex: 1, backgroundColor: 'rgba(20,32,26,0.4)', justifyContent: 'flex-end' },
    modalSheet: { backgroundColor: colors.surface, borderTopLeftRadius: radius.lg, borderTopRightRadius: radius.lg, padding: space[5], paddingBottom: space[6], gap: space[1] },
    modalTitle: { color: colors.ink, fontFamily: fonts.bold, fontSize: fontSize.lg, marginBottom: space[2] },
    modalRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 52, paddingHorizontal: space[2], borderRadius: radius.md },
    rowPressed: { backgroundColor: colors.primarySoft },
    modalRowText: { color: colors.ink, fontFamily: fonts.regular, fontSize: fontSize.md },
    modalRowActive: { color: colors.primary, fontFamily: fonts.bold },
});

export default EditAddress;