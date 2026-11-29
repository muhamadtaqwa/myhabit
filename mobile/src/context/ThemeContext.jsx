import React, { createContext, useContext, useEffect, useState } from 'react';
import { useColorScheme } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { DARK_COLORS, LIGHT_COLORS } from '../constants/colors';

const THEME_STORAGE_KEY = 'myhabit_theme';

const ThemeContext = createContext({
    theme: 'light',
    isDark: false,
    colors: LIGHT_COLORS,
    toggleTheme: () => {},
});

export function ThemeProvider({ children }) {
    const systemScheme = useColorScheme();
    const [theme, setTheme] = useState(systemScheme === 'dark' ? 'dark' : 'light');

    useEffect(() => {
        AsyncStorage.getItem(THEME_STORAGE_KEY)
            .then((saved) => {
                if (saved === 'dark' || saved === 'light') {
                    setTheme(saved);
                }
            })
            .catch(() => {});
    }, []);

    const toggleTheme = async () => {
        const next = theme === 'dark' ? 'light' : 'dark';
        setTheme(next);
        try {
            await AsyncStorage.setItem(THEME_STORAGE_KEY, next);
        } catch {
            // Ignore storage errors
        }
    };

    const isDark = theme === 'dark';
    const colors = isDark ? DARK_COLORS : LIGHT_COLORS;

    return (
        <ThemeContext.Provider value={{ theme, isDark, colors, toggleTheme }}>
            {children}
        </ThemeContext.Provider>
    );
}

export function useTheme() {
    return useContext(ThemeContext);
}
