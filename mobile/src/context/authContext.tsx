import React, { createContext, useContext, useEffect, useState } from 'react';
import { authApi, type AuthTokens } from '../api/auth';
import { setAccessToken } from '../api/client';
import { getRefreshToken, setRefreshToken, clearRefreshToken } from '../lib/storage';

type AuthStatus = 'loading' | 'authed' | 'guest';

type RegisterInput = {
    email: string;
    first_name: string;
    last_name: string;
    phone_number: string;
    password: string;
};

type AuthState = {
    status: AuthStatus;
    login: (email: string, password: string) => Promise<void>;
    register: (d: RegisterInput) => Promise<void>;
    logout: () => Promise<void>;
};

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
    const [status, setStatus] = useState<AuthStatus>('loading');

    const applyTokens = async (t: AuthTokens) => {
        setAccessToken(t.access_token);
        await setRefreshToken(t.refresh_token);
        setStatus('authed');
    };

    // on launch, try to restore the session from the stored refresh token
    useEffect(() => {
        (async () => {
            const rt = await getRefreshToken();
            if (!rt) {
                setStatus('guest');
                return;
            }
            try {
                const tokens = await authApi.refresh(rt);
                await applyTokens(tokens);
            } catch {
                await clearRefreshToken();
                setStatus('guest');
            }
        })();
    }, []);

    const login = async (email: string, password: string) => {
        const tokens = await authApi.login({ email, password });
        await applyTokens(tokens);
    };

    const register = async (d: RegisterInput) => {
        // register creates the account but returns no tokens (201, empty body),
        // so we immediately log in with the same credentials to get them.
        await authApi.register(d);
        const tokens = await authApi.login({
            email: d.email,
            password: d.password,
        });
        await applyTokens(tokens);
    };

    const logout = async () => {
        // tell the backend to revoke the refresh token (best-effort)
        try {
            const rt = await getRefreshToken();
            if (rt) await authApi.logout(rt);
        } catch {
            // even if the network call fails, still clear locally
        }
        setAccessToken(null);
        await clearRefreshToken();
        setStatus('guest');
    };

    return (
        <AuthContext.Provider value={{ status, login, register, logout }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const ctx = useContext(AuthContext);
    if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
    return ctx;
}