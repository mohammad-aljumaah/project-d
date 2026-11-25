import { request } from './client';

export type ValidateVoucherResponse = {
    valid: boolean;
    voucher_id?: string;
    code?: string;
    discount_fils: number;
    message: string;
};

export type CreateOrderPayload = {
    branch_id: string;
    address_id: string;
    payment_method: string;
    voucher_code?: string;
    include_cutlery: boolean;
    special_instructions?: string;
    items: {
        item_id: string;
        quantity: number;
        notes?: string;
    }[];
};

export type ApiOrder = {
    id: string;
    user_id: string;
    branch_id: string;
    voucher_id?: string | null;
    address_id?: string | null;
    address_text: string;
    latitude: number | null;
    longitude: number | null;
    status: 'pending' | 'confirmed' | 'preparing' | 'out_for_delivery' | 'delivered' | 'cancelled';
    include_cutlery: boolean;
    special_instructions?: string | null;
    subtotal_fils: number;
    delivery_fee_fils: number;
    discount_fils: number;
    total_fils: number;
    created_at: string;
    updated_at: string;
};

export const ordersApi = {
    validateVoucher: (code: string, subtotalFils: number, branchId: string) =>
        request<ValidateVoucherResponse>('/vouchers/validate', {
            method: 'POST',
            auth: true,
            body: {
                code,
                subtotal_fils: subtotalFils,
                branch_id: branchId,
            },
        }),

    create: (payload: CreateOrderPayload) =>
        request<ApiOrder>('/orders', {
            method: 'POST',
            auth: true,
            body: payload,
        }),

    list: () =>
        request<ApiOrder[]>('/orders', {
            auth: true,
        }),

    get: (id: string) =>
        request<ApiOrder>(`/orders/${id}`, {
            auth: true,
        }),
};