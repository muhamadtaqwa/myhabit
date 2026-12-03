import React, { useCallback, useRef, useState } from 'react';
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
import { useFocusEffect, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import {
    CheckCircle2,
    Clock,
    Moon,
    Plus,
    SlidersHorizontal,
    Sparkles,
    Sun,
    SunMedium,
} from 'lucide-react-native';
import { habitApi } from '../../src/api/endpoints';
import { useAuth } from '../../src/context/AuthContext';
import { useTheme } from '../../src/context/ThemeContext';
import { getTodayDateString } from '../../src/utils/date';
import { HeroProgressCard } from '../../src/components/HeroProgressCard';
import { DateStrip } from '../../src/components/DateStrip';
import { HabitCard } from '../../src/components/HabitCard';
import { HabitFormModal } from '../../src/components/HabitFormModal';
import { ThemeToggle } from '../../src/components/ThemeToggle';

const TIME_CHIPS = [
    { id: 'all', label: 'Semua', icon: Clock },
    { id: 'morning', label: 'Pagi', icon: Sun },
    { id: 'afternoon', label: 'Siang', icon: SunMedium },
    { id: 'evening', label: 'Malam', icon: Moon },
];

export default function TodayScreen() {
    const router = useRouter();
    const { user } = useAuth();
    const { colors } = useTheme();

    const [selectedDate, setSelectedDate] = useState(getTodayDateString());
    const selectedDateRef = useRef(selectedDate);
    selectedDateRef.current = selectedDate;

    const [habits, setHabits] = useState([]);
    const [dateStrip, setDateStrip] = useState([]);
    const [dailySummary, setDailySummary] = useState({ total: 0, completed: 0, percentage: 0 });

    const [timeFilter, setTimeFilter] = useState('all');
    const [statusFilter, setStatusFilter] = useState('all');
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    const [modalVisible, setModalVisible] = useState(false);
    const [editingHabit, setEditingHabit] = useState(null);

    const loadToday = useCallback(async (dateToLoad, isRefresh = false) => {
        const targetDate = dateToLoad || selectedDateRef.current;
        if (isRefresh) setRefreshing(true);
        try {
            const data = await habitApi.getToday(targetDate);
            setHabits(data.habits || []);
            setDateStrip(data.dateStrip || []);
            setDailySummary(data.dailySummary || { total: 0, completed: 0, percentage: 0 });
            if (data.selectedDate) {
                selectedDateRef.current = data.selectedDate;
                setSelectedDate(data.selectedDate);
            }
        } catch (err) {
            Alert.alert('Gagal Memuat', err.message || 'Tidak dapat memuat data hari ini.');
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, []);

    useFocusEffect(
        useCallback(() => {
            loadToday(selectedDateRef.current);
        }, [loadToday])
    );

    const handleSelectDate = (dateStr) => {
        if (dateStr === selectedDate) return;
        selectedDateRef.current = dateStr;
        setSelectedDate(dateStr);
        loadToday(dateStr);
    };

    const handleToggleHabit = async (habit) => {
        const nextCompleted = !habit.is_completed;
        const delta = nextCompleted ? 1 : -1;

        // Optimistic update for snappy native responsiveness
        setHabits((prev) =>
            prev.map((h) =>
                h.id === habit.id
                    ? {
                          ...h,
                          is_completed: nextCompleted,
                          current_streak: Math.max(0, (h.current_streak || 0) + delta),
                      }
                    : h
            )
        );
        setDailySummary((prev) => {
            const total = prev.total || habits.length;
            const completed = Math.max(0, Math.min(total, (prev.completed || 0) + delta));
            const percentage = total > 0 ? Math.round((completed / total) * 100) : 0;
            return { ...prev, total, completed, percentage };
        });

        try {
            await habitApi.toggle(habit.id, selectedDate);
            loadToday(selectedDate);
        } catch (err) {
            // Rollback on failure
            loadToday(selectedDate);
            Alert.alert('Gagal', err.message || 'Gagal memperbarui status habit.');
        }
    };

    const handleSaveHabit = async (payload, habitId) => {
        if (habitId) {
            await habitApi.update(habitId, payload);
        } else {
            await habitApi.create(payload);
        }
        await loadToday(selectedDate);
    };

    const handleArchiveHabit = async (habit) => {
        try {
            await habitApi.archive(habit.id);
            await loadToday(selectedDate);
        } catch (err) {
            Alert.alert('Gagal', err.message || 'Gagal mengarsipkan habit.');
        }
    };

    const handleDeleteHabit = async (habit) => {
        try {
            await habitApi.remove(habit.id);
            await loadToday(selectedDate);
        } catch (err) {
            Alert.alert('Gagal', err.message || 'Gagal menghapus habit.');
        }
    };

    const filteredByTime = habits.filter((h) =>
        timeFilter === 'all' ? true : h.time_of_day === timeFilter
    );
    const pendingHabits = filteredByTime.filter((h) => !h.is_completed);
    const completedHabits = filteredByTime.filter((h) => h.is_completed);
    const totalPending = habits.filter((h) => !h.is_completed).length;
    const totalCompleted = habits.filter((h) => h.is_completed).length;

    return (
        <SafeAreaView edges={['top']} style={[styles.safe, { backgroundColor: colors.background }]}>
            <View style={[styles.header, { borderBottomColor: colors.borderLight }]}>
                <View style={{ flex: 1 }}>
                    <Text style={[styles.greeting, { color: colors.text }]} numberOfLines={1}>
                        Halo, {user?.name || 'Pengguna'}
                    </Text>
                    <Text style={[styles.subtitle, { color: colors.textMuted }]}>
                        Pantau konsistensi kebiasaan harian Anda.
                    </Text>
                </View>

                <View style={styles.headerActions}>
                    <Pressable
                        onPress={() => router.push('/(tabs)/habits')}
                        accessibilityLabel="Kelola Kebiasaan"
                        style={({ pressed }) => [
                            {
                                width: 40,
                                height: 40,
                                borderRadius: 14,
                                borderWidth: 1,
                                alignItems: 'center',
                                justifyContent: 'center',
                                backgroundColor: colors.surface,
                                borderColor: colors.border,
                                opacity: pressed ? 0.75 : 1,
                            },
                        ]}
                    >
                        <SlidersHorizontal size={18} color={colors.textSecondary} strokeWidth={2.2} />
                    </Pressable>
                    <ThemeToggle />
                    <Pressable
                        onPress={() => {
                            setEditingHabit(null);
                            setModalVisible(true);
                        }}
                        accessibilityLabel="Tambah Habit Baru"
                    >
                        <LinearGradient
                            colors={['#2563eb', '#0ea5e9']}
                            style={styles.addBtn}
                        >
                            <Plus size={20} color="#ffffff" strokeWidth={2.6} />
                        </LinearGradient>
                    </Pressable>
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
                            onRefresh={() => loadToday(selectedDate, true)}
                            tintColor={colors.primary}
                        />
                    }
                >
                    <HeroProgressCard selectedDate={selectedDate} dailySummary={dailySummary} />

                    <DateStrip dateStrip={dateStrip} onSelectDate={handleSelectDate} />

                    {/* Quick Glance: Belum vs Selesai */}
                    <View style={styles.glanceGrid}>
                        <Pressable
                            onPress={() =>
                                setStatusFilter(statusFilter === 'pending' ? 'all' : 'pending')
                            }
                            style={[
                                styles.glanceCard,
                                {
                                    backgroundColor:
                                        statusFilter === 'pending' ? colors.primary : colors.surface,
                                    borderColor:
                                        statusFilter === 'pending' ? colors.primary : colors.border,
                                },
                            ]}
                        >
                            <View>
                                <Text
                                    style={[
                                        styles.glanceLabel,
                                        {
                                            color:
                                                statusFilter === 'pending'
                                                    ? '#e0f2fe'
                                                    : colors.textMuted,
                                        },
                                    ]}
                                >
                                    Belum
                                </Text>
                                <Text
                                    style={[
                                        styles.glanceValue,
                                        {
                                            color:
                                                statusFilter === 'pending'
                                                    ? '#ffffff'
                                                    : colors.text,
                                        },
                                    ]}
                                >
                                    {totalPending}{' '}
                                    <Text style={styles.glanceUnit}>habit</Text>
                                </Text>
                            </View>
                            <View
                                style={[
                                    styles.glanceIconBox,
                                    {
                                        backgroundColor:
                                            statusFilter === 'pending'
                                                ? 'rgba(255,255,255,0.2)'
                                                : colors.surfaceAlt,
                                    },
                                ]}
                            >
                                <Clock
                                    size={16}
                                    color={
                                        statusFilter === 'pending' ? '#ffffff' : colors.textMuted
                                    }
                                />
                            </View>
                        </Pressable>

                        <Pressable
                            onPress={() =>
                                setStatusFilter(statusFilter === 'completed' ? 'all' : 'completed')
                            }
                            style={[
                                styles.glanceCard,
                                {
                                    backgroundColor:
                                        statusFilter === 'completed'
                                            ? colors.emerald
                                            : colors.surface,
                                    borderColor:
                                        statusFilter === 'completed'
                                            ? colors.emerald
                                            : colors.border,
                                },
                            ]}
                        >
                            <View>
                                <Text
                                    style={[
                                        styles.glanceLabel,
                                        {
                                            color:
                                                statusFilter === 'completed'
                                                    ? '#d1fae5'
                                                    : colors.emerald,
                                        },
                                    ]}
                                >
                                    Selesai
                                </Text>
                                <Text
                                    style={[
                                        styles.glanceValue,
                                        {
                                            color:
                                                statusFilter === 'completed'
                                                    ? '#ffffff'
                                                    : colors.text,
                                        },
                                    ]}
                                >
                                    {totalCompleted}{' '}
                                    <Text style={styles.glanceUnit}>habit</Text>
                                </Text>
                            </View>
                            <View
                                style={[
                                    styles.glanceIconBox,
                                    {
                                        backgroundColor:
                                            statusFilter === 'completed'
                                                ? 'rgba(255,255,255,0.2)'
                                                : colors.emeraldSoft,
                                    },
                                ]}
                            >
                                <CheckCircle2
                                    size={16}
                                    color={
                                        statusFilter === 'completed' ? '#ffffff' : colors.emerald
                                    }
                                />
                            </View>
                        </Pressable>
                    </View>

                    {/* Time Filter Chips */}
                    <ScrollView
                        horizontal
                        showsHorizontalScrollIndicator={false}
                        contentContainerStyle={styles.chipsRow}
                    >
                        {TIME_CHIPS.map((chip) => {
                            const active = timeFilter === chip.id;
                            const IconComp = chip.icon;
                            return (
                                <Pressable
                                    key={chip.id}
                                    onPress={() => setTimeFilter(chip.id)}
                                    style={[
                                        styles.chip,
                                        {
                                            backgroundColor: active
                                                ? colors.primary
                                                : colors.surface,
                                            borderColor: active ? colors.primary : colors.border,
                                        },
                                    ]}
                                >
                                    <IconComp
                                        size={13}
                                        color={active ? '#ffffff' : colors.primary}
                                    />
                                    <Text
                                        style={{
                                            fontSize: 12,
                                            fontWeight: '700',
                                            color: active ? '#ffffff' : colors.textSecondary,
                                        }}
                                    >
                                        {chip.label}
                                    </Text>
                                </Pressable>
                            );
                        })}
                    </ScrollView>

                    {/* Habit Lists / Empty States */}
                    {habits.length === 0 ? (
                        <View
                            style={[
                                styles.emptyCard,
                                { backgroundColor: colors.surface, borderColor: colors.border },
                            ]}
                        >
                            <View
                                style={[styles.emptyIcon, { backgroundColor: colors.primaryLight }]}
                            >
                                <Sparkles size={26} color={colors.primary} />
                            </View>
                            <Text style={[styles.emptyTitle, { color: colors.text }]}>
                                Belum Ada Kebiasaan
                            </Text>
                            <Text style={[styles.emptyDesc, { color: colors.textMuted }]}>
                                Mulai langkah kecil hari ini dengan menambahkan habit harian
                                pertama Anda.
                            </Text>
                            <Pressable
                                onPress={() => {
                                    setEditingHabit(null);
                                    setModalVisible(true);
                                }}
                                style={{ marginTop: 14 }}
                            >
                                <LinearGradient
                                    colors={['#2563eb', '#0ea5e9']}
                                    style={styles.emptyBtn}
                                >
                                    <Plus size={16} color="#ffffff" />
                                    <Text style={styles.emptyBtnText}>
                                        Tambah Kebiasaan Pertama
                                    </Text>
                                </LinearGradient>
                            </Pressable>
                        </View>
                    ) : (
                        <View style={styles.sectionsWrap}>
                            {(statusFilter === 'all' || statusFilter === 'pending') &&
                                pendingHabits.length > 0 && (
                                    <View style={styles.section}>
                                        <Text
                                            style={[
                                                styles.sectionTitle,
                                                { color: colors.textSecondary },
                                            ]}
                                        >
                                            Belum ({pendingHabits.length})
                                        </Text>
                                        {pendingHabits.map((habit) => (
                                            <HabitCard
                                                key={habit.id}
                                                habit={habit}
                                                onToggle={handleToggleHabit}
                                                onEdit={(item) => {
                                                    setEditingHabit(item);
                                                    setModalVisible(true);
                                                }}
                                                onArchive={handleArchiveHabit}
                                                onDelete={handleDeleteHabit}
                                            />
                                        ))}
                                    </View>
                                )}

                            {(statusFilter === 'all' || statusFilter === 'completed') &&
                                completedHabits.length > 0 && (
                                    <View style={styles.section}>
                                        <Text
                                            style={[
                                                styles.sectionTitle,
                                                { color: colors.emerald },
                                            ]}
                                        >
                                            Selesai ({completedHabits.length})
                                        </Text>
                                        {completedHabits.map((habit) => (
                                            <HabitCard
                                                key={habit.id}
                                                habit={habit}
                                                onToggle={handleToggleHabit}
                                                onEdit={(item) => {
                                                    setEditingHabit(item);
                                                    setModalVisible(true);
                                                }}
                                                onArchive={handleArchiveHabit}
                                                onDelete={handleDeleteHabit}
                                            />
                                        ))}
                                    </View>
                                )}

                            {pendingHabits.length === 0 && completedHabits.length === 0 && (
                                <View
                                    style={[
                                        styles.emptyCard,
                                        {
                                            backgroundColor: colors.surface,
                                            borderColor: colors.border,
                                        },
                                    ]}
                                >
                                    <Text style={[styles.emptyTitle, { color: colors.text }]}>
                                        Tidak ada habit pada filter ini
                                    </Text>
                                    <Text style={[styles.emptyDesc, { color: colors.textMuted }]}>
                                        Coba ganti filter waktu atau status di atas.
                                    </Text>
                                </View>
                            )}
                        </View>
                    )}
                </ScrollView>
            )}

            <HabitFormModal
                visible={modalVisible}
                habit={editingHabit}
                onClose={() => setModalVisible(false)}
                onSave={handleSaveHabit}
            />
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    safe: { flex: 1 },
    center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 16,
        paddingTop: 10,
        paddingBottom: 12,
        gap: 10,
    },
    greeting: {
        fontSize: 19,
        fontWeight: '900',
        letterSpacing: -0.4,
    },
    subtitle: {
        fontSize: 12,
        marginTop: 2,
    },
    headerActions: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    addBtn: {
        width: 40,
        height: 40,
        borderRadius: 14,
        alignItems: 'center',
        justifyContent: 'center',
    },
    scrollBody: {
        paddingHorizontal: 16,
        paddingBottom: 24,
        gap: 14,
    },
    glanceGrid: {
        flexDirection: 'row',
        gap: 10,
    },
    glanceCard: {
        flex: 1,
        borderRadius: 18,
        borderWidth: 1,
        paddingHorizontal: 14,
        paddingVertical: 11,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    glanceLabel: {
        fontSize: 12,
        fontWeight: '700',
    },
    glanceValue: {
        fontSize: 20,
        fontWeight: '900',
        marginTop: 2,
    },
    glanceUnit: {
        fontSize: 12,
        fontWeight: '600',
        opacity: 0.8,
    },
    glanceIconBox: {
        width: 34,
        height: 34,
        borderRadius: 11,
        alignItems: 'center',
        justifyContent: 'center',
    },
    chipsRow: {
        flexDirection: 'row',
        gap: 8,
    },
    chip: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        paddingHorizontal: 13,
        paddingVertical: 8,
        borderRadius: 999,
        borderWidth: 1,
    },
    sectionsWrap: {
        gap: 16,
    },
    section: {
        gap: 8,
    },
    sectionTitle: {
        fontSize: 12.5,
        fontWeight: '800',
        paddingHorizontal: 2,
    },
    emptyCard: {
        borderRadius: 22,
        borderWidth: 1,
        padding: 24,
        alignItems: 'center',
    },
    emptyIcon: {
        width: 54,
        height: 54,
        borderRadius: 18,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 12,
    },
    emptyTitle: {
        fontSize: 16,
        fontWeight: '800',
    },
    emptyDesc: {
        fontSize: 12.5,
        textAlign: 'center',
        marginTop: 4,
        lineHeight: 18,
    },
    emptyBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        paddingHorizontal: 16,
        paddingVertical: 11,
        borderRadius: 14,
    },
    emptyBtnText: {
        color: '#ffffff',
        fontSize: 12.5,
        fontWeight: '800',
    },
});
