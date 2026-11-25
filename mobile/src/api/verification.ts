import { request } from './client';

export const verificationApi = {
    sendEmail: () =>
        request<void>('/accounts/current/verification/email/send', { method: 'POST', auth: true }),
    verifyEmail: (code: string) =>
        request<void>('/accounts/current/verification/email/verify', { method: 'POST', body: { code }, auth: true }),

    sendPhone: () =>
        request<void>('/accounts/current/verification/phone/send', { method: 'POST', auth: true }),
    verifyPhone: (code: string) =>
        request<void>('/accounts/current/verification/phone/verify', { method: 'POST', body: { code }, auth: true }),
};