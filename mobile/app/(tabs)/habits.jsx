import React, { useCallback, useState } from 'react';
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
import {
    Archive,
    ArchiveRestore,
    Pencil,
    Plus,
    SlidersHorizontal,
    Trash2,
} from 'lucide-react-native';
import { habitApi } from '../../src/api/endpoints';
import { useTheme } from '../../src/context/ThemeContext';
import { HabitIcon } from '../../src/utils/icons';
import { HabitFormModal } from '../../src/components/HabitFormModal';

const TIME_LABELS = {
    morning: 'Pagi',
    afternoon: 'Siang',
    evening: 'Malam',
    anytime: 'Kapan Saja',
};

export default function HabitsManageScreen() {
    const { colors } = useTheme();
    const [habits, setHabits] = useState([]);
    const [tab, setTab] = useState('active');
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    const [modalVisible, setModalVisible] = useState(false);
    const [editingHabit, setEditingHabit] = useState(null);

    const loadHabits = useCallback(async (isRefresh = false) => {
        if (isRefresh) setRefreshing(true);
        try {
            const data = await habitApi.getManage();
            setHabits(data.habits || []);
        } catch (err) {
            Alert.alert('Gagal Memuat', err.message || 'Tidak dapat memuat daftar habit.');
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, []);

    useFocusEffect(
        useCallback(() => {
            loadHabits();
        }, [loadHabits])
    );

    const handleSave = async (payload, habitId) => {
        if (habitId) {
            await habitApi.update(habitId, payload);
        } else {
            await habitApi.create(payload);
        }
        await loadHabits();
    };

    const handleArchive = async (habit) => {
        try {
            await habitApi.archive(habit.id);
            await loadHabits();
        } catch (err) {
            Alert.alert('Gagal', err.message || 'Gagal mengubah status arsip.');
        }
    };

    const handleDelete = (habit) => {
        Alert.alert(
            'Hapus Kebiasaan',
            `Yakin menghapus "${habit.title}" beserta seluruh riwayatnya?`,
            [
                { text: 'Batal', style: 'cancel' },
                {
                    text: 'Hapus',
                    style: 'destructive',
                    onPress: async () => {
                        try {
                            await habitApi.remove(habit.id);
                            await loadHabits();
                        } catch (err) {
                            Alert.alert('Gagal', err.message || 'Gagal menghapus habit.');
                        }
                    },
                },
            ]
        );
    };

    const activeHabits = habits.filter((h) => !h.is_archived);
    const archivedHabits = habits.filter((h) => h.is_archived);
    const displayed = tab === 'active' ? activeHabits : archivedHabits;

    return (
        <SafeAreaView edges={['top']} style={[styles.safe, { backgroundColor: colors.background }]}>
            <View style={styles.header}>
                <View style={styles.headerLeft}>
                    <LinearGradient colors={['#2563eb', '#0ea5e9']} style={styles.headerIcon}>
                        <SlidersHorizontal size={19} color="#ffffff" strokeWidth={2.4} />
                    </LinearGradient>
                    <View>
                        <Text style={[styles.title, { color: colors.text }]}>Kelola Kebiasaan</Text>
                        <Text style={[styles.subtitle, { color: colors.textMuted }]}>
                            {activeHabits.length} aktif • {archivedHabits.length} diarsipkan
                        </Text>
                    </View>
                </View>

                <Pressable
                    onPress={() => {
                        setEditingHabit(null);
                        setModalVisible(true);
                    }}
                >
                    <LinearGradient colors={['#2563eb', '#0ea5e9']} style={styles.addBtn}>
                        <Plus size={20} color="#ffffff" strokeWidth={2.6} />
                    </LinearGradient>
                </Pressable>
            </View>

            {/* Tabs */}
            <View style={styles.tabsRow}>
                <Pressable
                    onPress={() => setTab('active')}
                    style={[
                        styles.tabPill,
                        {
                            backgroundColor: tab === 'active' ? colors.primary : colors.surface,
                            borderColor: tab === 'active' ? colors.primary : colors.border,
                        },
                    ]}
                >
                    <Text
                        style={{
                            fontSize: 12.5,
                            fontWeight: '700',
                            color: tab === 'active' ? '#ffffff' : colors.textSecondary,
                        }}
                    >
                        Aktif ({activeHabits.length})
                    </Text>
                </Pressable>
                <Pressable
                    onPress={() => setTab('archived')}
                    style={[
                        styles.tabPill,
                        {
                            backgroundColor: tab === 'archived' ? colors.primary : colors.surface,
                            borderColor: tab === 'archived' ? colors.primary : colors.border,
                        },
                    ]}
                >
                    <Text
                        style={{
                            fontSize: 12.5,
                            fontWeight: '700',
                            color: tab === 'archived' ? '#ffffff' : colors.textSecondary,
                        }}
                    >
                        Arsip ({archivedHabits.length})
                    </Text>
                </Pressable>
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
                            onRefresh={() => loadHabits(true)}
                            tintColor={colors.primary}
                        />
                    }
                >
                    {displayed.length === 0 ? (
                        <View
                            style={[
                                styles.emptyCard,
                                { backgroundColor: colors.surface, borderColor: colors.border },
                            ]}
                        >
                            <Text style={[styles.emptyTitle, { color: colors.text }]}>
                                {tab === 'active'
                                    ? 'Belum ada habit aktif'
                                    : 'Belum ada habit yang diarsipkan'}
                            </Text>
                            <Text style={[styles.emptyDesc, { color: colors.textMuted }]}>
                                {tab === 'active'
                                    ? 'Tekan tombol + di kanan atas untuk menambah kebiasaan baru.'
                                    : 'Habit yang Anda arsipkan akan muncul di sini.'}
                            </Text>
                        </View>
                    ) : (
                        displayed.map((habit) => {
                            const accent = habit.color || '#0284c7';
                            return (
                                <View
                                    key={habit.id}
                                    style={[
                                        styles.card,
                                        {
                                            backgroundColor: colors.surface,
                                            borderColor: colors.border,
                                        },
                                    ]}
                                >
                                    <View style={styles.cardLeft}>
                                        <View
                                            style={[
                                                styles.iconBox,
                                                { backgroundColor: `${accent}1D` },
                                            ]}
                                        >
                                            <HabitIcon name={habit.icon} size={19} color={accent} />
                                        </View>
                                        <View style={{ flex: 1 }}>
                                            <Text
                                                numberOfLines={1}
                                                style={[styles.habitTitle, { color: colors.text }]}
                                            >
                                                {habit.title}
                                            </Text>
                                            <Text
                                                style={[styles.habitMeta, { color: colors.textMuted }]}
                                            >
                                                {TIME_LABELS[habit.time_of_day] || 'Kapan Saja'}
                                                {habit.description ? ` • ${habit.description}` : ''}
                                            </Text>
                                        </View>
                                    </View>

                                    <View style={styles.actions}>
                                        <Pressable
                                            onPress={() => {
                                                setEditingHabit(habit);
                                                setModalVisible(true);
                                            }}
                                            style={[
                                                styles.actionBtn,
                                                { backgroundColor: colors.surfaceAlt },
                                            ]}
                                        >
                                            <Pencil size={15} color={colors.textSecondary} />
                                        </Pressable>
                                        <Pressable
                                            onPress={() => handleArchive(habit)}
                                            style={[
                                                styles.actionBtn,
                                                { backgroundColor: colors.surfaceAlt },
                                            ]}
                                        >
                                            {habit.is_archived ? (
                                                <ArchiveRestore size={15} color={colors.emerald} />
                                            ) : (
                                                <Archive size={15} color={colors.amber} />
                                            )}
                                        </Pressable>
                                        <Pressable
                                            onPress={() => handleDelete(habit)}
                                            style={[
                                                styles.actionBtn,
                                                { backgroundColor: colors.roseSoft },
                                            ]}
                                        >
                                            <Trash2 size={15} color={colors.rose} />
                                        </Pressable>
                                    </View>
                                </View>
                            );
                        })
                    )}
                </ScrollView>
            )}

            <HabitFormModal
                visible={modalVisible}
                habit={editingHabit}
                onClose={() => setModalVisible(false)}
                onSave={handleSave}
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
        paddingBottom: 10,
    },
    headerLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
    },
    headerIcon: {
        width: 40,
        height: 40,
        borderRadius: 14,
        alignItems: 'center',
        justifyContent: 'center',
    },
    title: {
        fontSize: 18,
        fontWeight: '900',
        letterSpacing: -0.4,
    },
    subtitle: {
        fontSize: 12,
        marginTop: 1,
    },
    addBtn: {
        width: 40,
        height: 40,
        borderRadius: 14,
        alignItems: 'center',
        justifyContent: 'center',
    },
    tabsRow: {
        flexDirection: 'row',
        gap: 8,
        paddingHorizontal: 16,
        marginBottom: 12,
    },
    tabPill: {
        flex: 1,
        paddingVertical: 10,
        borderRadius: 14,
        borderWidth: 1,
        alignItems: 'center',
    },
    scrollBody: {
        paddingHorizontal: 16,
        paddingBottom: 24,
        gap: 10,
    },
    card: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: 12,
        borderRadius: 18,
        borderWidth: 1,
        gap: 10,
    },
    cardLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 11,
        flex: 1,
    },
    iconBox: {
        width: 40,
        height: 40,
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center',
    },
    habitTitle: {
        fontSize: 14,
        fontWeight: '700',
    },
    habitMeta: {
        fontSize: 11.5,
        marginTop: 2,
    },
    actions: {
        flexDirection: 'row',
        gap: 6,
    },
    actionBtn: {
        width: 34,
        height: 34,
        borderRadius: 10,
        alignItems: 'center',
        justifyContent: 'center',
    },
    emptyCard: {
        borderRadius: 22,
        borderWidth: 1,
        padding: 26,
        alignItems: 'center',
        marginTop: 10,
    },
    emptyTitle: {
        fontSize: 15.5,
        fontWeight: '800',
    },
    emptyDesc: {
        fontSize: 12.5,
        textAlign: 'center',
        marginTop: 4,
    },
});
