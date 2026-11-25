import React, { createContext, useContext, useCallback, useEffect, useState } from 'react';
import { addressesApi, type ApiAddress } from '../api/addresses';
import { useAuth } from '../context/authContext';

type Ctx = {
    addresses: ApiAddress[];
    selected: ApiAddress | null;   // the default/active delivery address
    loading: boolean;
    refresh: () => Promise<void>;
    setSelected: (id: string) => Promise<void>;
};

const DeliveryContext = createContext<Ctx | null>(null);

// what the header shows: label if set, else area
export const addressName = (a: ApiAddress | null): string =>
    a ? (a.label || a.area) : '';

export function DeliveryProvider({ children }: { children: React.ReactNode }) {
    const { status } = useAuth();
    const [addresses, setAddresses] = useState<ApiAddress[]>([]);
    const [loading, setLoading] = useState(true);

    const refresh = useCallback(async () => {
        setLoading(true);
        try {
            const list = await addressesApi.list();
            setAddresses(list);
        } catch {
            setAddresses([]);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        if (status === 'authed') refresh();
        else if (status === 'guest') { setAddresses([]); setLoading(false); }
    }, [status, refresh]);

    // the selected address = the default one (first, since list is default-first)
    const selected = addresses.find((a) => a.is_default) ?? addresses[0] ?? null;

    const setSelected = useCallback(async (id: string) => {
        await addressesApi.setDefault(id);
        await refresh();   // reload so the new default reflects everywhere
    }, [refresh]);

    return (
        <DeliveryContext.Provider value={{ addresses, selected, loading, refresh, setSelected }}>
            {children}
        </DeliveryContext.Provider>
    );
}

export function useDelivery() {
    const ctx = useContext(DeliveryContext);
    if (!ctx) throw new Error('useDelivery must be used inside DeliveryProvider');
    return ctx;
}