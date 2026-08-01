import React, { createContext, useContext, useState } from 'react';

export type User = {
    firstName: string;
    lastName: string;
    email: string;
    emailVerified: boolean;
    phone: string;          // 8 digits, no prefix
    phoneVerified: boolean;
    country: string;
};

const DEFAULT_USER: User = {
    firstName: 'Mohammad',
    lastName: 'Ali',
    email: 'mohammad@example.com',
    emailVerified: true,
    phone: '50123456',
    phoneVerified: false,
    country: 'Kuwait',
};

type Ctx = {
    user: User;
    updateUser: (patch: Partial<User>) => void;
};

const UserContext = createContext<Ctx | null>(null);

export function UserProvider({ children }: { children: React.ReactNode }) {
    const [user, setUser] = useState<User>(DEFAULT_USER);

    const updateUser = (patch: Partial<User>) => {
        setUser((u) => ({ ...u, ...patch }));
        // TODO: later — call the API here to persist
    };

    return (
        <UserContext.Provider value={{ user, updateUser }}>
    {children}
    </UserContext.Provider>
);
}

export function useUser() {
    const ctx = useContext(UserContext);
    if (!ctx) throw new Error('useUser must be used inside UserProvider');
    return ctx;
}