import React, { createContext, useContext, useEffect, useState } from 'react';
import { usersApi, type ApiUser } from '../api/users';
import { useAuth } from '../context/authContext';

export type User = {
    firstName: string;
    lastName: string;
    email: string;
    emailVerified: boolean;
    phone: string;          // 8 digits, no +965
    phoneVerified: boolean;
    country: string;
};

const EMPTY: User = {
    firstName: '', lastName: '', email: '',
    emailVerified: false, phone: '', phoneVerified: false,
    country: 'Kuwait',
};

// map the API's snake_case user to our UI shape
const fromApi = (u: ApiUser): User => ({
    firstName: u.first_name ?? '',
    lastName: u.last_name ?? '',
    email: u.email ?? '',
    emailVerified: u.email_verified_at != null,
    phone: (u.phone_number ?? '').replace('+965', ''),  // strip prefix for display
    phoneVerified: u.phone_number_verified_at != null,
    country: 'Kuwait',
});

type Ctx = {
    user: User;
    loading: boolean;
    refresh: () => Promise<void>;
    updateUser: (patch: Partial<User>) => Promise<void>;
};

const UserContext = createContext<Ctx | null>(null);

export function UserProvider({ children }: { children: React.ReactNode }) {
    const { status } = useAuth();
    const [user, setUser] = useState<User>(EMPTY);
    const [loading, setLoading] = useState(true);

    const refresh = async () => {
        setLoading(true);
        try {
            const apiUser = await usersApi.me();
            setUser(fromApi(apiUser));
        } catch {
            // not logged in or fetch failed — leave empty
        } finally {
            setLoading(false);
        }
    };

    // load the user whenever we become authenticated
    useEffect(() => {
        if (status === 'authed') {
            refresh();
        } else if (status === 'guest') {
            setUser(EMPTY);
            setLoading(false);
        }
    }, [status]);

    const updateUser = async (patch: Partial<User>) => {
        // translate our shape → the API's snake_case, only sending changed keys
        const body: Record<string, string> = {};
        if (patch.firstName != null) body.first_name = patch.firstName;
        if (patch.lastName != null) body.last_name = patch.lastName;
        if (patch.email != null) body.email = patch.email;
        if (patch.phone != null) body.phone_number = `+965${patch.phone}`;

        const updated = await usersApi.update(body);
        setUser(fromApi(updated));   // trust the server's response
    };

    return (
        <UserContext.Provider value={{ user, loading, refresh, updateUser }}>
            {children}
        </UserContext.Provider>
    );
}

export function useUser() {
    const ctx = useContext(UserContext);
    if (!ctx) throw new Error('useUser must be used inside UserProvider');
    return ctx;
}