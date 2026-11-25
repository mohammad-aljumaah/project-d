import { request } from './client';

export type ApiUser = {
    id: string;
    email: string;
    first_name: string | null;
    last_name: string | null;
    phone_number: string | null;
    email_verified_at: string | null;
    phone_number_verified_at: string | null;
    status: string;
    created_at: string;
    updated_at: string;
};

export const usersApi = {
    // GET /v1/accounts/current
    me: () => request<ApiUser>('/accounts/current', { auth: true }),

    // PATCH /v1/accounts/current — name only (backend payload limit)
    update: (data: Partial<{ first_name: string; last_name: string }>) =>
        request<ApiUser>('/accounts/current', { method: 'PATCH', body: data, auth: true }),

    // PATCH /v1/accounts/current/password
    changePassword: (current_password: string, new_password: string) =>
        request<void>('/accounts/current/password', {
            method: 'PATCH',
            body: { current_password, new_password },
            auth: true,
        }),

    // DELETE /v1/accounts/current — soft-deletes the account
    deleteAccount: () =>
        request<void>('/accounts/current', { method: 'DELETE', auth: true }),

    updateEmail: (email: string, password: string) =>
        request<void>('/accounts/current/email', {
            method: 'PATCH', body: { email, password }, auth: true,
        }),

    updatePhone: (phone_number: string, password: string) =>
        request<void>('/accounts/current/phone', {
            method: 'PATCH', body: { phone_number, password }, auth: true,
        }),
};