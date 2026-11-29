import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Calendar, TrendingUp } from 'lucide-react-native';
import { formatIndonesianDate } from '../utils/date';

export function HeroProgressCard({
    selectedDate,
    dailySummary = { total: 0, completed: 0, percentage: 0 },
}) {
    const formattedDate = formatIndonesianDate(selectedDate);
    const { total = 0, completed = 0, percentage = 0 } = dailySummary;

    const subtitle =
        total === 0
            ? 'Mulai buat habit pertama untuk melacak konsistensi.'
            : percentage === 100
              ? 'Luar biasa! Semua habit hari ini telah tuntas.'
              : 'Terus pertahankan ritme kebiasaan positif Anda.';

    return (
        <LinearGradient
            colors={['#2563eb', '#0284c7', '#0ea5e9']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.card}
        >
            <View style={styles.topRow}>
                <View style={styles.datePill}>
                    <Calendar size={13} color="#ffffff" strokeWidth={2.2} />
                    <Text style={styles.dateText}>{formattedDate}</Text>
                </View>
                <TrendingUp size={15} color="#e0f2fe" strokeWidth={2.3} />
            </View>

            <View style={styles.middleRow}>
                <View style={{ flex: 1, paddingRight: 12 }}>
                    <Text style={styles.headline}>
                        {total > 0 ? `${completed} dari ${total} Selesai` : 'Belum Ada Habit'}
                    </Text>
                    <Text style={styles.subtitle}>{subtitle}</Text>
                </View>

                <Text style={styles.percentage}>{percentage}%</Text>
            </View>

            <View style={styles.progressTrack}>
                <View style={[styles.progressFill, { width: `${Math.min(100, Math.max(0, percentage))}%` }]} />
            </View>
        </LinearGradient>
    );
}

const styles = StyleSheet.create({
    card: {
        borderRadius: 20,
        paddingHorizontal: 16,
        paddingVertical: 14,
        shadowColor: '#0284c7',
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.22,
        shadowRadius: 12,
        elevation: 5,
    },
    topRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 8,
    },
    datePill: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 999,
        backgroundColor: 'rgba(255,255,255,0.18)',
    },
    dateText: {
        color: '#ffffff',
        fontSize: 11,
        fontWeight: '600',
    },
    middleRow: {
        flexDirection: 'row',
        alignItems: 'flex-end',
        justifyContent: 'space-between',
    },
    headline: {
        color: '#ffffff',
        fontSize: 20,
        fontWeight: '900',
        letterSpacing: -0.4,
    },
    subtitle: {
        color: 'rgba(224,242,254,0.92)',
        fontSize: 11.5,
        fontWeight: '500',
        marginTop: 3,
    },
    percentage: {
        color: '#ffffff',
        fontSize: 24,
        fontWeight: '900',
        letterSpacing: -0.8,
    },
    progressTrack: {
        marginTop: 12,
        height: 8,
        borderRadius: 999,
        backgroundColor: 'rgba(0,0,0,0.2)',
        padding: 2,
        overflow: 'hidden',
    },
    progressFill: {
        height: '100%',
        borderRadius: 999,
        backgroundColor: '#ffffff',
    },
});
