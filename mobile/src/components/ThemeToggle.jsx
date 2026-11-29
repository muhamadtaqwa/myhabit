import React from 'react';
import { Pressable, StyleSheet } from 'react-native';
import { Moon, Sun } from 'lucide-react-native';
import { useTheme } from '../context/ThemeContext';

export function ThemeToggle() {
    const { isDark, colors, toggleTheme } = useTheme();

    return (
        <Pressable
            onPress={toggleTheme}
            accessibilityLabel="Ganti tema terang atau gelap"
            style={({ pressed }) => [
                styles.button,
                {
                    backgroundColor: colors.surface,
                    borderColor: colors.border,
                    opacity: pressed ? 0.75 : 1,
                },
            ]}
        >
            {isDark ? (
                <Sun size={18} color="#fbbf24" strokeWidth={2.2} />
            ) : (
                <Moon size={18} color={colors.textSecondary} strokeWidth={2.2} />
            )}
        </Pressable>
    );
}

const styles = StyleSheet.create({
    button: {
        width: 40,
        height: 40,
        borderRadius: 14,
        borderWidth: 1,
        alignItems: 'center',
        justifyContent: 'center',
    },
});
