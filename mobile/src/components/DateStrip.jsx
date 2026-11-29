import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '../context/ThemeContext';

export function DateStrip({ dateStrip = [], onSelectDate }) {
    const { colors } = useTheme();

    return (
        <View style={styles.container}>
            {dateStrip.map((item) => {
                const isSelected = Boolean(item.is_selected);
                const isAllDone = item.total > 0 && item.completed >= item.total;

                if (isSelected) {
                    return (
                        <Pressable
                            key={item.date}
                            onPress={() => onSelectDate(item.date)}
                            style={styles.itemWrapper}
                        >
                            <LinearGradient
                                colors={['#2563eb', '#0ea5e9']}
                                start={{ x: 0, y: 0 }}
                                end={{ x: 1, y: 1 }}
                                style={styles.selectedPill}
                            >
                                <Text style={styles.selectedDayName}>{item.day_name}</Text>
                                <Text style={styles.selectedDayNum}>{item.day_number}</Text>
                                <View
                                    style={[
                                        styles.dot,
                                        {
                                            backgroundColor: isAllDone
                                                ? '#6ee7b7'
                                                : item.is_today
                                                  ? '#ffffff'
                                                  : 'rgba(255,255,255,0.45)',
                                        },
                                    ]}
                                />
                            </LinearGradient>
                        </Pressable>
                    );
                }

                return (
                    <Pressable
                        key={item.date}
                        onPress={() => onSelectDate(item.date)}
                        style={({ pressed }) => [
                            styles.itemWrapper,
                            styles.pill,
                            {
                                backgroundColor: colors.surface,
                                borderColor: item.is_today ? colors.primary : colors.border,
                                opacity: pressed ? 0.75 : 1,
                            },
                        ]}
                    >
                        <Text style={[styles.dayName, { color: colors.textMuted }]}>
                            {item.day_name}
                        </Text>
                        <Text style={[styles.dayNum, { color: colors.text }]}>
                            {item.day_number}
                        </Text>
                        <View
                            style={[
                                styles.dot,
                                {
                                    backgroundColor: isAllDone
                                        ? colors.emerald
                                        : item.completed > 0
                                          ? colors.primary
                                          : colors.border,
                                },
                            ]}
                        />
                    </Pressable>
                );
            })}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        gap: 6,
    },
    itemWrapper: {
        flex: 1,
    },
    pill: {
        borderRadius: 14,
        borderWidth: 1,
        paddingVertical: 8,
        alignItems: 'center',
        justifyContent: 'center',
    },
    selectedPill: {
        borderRadius: 14,
        paddingVertical: 9,
        alignItems: 'center',
        justifyContent: 'center',
        shadowColor: '#0284c7',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.25,
        shadowRadius: 8,
        elevation: 4,
    },
    dayName: {
        fontSize: 10.5,
        fontWeight: '600',
        textTransform: 'capitalize',
    },
    dayNum: {
        fontSize: 15,
        fontWeight: '800',
        marginTop: 2,
    },
    selectedDayName: {
        fontSize: 10.5,
        fontWeight: '700',
        color: '#e0f2fe',
        textTransform: 'capitalize',
    },
    selectedDayNum: {
        fontSize: 15,
        fontWeight: '900',
        color: '#ffffff',
        marginTop: 2,
    },
    dot: {
        width: 5,
        height: 5,
        borderRadius: 999,
        marginTop: 4,
    },
});
