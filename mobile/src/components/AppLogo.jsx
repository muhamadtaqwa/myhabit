import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SwatchBook } from 'lucide-react-native';
import { useTheme } from '../context/ThemeContext';

const SIZE_MAP = {
    sm: { box: 28, radius: 10, icon: 16, text: 14, gap: 8 },
    md: { box: 36, radius: 12, icon: 20, text: 17, gap: 10 },
    lg: { box: 48, radius: 16, icon: 26, text: 22, gap: 12 },
};

export function AppLogo({ size = 'md', showText = true, tagline = null }) {
    const { colors } = useTheme();
    const s = SIZE_MAP[size] || SIZE_MAP.md;

    return (
        <View style={[styles.row, { gap: s.gap }]}>
            <LinearGradient
                colors={['#2563eb', '#0ea5e9', '#38bdf8']}
                start={{ x: 0, y: 1 }}
                end={{ x: 1, y: 0 }}
                style={[styles.box, { width: s.box, height: s.box, borderRadius: s.radius }]}
            >
                <SwatchBook size={s.icon} color="#ffffff" strokeWidth={2.3} />
            </LinearGradient>

            {showText && (
                <View>
                    <Text style={[styles.brandText, { fontSize: s.text, color: colors.text }]}>
                        My<Text style={{ color: '#0ea5e9' }}>Habit</Text>
                    </Text>
                    {tagline ? (
                        <Text style={[styles.tagline, { color: colors.textMuted }]}>
                            {tagline}
                        </Text>
                    ) : null}
                </View>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    row: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    box: {
        alignItems: 'center',
        justifyContent: 'center',
        shadowColor: '#0ea5e9',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.25,
        shadowRadius: 8,
        elevation: 4,
    },
    brandText: {
        fontWeight: '900',
        letterSpacing: -0.5,
    },
    tagline: {
        fontSize: 11,
        fontWeight: '500',
        marginTop: 1,
    },
});
