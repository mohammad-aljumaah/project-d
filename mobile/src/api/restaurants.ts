import { request } from './client';
import type { Restaurant } from '../components/restaurant/RestaurantCard';

export type ApiRestaurant = {
    company_id: string;
    company_name: string;
    logo_url: string | null;
    branch_id: string;
    branch_name: string;
    governorate: string;
    area: string;
    is_accepting_orders: boolean;
    delivery_time_min: number | null;
    delivery_time_max: number | null;
    delivery_fee_fils: number;
    min_order_fils: number;
};

export type ApiRestaurantDetail = {
    company_id: string;
    company_name: string;
    description: string | null;
    logo_url: string | null;
    branch_id: string;
    branch_name: string;
    governorate: string;
    area: string;
    is_accepting_orders: boolean;
    delivery_time_min: number | null;
    delivery_time_max: number | null;
    delivery_fee_fils: number;
    min_order_fils: number;
    payment_methods: string[];
    hours?: {
        id: string;
        branch_id: string;
        day_of_week: number;
        opens_at: string;
        closes_at: string;
    }[];
};

export type ApiMenuItem = {
    id: string;
    category_id: string;
    name: string;
    description: string | null;
    image_url: string | null;
    price_fils: number;
    strikethrough_price_fils?: number | null;
    item_type: 'food' | 'drink' | 'dessert' | 'side';
    spice_level: 'none' | 'mild' | 'medium' | 'hot';
    calories: number | null;
    prep_time_minutes?: number | null;
    is_available: boolean;
    created_at: string;
    updated_at: string;
};

export type ApiMenuCategory = {
    id: string;
    branch_id: string;
    name: string;
    sort_order: number;
    created_at: string;
    updated_at: string;
    items?: ApiMenuItem[];
};

export const restaurantsApi = {
    list: () => request<ApiRestaurant[]>('/restaurants'),

    getDetail: (companyId: string, branchId: string) =>
        request<ApiRestaurantDetail>(`/restaurants/${companyId}/branches/${branchId}/`),

    getMenu: (companyId: string, branchId: string) =>
        request<ApiMenuCategory[]>(`/restaurants/${companyId}/branches/${branchId}/menu`),
};



export const toRestaurant = (r: ApiRestaurant): Restaurant => ({
    id: r.branch_id,
    companyId: r.company_id,
    name: r.company_name,
    imageUrl: r.logo_url ?? '',
    logoUrl: r.logo_url ?? '',
    cuisine: r.area,
    rating: 0,
    deliveryTimeMin: r.delivery_time_min ?? 0,
    deliveryTimeMax: r.delivery_time_max ?? 0,
    deliveryFeeFils: r.delivery_fee_fils,
    isOpen: r.is_accepting_orders,
});