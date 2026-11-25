import React, { createContext, useContext, useMemo, useState } from 'react';

export type CartItemInput = {
    itemId: string;
    name: string;
    priceFils: number;
    quantity: number;
    notes?: string;
    imageUrl?: string;
};

export type CartItem = CartItemInput & {
    lineId: string;
};

type AddItemResult =
    | { conflict: false }
    | { conflict: true; restaurantName: string | null };

type CartContextValue = {
    restaurantId: string | null;
    restaurantName: string | null;
    items: CartItem[];
    itemCount: number;
    subtotalFils: number;
    addItem: (
        restaurantId: string,
        restaurantName: string,
        item: CartItemInput
    ) => AddItemResult;
    replaceCart: (
        restaurantId: string,
        restaurantName: string,
        firstItem: CartItemInput
    ) => void;
    updateQuantity: (lineId: string, quantity: number) => void;
    removeItem: (lineId: string) => void;
    clearCart: () => void;
};

const CartContext = createContext<CartContextValue | null>(null);

const createLineId = () => `${Date.now()}-${Math.random().toString(36).slice(2)}`;

export function CartProvider({ children }: { children: React.ReactNode }) {
    const [restaurantId, setRestaurantId] = useState<string | null>(null);
    const [restaurantName, setRestaurantName] = useState<string | null>(null);
    const [items, setItems] = useState<CartItem[]>([]);

    const addLine = (item: CartItemInput): CartItem => ({
        ...item,
        lineId: createLineId(),
        notes: item.notes?.trim() || undefined,
    });

    const addItem = (
        nextRestaurantId: string,
        nextRestaurantName: string,
        item: CartItemInput
    ): AddItemResult => {
        if (restaurantId && restaurantId !== nextRestaurantId && items.length > 0) {
            return { conflict: true, restaurantName };
        }

        if (!restaurantId) {
            setRestaurantId(nextRestaurantId);
            setRestaurantName(nextRestaurantName);
        }

        setItems((current) => [...current, addLine(item)]);
        return { conflict: false };
    };

    const replaceCart = (
        nextRestaurantId: string,
        nextRestaurantName: string,
        firstItem: CartItemInput
    ) => {
        setRestaurantId(nextRestaurantId);
        setRestaurantName(nextRestaurantName);
        setItems([addLine(firstItem)]);
    };

    const updateQuantity = (lineId: string, quantity: number) => {
        setItems((current) => {
            const next = current
                .map((item) => item.lineId === lineId ? { ...item, quantity } : item)
                .filter((item) => item.quantity > 0);

            if (next.length === 0) {
                setRestaurantId(null);
                setRestaurantName(null);
            }

            return next;
        });
    };

    const removeItem = (lineId: string) => {
        setItems((current) => {
            const next = current.filter((item) => item.lineId !== lineId);

            if (next.length === 0) {
                setRestaurantId(null);
                setRestaurantName(null);
            }

            return next;
        });
    };

    const clearCart = () => {
        setRestaurantId(null);
        setRestaurantName(null);
        setItems([]);
    };

    const itemCount = useMemo(
        () => items.reduce((total, item) => total + item.quantity, 0),
        [items]
    );

    const subtotalFils = useMemo(
        () => items.reduce((total, item) => total + item.priceFils * item.quantity, 0),
        [items]
    );

    const value = useMemo(
        () => ({
            restaurantId,
            restaurantName,
            items,
            itemCount,
            subtotalFils,
            addItem,
            replaceCart,
            updateQuantity,
            removeItem,
            clearCart,
        }),
        [restaurantId, restaurantName, items, itemCount, subtotalFils]
    );

    return (
        <CartContext.Provider value={value}>
            {children}
        </CartContext.Provider>
    );
}

export function useCart() {
    const ctx = useContext(CartContext);
    if (!ctx) throw new Error('useCart must be used inside CartProvider');
    return ctx;
}