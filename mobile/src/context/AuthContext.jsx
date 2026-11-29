import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { authApi } from '../api/endpoints';
import { setAuthToken, setUnauthorizedHandler } from '../api/client';

const TOKEN_KEY = 'myhabit_auth_token';

async function getStoredToken() {
    if (Platform.OS === 'web') {
        return AsyncStorage.getItem(TOKEN_KEY);
    }
    return SecureStore.getItemAsync(TOKEN_KEY);
}

async function saveStoredToken(token) {
    if (Platform.OS === 'web') {
        return AsyncStorage.setItem(TOKEN_KEY, token);
    }
    return SecureStore.setItemAsync(TOKEN_KEY, token);
}

async function removeStoredToken() {
    if (Platform.OS === 'web') {
        return AsyncStorage.removeItem(TOKEN_KEY);
    }
    return SecureStore.deleteItemAsync(TOKEN_KEY);
}

const AuthContext = createContext({
    user: null,
    token: null,
    isLoading: true,
    signIn: async () => {},
    signUp: async () => {},
    signOut: async () => {},
    refreshUser: async () => {},
    setUser: () => {},
});

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [token, setToken] = useState(null);
    const [isLoading, setIsLoading] = useState(true);

    const clearSession = useCallback(async () => {
        setAuthToken(null);
        setToken(null);
        setUser(null);
        try {
            await removeStoredToken();
        } catch {
            // Ignore cleanup failure
        }
    }, []);

    useEffect(() => {
        setUnauthorizedHandler(() => {
            clearSession();
        });
    }, [clearSession]);

    useEffect(() => {
        let mounted = true;
        async function restoreSession() {
            try {
                const storedToken = await getStoredToken();
                if (!storedToken) {
                    if (mounted) setIsLoading(false);
                    return;
                }
                setAuthToken(storedToken);
                const res = await authApi.me();
                if (mounted) {
                    setToken(storedToken);
                    setUser(res.user);
                }
            } catch {
                if (mounted) {
                    await clearSession();
                }
            } finally {
                if (mounted) setIsLoading(false);
            }
        }
        restoreSession();
        return () => {
            mounted = false;
        };
    }, [clearSession]);

    const signIn = async (email, password) => {
        const res = await authApi.login(email, password);
        await saveStoredToken(res.token);
        setAuthToken(res.token);
        setToken(res.token);
        setUser(res.user);
        return res.user;
    };

    const signUp = async (name, email, password, passwordConfirmation) => {
        const res = await authApi.register(name, email, password, passwordConfirmation);
        await saveStoredToken(res.token);
        setAuthToken(res.token);
        setToken(res.token);
        setUser(res.user);
        return res.user;
    };

    const signOut = async () => {
        try {
            await authApi.logout();
        } catch {
            // Even if network fails, clear local token
        }
        await clearSession();
    };

    const refreshUser = async () => {
        const res = await authApi.me();
        setUser(res.user);
        return res.user;
    };

    return (
        <AuthContext.Provider
            value={{
                user,
                token,
                isLoading,
                signIn,
                signUp,
                signOut,
                refreshUser,
                setUser,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    return useContext(AuthContext);
}
