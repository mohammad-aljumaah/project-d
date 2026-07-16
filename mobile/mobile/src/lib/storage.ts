import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';

// ---- app flags (not sensitive → AsyncStorage) ----

export async function getHasOnboarded(): Promise<boolean> {
    return (await AsyncStorage.getItem('hasOnboarded')) === 'true';
}

export async function setHasOnboarded(): Promise<void> {
    await AsyncStorage.setItem('hasOnboarded', 'true');
}

export type Language = 'ar' | 'en';

export async function getLanguage(): Promise<Language | null> {
    return (await AsyncStorage.getItem('language')) as Language | null;
}

export async function setLanguage(lang: Language): Promise<void> {
    await AsyncStorage.setItem('language', lang);
}

// ---- tokens (sensitive → SecureStore, encrypted) ----

export async function getRefreshToken(): Promise<string | null> {
    return SecureStore.getItemAsync('refreshToken');
}

export async function setRefreshToken(token: string): Promise<void> {
    await SecureStore.setItemAsync('refreshToken', token);
}

export async function clearRefreshToken(): Promise<void> {
    await SecureStore.deleteItemAsync('refreshToken');
}