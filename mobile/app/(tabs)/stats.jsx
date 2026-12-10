import React, { useCallback, useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    Pressable,
    RefreshControl,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from 'react-native';
import { useFocusEffect } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Circle } from 'react-native-svg';
import { Award, BarChart3, CalendarDays, CheckCircle, CheckSquare, Flame, Target, Wallet } from 'lucide-react-native';
import { statsApi } from '../../src/api/endpoints';
import { useTheme } from '../../src/context/ThemeContext';
import { formatRupiah } from '../../src/utils/currency';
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
    const finance = stats?.finance || {};
    const monthlyTrend = finance.monthly_trend || [];
    const maxFinanceBar = Math.max(
        1,
        ...monthlyTrend.flatMap((m) => [m.income || 0, m.expense || 0])
    );
    const hasFinanceData =
        (finance.total_count || 0) > 0 ||
        (finance.balance || 0) !== 0 ||
        monthlyTrend.some((m) => (m.income || 0) > 0 || (m.expense || 0) > 0);
    const weeklyMatrix = stats?.weeklyMatrix || [];
    const heatmap30 = stats?.heatmap30 || [];
    const [selectedHeatIdx, setSelectedHeatIdx] = useState(0);
    useEffect(() => {
        if (heatmap30.length > 0) {
            const idx = heatmap30.findIndex((d) => d.is_today);
            setSelectedHeatIdx(idx >= 0 ? idx : heatmap30.length - 1);
        }
    }, [stats]);
    const activeHeatDay = heatmap30[selectedHeatIdx] || heatmap30[heatmap30.length - 1] || null;
    const timeDistribution = stats?.timeDistribution || [];
    const habits = stats?.habits || [];

    // Task Donut Geometry
    const taskTotal = metrics.tasks_total || 0;
    const taskCompleted = metrics.tasks_completed || 0;
    const taskHigh = metrics.tasks_high || 0;
    const taskMed = metrics.tasks_medium || 0;
    const taskLow = metrics.tasks_low || 0;
    const taskSegments = [
        { key: 'done', count: taskCompleted, color: colors.emerald },
        { key: 'high', count: taskHigh, color: colors.rose },
        { key: 'med', count: taskMed, color: colors.amber },
        { key: 'low', count: taskLow, color: colors.primary },
    ].filter((s) => s.count > 0);
    const taskDonutSize = 84;
    const taskStroke = 10;
    const taskRadius = (taskDonutSize - taskStroke) / 2;
    const taskCirc = 2 * Math.PI * taskRadius;

    // Finance Ring Gauge Geometry
    const monthIncome = finance.month_income || 0;
    const monthExpense = finance.month_expense || 0;
    const spentPct =
        monthIncome > 0
            ? Math.min(100, Math.round((monthExpense / monthIncome) * 100))
            : monthExpense > 0
              ? 100
              : 0;
    const finRingSize = 84;
    const finRingStroke = 10;
    const finRadius = (finRingSize - finRingStroke) / 2;
    const finCirc = 2 * Math.PI * finRadius;
    const finExpenseDash = (spentPct / 100) * finCirc;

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

                    {/* 30-Day Habit Consistency Heatmap */}
                    {heatmap30.length > 0 && (
                        <View
                            style={[
                                styles.card,
                                { backgroundColor: colors.surface, borderColor: colors.border },
                            ]}
                        >
                            <View style={styles.cardHeader}>
                                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 7 }}>
                                    <CalendarDays size={15} color={colors.emerald} />
                                    <Text style={[styles.cardTitle, { color: colors.text }]}>
                                        Heatmap 30 Hari
                                    </Text>
                                </View>
                                {activeHeatDay && (
                                    <Text style={{ fontSize: 11, fontWeight: '700', color: colors.primary }}>
                                        {activeHeatDay.label} • {activeHeatDay.completed}/{activeHeatDay.total} (
                                        {activeHeatDay.percentage}%)
                                    </Text>
                                )}
                            </View>
                            <View style={styles.heatmapGrid}>
                                {heatmap30.map((day, idx) => {
                                    const bg =
                                        day.total === 0 || day.percentage <= 0
                                            ? colors.surfaceAlt
                                            : day.percentage < 40
                                              ? '#bae6fd'
                                              : day.percentage < 80
                                                ? '#38bdf8'
                                                : day.percentage < 100
                                                  ? '#2563eb'
                                                  : colors.emerald;
                                    const txtColor =
                                        day.total === 0 || day.percentage <= 0
                                            ? colors.textMuted
                                            : day.percentage < 40
                                              ? '#075985'
                                              : '#ffffff';
                                    const selected = idx === selectedHeatIdx;
                                    return (
                                        <Pressable
                                            key={day.date}
                                            onPress={() => setSelectedHeatIdx(idx)}
                                            style={[
                                                styles.heatCell,
                                                {
                                                    backgroundColor: bg,
                                                    borderColor: selected
                                                        ? colors.text
                                                        : day.is_today
                                                          ? colors.primary
                                                          : 'transparent',
                                                    borderWidth: selected ? 1.5 : day.is_today ? 1 : 0,
                                                },
                                            ]}
                                        >
                                            <Text style={{ fontSize: 9.5, fontWeight: '800', color: txtColor }}>
                                                {day.day_number}
                                            </Text>
                                        </Pressable>
                                    );
                                })}
                            </View>
                        </View>
                    )}

                    {/* Task Snapshot with Donut Diagram */}
                    {(metrics.tasks_total || 0) > 0 && (() => {
                        let acc = 0;
                        return (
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
                                            Progres & Diagram Tugas
                                        </Text>
                                    </View>
                                    <Text style={[styles.cardBadge, { color: colors.violet }]}>
                                        {metrics.tasks_rate || 0}%
                                    </Text>
                                </View>

                                <View style={styles.taskDonutRow}>
                                    <View style={{ width: taskDonutSize, height: taskDonutSize, alignItems: 'center', justifyContent: 'center' }}>
                                        <Svg
                                            width={taskDonutSize}
                                            height={taskDonutSize}
                                            style={{ transform: [{ rotate: '-90deg' }] }}
                                        >
                                            <Circle
                                                cx={taskDonutSize / 2}
                                                cy={taskDonutSize / 2}
                                                r={taskRadius}
                                                fill="transparent"
                                                stroke={colors.surfaceAlt}
                                                strokeWidth={taskStroke}
                                            />
                                            {taskSegments.map((seg) => {
                                                const ratio = seg.count / Math.max(1, taskTotal);
                                                const dash = `${ratio * taskCirc} ${taskCirc}`;
                                                const offset = -(acc * taskCirc);
                                                acc += ratio;
                                                return (
                                                    <Circle
                                                        key={seg.key}
                                                        cx={taskDonutSize / 2}
                                                        cy={taskDonutSize / 2}
                                                        r={taskRadius}
                                                        fill="transparent"
                                                        stroke={seg.color}
                                                        strokeWidth={taskStroke}
                                                        strokeDasharray={dash}
                                                        strokeDashoffset={offset}
                                                    />
                                                );
                                            })}
                                        </Svg>
                                        <View style={StyleSheet.absoluteFill} pointerEvents="none">
                                            <View style={styles.donutCenter}>
                                                <Text style={{ fontSize: 14, fontWeight: '900', color: colors.text }}>
                                                    {metrics.tasks_rate || 0}%
                                                </Text>
                                                <Text style={{ fontSize: 8.5, fontWeight: '700', color: colors.textMuted }}>
                                                    Selesai
                                                </Text>
                                            </View>
                                        </View>
                                    </View>

                                    <View style={styles.taskBreakdownGrid}>
                                        <View
                                            style={[
                                                styles.taskPill,
                                                {
                                                    backgroundColor: colors.emeraldSoft,
                                                    borderColor: colors.borderLight,
                                                },
                                            ]}
                                        >
                                            <Text style={[styles.taskPillLabel, { color: colors.emerald }]}>
                                                Selesai: {taskCompleted}
                                            </Text>
                                        </View>
                                        <View
                                            style={[
                                                styles.taskPill,
                                                {
                                                    backgroundColor: colors.roseSoft,
                                                    borderColor: colors.borderLight,
                                                },
                                            ]}
                                        >
                                            <Text style={[styles.taskPillLabel, { color: colors.rose }]}>
                                                Terlewat: {metrics.tasks_overdue || 0}
                                            </Text>
                                        </View>
                                        <View
                                            style={[
                                                styles.taskPill,
                                                {
                                                    backgroundColor: colors.surfaceAlt,
                                                    borderColor: colors.border,
                                                },
                                            ]}
                                        >
                                            <Text style={[styles.taskPillLabel, { color: colors.rose }]}>
                                                Tinggi: {taskHigh}
                                            </Text>
                                        </View>
                                        <View
                                            style={[
                                                styles.taskPill,
                                                {
                                                    backgroundColor: colors.surfaceAlt,
                                                    borderColor: colors.border,
                                                },
                                            ]}
                                        >
                                            <Text style={[styles.taskPillLabel, { color: colors.amber }]}>
                                                Sedang: {taskMed}
                                            </Text>
                                        </View>
                                        <View
                                            style={[
                                                styles.taskPill,
                                                {
                                                    backgroundColor: colors.surfaceAlt,
                                                    borderColor: colors.border,
                                                },
                                            ]}
                                        >
                                            <Text style={[styles.taskPillLabel, { color: colors.primary }]}>
                                                Rendah: {taskLow}
                                            </Text>
                                        </View>
                                    </View>
                                </View>
                            </View>
                        );
                    })()}

                    {/* Finance Snapshot + Ring Gauge + 6-Month Trend */}
                    <View
                        style={[
                            styles.card,
                            { backgroundColor: colors.surface, borderColor: colors.border },
                        ]}
                    >
                        <View style={styles.cardHeader}>
                            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                                <Wallet size={16} color={colors.emerald} />
                                <Text style={[styles.cardTitle, { color: colors.text }]}>
                                    Statistik Keuangan
                                </Text>
                            </View>
                            {monthIncome > 0 ? (
                                <Text style={[styles.cardBadge, { color: colors.emerald }]}>
                                    Hemat {finance.saving_rate || 0}%
                                </Text>
                            ) : finance.month_label ? (
                                <Text
                                    style={{
                                        fontSize: 11,
                                        fontWeight: '700',
                                        color: colors.textMuted,
                                        textTransform: 'capitalize',
                                    }}
                                >
                                    {finance.month_label}
                                </Text>
                            ) : null}
                        </View>

                        <View style={styles.financeTopRow}>
                            <View style={{ width: finRingSize, height: finRingSize, alignItems: 'center', justifyContent: 'center' }}>
                                <Svg
                                    width={finRingSize}
                                    height={finRingSize}
                                    style={{ transform: [{ rotate: '-90deg' }] }}
                                >
                                    <Circle
                                        cx={finRingSize / 2}
                                        cy={finRingSize / 2}
                                        r={finRadius}
                                        fill="transparent"
                                        stroke={monthIncome > 0 ? colors.emerald : colors.surfaceAlt}
                                        strokeWidth={finRingStroke}
                                    />
                                    {spentPct > 0 && (
                                        <Circle
                                            cx={finRingSize / 2}
                                            cy={finRingSize / 2}
                                            r={finRadius}
                                            fill="transparent"
                                            stroke={colors.rose}
                                            strokeWidth={finRingStroke}
                                            strokeDasharray={`${finExpenseDash} ${finCirc}`}
                                            strokeLinecap="round"
                                        />
                                    )}
                                </Svg>
                                <View style={StyleSheet.absoluteFill} pointerEvents="none">
                                    <View style={styles.donutCenter}>
                                        <Text style={{ fontSize: 13, fontWeight: '900', color: colors.text }}>
                                            {spentPct}%
                                        </Text>
                                        <Text style={{ fontSize: 8.5, fontWeight: '700', color: colors.textMuted }}>
                                            Keluar
                                        </Text>
                                    </View>
                                </View>
                            </View>

                            <View style={styles.financeRowsCol}>
                                <View
                                    style={[
                                        styles.financeRowItem,
                                        {
                                            backgroundColor: colors.surfaceAlt,
                                            borderColor: colors.border,
                                        },
                                    ]}
                                >
                                    <Text style={[styles.financeMiniLabel, { color: colors.textMuted }]}>
                                        Saldo Total
                                    </Text>
                                    <Text
                                        numberOfLines={1}
                                        style={[styles.financeRowVal, { color: colors.text }]}
                                    >
                                        {formatRupiah(finance.balance || 0)}
                                    </Text>
                                </View>
                                <View
                                    style={[
                                        styles.financeRowItem,
                                        {
                                            backgroundColor: colors.emeraldSoft,
                                            borderColor: colors.borderLight,
                                        },
                                    ]}
                                >
                                    <Text
                                        style={[styles.financeMiniLabel, { color: colors.emerald }]}
                                    >
                                        Pemasukan
                                    </Text>
                                    <Text
                                        numberOfLines={1}
                                        style={[styles.financeRowVal, { color: colors.emerald }]}
                                    >
                                        {formatRupiah(monthIncome)}
                                    </Text>
                                </View>
                                <View
                                    style={[
                                        styles.financeRowItem,
                                        {
                                            backgroundColor: colors.roseSoft,
                                            borderColor: colors.borderLight,
                                        },
                                    ]}
                                >
                                    <Text style={[styles.financeMiniLabel, { color: colors.rose }]}>
                                        Pengeluaran
                                    </Text>
                                    <Text
                                        numberOfLines={1}
                                        style={[styles.financeRowVal, { color: colors.rose }]}
                                    >
                                        {formatRupiah(monthExpense)}
                                    </Text>
                                </View>
                            </View>
                        </View>

                        {!hasFinanceData ? (
                            <Text style={{ fontSize: 12, color: colors.textMuted, marginTop: 10 }}>
                                Belum ada transaksi keuangan untuk ditampilkan.
                            </Text>
                        ) : (
                            <>
                                <View style={styles.financeBarRow}>
                                    {monthlyTrend.map((m) => {
                                        const incH =
                                            m.income > 0
                                                ? Math.max(8, Math.round((m.income / maxFinanceBar) * 100))
                                                : 4;
                                        const expH =
                                            m.expense > 0
                                                ? Math.max(8, Math.round((m.expense / maxFinanceBar) * 100))
                                                : 4;
                                        return (
                                            <View key={m.month} style={styles.financeBarCol}>
                                                <View style={styles.financeBarsPair}>
                                                    <View
                                                        style={[
                                                            styles.financeBar,
                                                            {
                                                                height: `${incH}%`,
                                                                backgroundColor:
                                                                    m.income > 0
                                                                        ? colors.emerald
                                                                        : colors.border,
                                                            },
                                                        ]}
                                                    />
                                                    <View
                                                        style={[
                                                            styles.financeBar,
                                                            {
                                                                height: `${expH}%`,
                                                                backgroundColor:
                                                                    m.expense > 0
                                                                        ? colors.rose
                                                                        : colors.border,
                                                            },
                                                        ]}
                                                    />
                                                </View>
                                                <Text
                                                    style={[
                                                        styles.barDay,
                                                        { color: colors.textMuted },
                                                    ]}
                                                >
                                                    {m.label}
                                                </Text>
                                            </View>
                                        );
                                    })}
                                </View>
                                <View style={styles.financeLegendRow}>
                                    <View style={styles.legendItem}>
                                        <View
                                            style={[
                                                styles.legendDot,
                                                { backgroundColor: colors.emerald },
                                            ]}
                                        />
                                        <Text style={{ fontSize: 10.5, color: colors.textMuted }}>
                                            Pemasukan
                                        </Text>
                                    </View>
                                    <View style={styles.legendItem}>
                                        <View
                                            style={[
                                                styles.legendDot,
                                                { backgroundColor: colors.rose },
                                            ]}
                                        />
                                        <Text style={{ fontSize: 10.5, color: colors.textMuted }}>
                                            Pengeluaran
                                        </Text>
                                    </View>
                                </View>
                            </>
                        )}
                    </View>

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
    taskBreakdownRow: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 6,
        marginTop: 10,
    },
    heatmapGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 5,
        marginTop: 12,
    },
    heatCell: {
        width: '8.5%',
        aspectRatio: 1,
        borderRadius: 7,
        alignItems: 'center',
        justifyContent: 'center',
    },
    taskDonutRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        marginTop: 12,
    },
    donutCenter: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
    },
    taskBreakdownGrid: {
        flex: 1,
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 6,
    },
    financeTopRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
        marginTop: 10,
    },
    taskPill: {
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 8,
        borderWidth: 1,
    },
    taskPillLabel: {
        fontSize: 11,
        fontWeight: '700',
    },
    financeRowsCol: {
        flex: 1,
        gap: 6,
    },
    financeRowItem: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        borderRadius: 11,
        borderWidth: 1,
        paddingHorizontal: 10,
        paddingVertical: 7,
        gap: 8,
    },
    financeMiniLabel: {
        fontSize: 11,
        fontWeight: '700',
    },
    financeRowVal: {
        fontSize: 12,
        fontWeight: '900',
        flexShrink: 1,
    },
    financeBarRow: {
        flexDirection: 'row',
        alignItems: 'flex-end',
        justifyContent: 'space-between',
        height: 86,
        marginTop: 12,
        gap: 6,
    },
    financeBarCol: {
        flex: 1,
        height: '100%',
        alignItems: 'center',
        justifyContent: 'flex-end',
    },
    financeBarsPair: {
        flex: 1,
        width: '100%',
        flexDirection: 'row',
        alignItems: 'flex-end',
        justifyContent: 'center',
        gap: 3,
    },
    financeBar: {
        width: 8,
        borderTopLeftRadius: 4,
        borderTopRightRadius: 4,
    },
    financeLegendRow: {
        flexDirection: 'row',
        justifyContent: 'flex-end',
        gap: 12,
        marginTop: 8,
    },
    legendItem: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
    },
    legendDot: {
        width: 7,
        height: 7,
        borderRadius: 999,
    },
});
