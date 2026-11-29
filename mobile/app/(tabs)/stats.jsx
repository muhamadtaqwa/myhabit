import React, { useCallback, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    RefreshControl,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from 'react-native';
import { useFocusEffect } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Award, BarChart3, CheckCircle, CheckSquare, Flame, Target } from 'lucide-react-native';
import { statsApi } from '../../src/api/endpoints';
import { useTheme } from '../../src/context/ThemeContext';
import { HabitIcon } from '../../src/utils/icons';

export default function StatsScreen() {
    const { colors } = useTheme();
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    const loadStats = useCallback(async (isRefresh = false) => {
        if (isRefresh) setRefreshing(true);
        try {
            const data = await statsApi.getAll();
            setStats(data);
        } catch (err) {
            Alert.alert('Gagal Memuat', err.message || 'Tidak dapat memuat statistik.');
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, []);

    useFocusEffect(
        useCallback(() => {
            loadStats();
        }, [loadStats])
    );

    const metrics = stats?.metrics || {};
    const weeklyMatrix = stats?.weeklyMatrix || [];
    const timeDistribution = stats?.timeDistribution || [];
    const habits = stats?.habits || [];

    return (
        <SafeAreaView edges={['top']} style={[styles.safe, { backgroundColor: colors.background }]}>
            <View style={styles.header}>
                <LinearGradient colors={['#2563eb', '#0ea5e9']} style={styles.headerIcon}>
                    <BarChart3 size={20} color="#ffffff" strokeWidth={2.4} />
                </LinearGradient>
                <View>
                    <Text style={[styles.title, { color: colors.text }]}>Statistik & Progres</Text>
                    <Text style={[styles.subtitle, { color: colors.textMuted }]}>
                        Ringkasan konsistensi kebiasaan dan tugas Anda
                    </Text>
                </View>
            </View>

            {loading ? (
                <View style={styles.center}>
                    <ActivityIndicator size="large" color={colors.primary} />
                </View>
            ) : (
                <ScrollView
                    contentContainerStyle={styles.scrollBody}
                    showsVerticalScrollIndicator={false}
                    refreshControl={
                        <RefreshControl
                            refreshing={refreshing}
                            onRefresh={() => loadStats(true)}
                            tintColor={colors.primary}
                        />
                    }
                >
                    {/* 4 Key Metrics */}
                    <View style={styles.metricsGrid}>
                        <MetricCard
                            label="Habit Aktif"
                            value={`${metrics.total_habits || 0}`}
                            icon={<Target size={16} color={colors.primary} />}
                            iconBg={colors.primaryLight}
                            colors={colors}
                        />
                        <MetricCard
                            label="Streak Tertinggi"
                            value={`${metrics.best_current_streak || 0} hari`}
                            icon={<Flame size={16} color={colors.amber} />}
                            iconBg={colors.amberSoft}
                            colors={colors}
                        />
                        <MetricCard
                            label="Rekor Terpanjang"
                            value={`${metrics.best_all_time_streak || 0} hari`}
                            icon={<Award size={16} color={colors.blue} />}
                            iconBg={colors.primaryLight}
                            colors={colors}
                        />
                        <MetricCard
                            label="30 Hari Terakhir"
                            value={`${metrics.overall_rate_30 || 0}%`}
                            icon={<CheckCircle size={16} color={colors.emerald} />}
                            iconBg={colors.emeraldSoft}
                            colors={colors}
                        />
                    </View>

                    {/* Weekly Bar Chart */}
                    <View
                        style={[
                            styles.card,
                            { backgroundColor: colors.surface, borderColor: colors.border },
                        ]}
                    >
                        <View style={styles.cardHeader}>
                            <Text style={[styles.cardTitle, { color: colors.text }]}>
                                Tren 7 Hari Terakhir
                            </Text>
                            <Text style={[styles.cardBadge, { color: colors.primary }]}>
                                Rata-rata {metrics.weekly_average || 0}%
                            </Text>
                        </View>

                        <View style={styles.barChartRow}>
                            {weeklyMatrix.map((day) => {
                                const heightPct = Math.max(8, day.percentage || 0);
                                return (
                                    <View key={day.date} style={styles.barCol}>
                                        <Text style={[styles.barPct, { color: colors.textMuted }]}>
                                            {day.percentage}%
                                        </Text>
                                        <View
                                            style={[
                                                styles.barTrack,
                                                { backgroundColor: colors.surfaceAlt },
                                            ]}
                                        >
                                            <LinearGradient
                                                colors={
                                                    day.is_today
                                                        ? ['#2563eb', '#0ea5e9']
                                                        : ['#38bdf8', '#0284c7']
                                                }
                                                style={[
                                                    styles.barFill,
                                                    { height: `${heightPct}%` },
                                                ]}
                                            />
                                        </View>
                                        <Text
                                            style={[
                                                styles.barDay,
                                                {
                                                    color: day.is_today
                                                        ? colors.primary
                                                        : colors.textMuted,
                                                    fontWeight: day.is_today ? '900' : '600',
                                                },
                                            ]}
                                        >
                                            {day.day_name}
                                        </Text>
                                    </View>
                                );
                            })}
                        </View>
                    </View>

                    {/* Time Distribution */}
                    {timeDistribution.length > 0 && (
                        <View
                            style={[
                                styles.card,
                                { backgroundColor: colors.surface, borderColor: colors.border },
                            ]}
                        >
                            <Text style={[styles.cardTitle, { color: colors.text, marginBottom: 10 }]}>
                                Distribusi Waktu Habit
                            </Text>
                            <View style={{ gap: 10 }}>
                                {timeDistribution.map((item) => (
                                    <View key={item.name}>
                                        <View style={styles.distHeader}>
                                            <Text style={[styles.distName, { color: colors.text }]}>
                                                {item.name}
                                            </Text>
                                            <Text style={[styles.distCount, { color: colors.textMuted }]}>
                                                {item.count} habit ({item.percentage}%)
                                            </Text>
                                        </View>
                                        <View
                                            style={[
                                                styles.distTrack,
                                                { backgroundColor: colors.surfaceAlt },
                                            ]}
                                        >
                                            <View
                                                style={[
                                                    styles.distFill,
                                                    {
                                                        width: `${Math.max(4, item.percentage)}%`,
                                                        backgroundColor: item.color || colors.primary,
                                                    },
                                                ]}
                                            />
                                        </View>
                                    </View>
                                ))}
                            </View>
                        </View>
                    )}

                    {/* Task Snapshot */}
                    {(metrics.tasks_total || 0) > 0 && (
                        <View
                            style={[
                                styles.card,
                                { backgroundColor: colors.surface, borderColor: colors.border },
                            ]}
                        >
                            <View style={styles.cardHeader}>
                                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                                    <CheckSquare size={16} color={colors.violet} />
                                    <Text style={[styles.cardTitle, { color: colors.text }]}>
                                        Progres Tugas
                                    </Text>
                                </View>
                                <Text style={[styles.cardBadge, { color: colors.violet }]}>
                                    {metrics.tasks_rate || 0}%
                                </Text>
                            </View>
                            <View
                                style={[
                                    styles.distTrack,
                                    { backgroundColor: colors.surfaceAlt, marginTop: 8 },
                                ]}
                            >
                                <View
                                    style={[
                                        styles.distFill,
                                        {
                                            width: `${metrics.tasks_rate || 0}%`,
                                            backgroundColor: colors.violet,
                                        },
                                    ]}
                                />
                            </View>
                            <Text style={{ fontSize: 12, color: colors.textMuted, marginTop: 8 }}>
                                Selesai: {metrics.tasks_completed} dari {metrics.tasks_total} tugas
                            </Text>
                        </View>
                    )}

                    {/* Detail Habits */}
                    <View style={{ gap: 8 }}>
                        <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>
                            Detail Per Kebiasaan
                        </Text>
                        {habits.length === 0 ? (
                            <View
                                style={[
                                    styles.card,
                                    { backgroundColor: colors.surface, borderColor: colors.border },
                                ]}
                            >
                                <Text style={{ color: colors.textMuted, fontSize: 12.5 }}>
                                    Belum ada habit aktif untuk ditampilkan.
                                </Text>
                            </View>
                        ) : (
                            habits.map((h) => (
                                <View
                                    key={h.id}
                                    style={[
                                        styles.habitRow,
                                        {
                                            backgroundColor: colors.surface,
                                            borderColor: colors.border,
                                        },
                                    ]}
                                >
                                    <View
                                        style={[
                                            styles.habitIcon,
                                            { backgroundColor: `${h.color || '#0284c7'}1D` },
                                        ]}
                                    >
                                        <HabitIcon
                                            name={h.icon}
                                            size={18}
                                            color={h.color || '#0284c7'}
                                        />
                                    </View>
                                    <View style={{ flex: 1 }}>
                                        <Text
                                            numberOfLines={1}
                                            style={{
                                                fontSize: 13.5,
                                                fontWeight: '700',
                                                color: colors.text,
                                            }}
                                        >
                                            {h.title}
                                        </Text>
                                        <Text
                                            style={{
                                                fontSize: 11.5,
                                                color: colors.textMuted,
                                                marginTop: 2,
                                            }}
                                        >
                                            Streak: {h.current_streak} • Rekor: {h.longest_streak} • Total:{' '}
                                            {h.total_completions}x
                                        </Text>
                                    </View>
                                    <View
                                        style={[
                                            styles.ratePill,
                                            { backgroundColor: colors.primaryLight },
                                        ]}
                                    >
                                        <Text
                                            style={{
                                                fontSize: 11.5,
                                                fontWeight: '800',
                                                color: colors.primary,
                                            }}
                                        >
                                            {h.success_rate_30}%
                                        </Text>
                                    </View>
                                </View>
                            ))
                        )}
                    </View>
                </ScrollView>
            )}
        </SafeAreaView>
    );
}

function MetricCard({ label, value, icon, iconBg, colors }) {
    return (
        <View
            style={[
                styles.metricCard,
                { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
        >
            <View style={styles.metricTop}>
                <Text style={[styles.metricLabel, { color: colors.textSecondary }]}>{label}</Text>
                <View style={[styles.metricIconBox, { backgroundColor: iconBg }]}>{icon}</View>
            </View>
            <Text style={[styles.metricValue, { color: colors.text }]}>{value}</Text>
        </View>
    );
}

const styles = StyleSheet.create({
    safe: { flex: 1 },
    center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
        paddingHorizontal: 16,
        paddingTop: 10,
        paddingBottom: 12,
    },
    headerIcon: {
        width: 40,
        height: 40,
        borderRadius: 14,
        alignItems: 'center',
        justifyContent: 'center',
    },
    title: { fontSize: 18, fontWeight: '900', letterSpacing: -0.4 },
    subtitle: { fontSize: 12, marginTop: 1 },
    scrollBody: { paddingHorizontal: 16, paddingBottom: 24, gap: 14 },
    metricsGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 10,
    },
    metricCard: {
        width: '48.5%',
        borderRadius: 18,
        borderWidth: 1,
        padding: 13,
    },
    metricTop: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 8,
    },
    metricLabel: { fontSize: 11.5, fontWeight: '700', flex: 1 },
    metricIconBox: {
        width: 28,
        height: 28,
        borderRadius: 10,
        alignItems: 'center',
        justifyContent: 'center',
    },
    metricValue: { fontSize: 19, fontWeight: '900' },
    card: {
        borderRadius: 20,
        borderWidth: 1,
        padding: 15,
    },
    cardHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    cardTitle: { fontSize: 14, fontWeight: '800' },
    cardBadge: { fontSize: 12, fontWeight: '800' },
    barChartRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-end',
        marginTop: 16,
        height: 130,
        gap: 6,
    },
    barCol: {
        flex: 1,
        alignItems: 'center',
        height: '100%',
    },
    barPct: { fontSize: 10, fontWeight: '700', marginBottom: 4 },
    barTrack: {
        flex: 1,
        width: 18,
        borderRadius: 999,
        justifyContent: 'flex-end',
        overflow: 'hidden',
    },
    barFill: {
        width: '100%',
        borderRadius: 999,
    },
    barDay: { fontSize: 11, marginTop: 6, textTransform: 'capitalize' },
    distHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 4,
    },
    distName: { fontSize: 12.5, fontWeight: '700' },
    distCount: { fontSize: 11.5, fontWeight: '600' },
    distTrack: {
        height: 8,
        borderRadius: 999,
        overflow: 'hidden',
    },
    distFill: {
        height: '100%',
        borderRadius: 999,
    },
    sectionTitle: { fontSize: 12.5, fontWeight: '800', paddingHorizontal: 2 },
    habitRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 11,
        padding: 12,
        borderRadius: 16,
        borderWidth: 1,
    },
    habitIcon: {
        width: 38,
        height: 38,
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center',
    },
    ratePill: {
        paddingHorizontal: 9,
        paddingVertical: 4,
        borderRadius: 10,
    },
});
