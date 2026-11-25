import { request } from './client';

export type AuthTokens = { access_token: string; refresh_token: string };

export const authApi = {
    register: (data: {
        email: string;
        first_name: string;
        last_name: string;
        phone_number: string;
        password: string;
    }) => request<AuthTokens>('/accounts/authentication/register', { method: 'POST', body: data }),

    login: (data: { email: string; password: string }) =>
        request<AuthTokens>('/accounts/authentication/login', { method: 'POST', body: data }),

    refresh: (refresh_token: string) =>
        request<AuthTokens>('/accounts/authentication/refresh', { method: 'POST', body: { refresh_token } }),

    logout: (refresh_token: string) =>
        request<void>('/accounts/authentication/logout', { method: 'POST', body: { refresh_token } }),
};