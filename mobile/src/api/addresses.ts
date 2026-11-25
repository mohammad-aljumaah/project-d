import { request } from './client';

export type ApiAddress = {
    id: string;
    user_id: string;
    label: string | null;
    latitude: number | null;
    longitude: number | null;
    governorate: string;
    area: string;
    block: string;
    street: string;
    building_number: string;
    floor: string | null;
    apartment: string | null;
    notes: string | null;
    is_default: boolean;
    created_at: string;
    updated_at: string;
};

export type AddressInput = {
    label?: string | null;
    latitude?: number | null;
    longitude?: number | null;
    governorate: string;
    area: string;
    block: string;
    street: string;
    building_number: string;
    floor?: string | null;
    apartment?: string | null;
    notes?: string | null;
    is_default: boolean;
};

export const addressesApi = {
    list: () =>
        request<ApiAddress[]>('/accounts/current/addresses', { auth: true }),

    create: (data: AddressInput) =>
        request<ApiAddress>('/accounts/current/addresses', {
            method: 'POST', body: data, auth: true,
        }),

    update: (id: string, data: AddressInput) =>
        request<ApiAddress>(`/accounts/current/addresses/${id}`, {
            method: 'PATCH', body: data, auth: true,
        }),

    remove: (id: string) =>
        request<void>(`/accounts/current/addresses/${id}`, {
            method: 'DELETE', auth: true,
        }),

    setDefault: (id: string) =>
        request<void>(`/accounts/current/addresses/${id}/default`, {
            method: 'POST', auth: true,
        }),
};