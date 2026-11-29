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
import { CheckSquare, Plus } from 'lucide-react-native';
import { taskApi } from '../../src/api/endpoints';
import { useTheme } from '../../src/context/ThemeContext';
import { TaskCard } from '../../src/components/TaskCard';
import { TaskFormModal } from '../../src/components/TaskFormModal';

export default function TasksScreen() {
    const { colors } = useTheme();
    const [tasks, setTasks] = useState([]);
    const [summary, setSummary] = useState({ total: 0, pending: 0, completed: 0 });
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    const [modalVisible, setModalVisible] = useState(false);
    const [editingTask, setEditingTask] = useState(null);

    const loadTasks = useCallback(async (isRefresh = false) => {
        if (isRefresh) setRefreshing(true);
        try {
            const data = await taskApi.getAll();
            setTasks(data.tasks || []);
            setSummary(data.summary || { total: 0, pending: 0, completed: 0 });
        } catch (err) {
            Alert.alert('Gagal Memuat', err.message || 'Tidak dapat memuat daftar tugas.');
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, []);

    useFocusEffect(
        useCallback(() => {
            loadTasks();
        }, [loadTasks])
    );

    const handleToggleTask = async (task) => {
        const nextState = !task.is_completed;
        setTasks((prev) =>
            prev.map((t) => (t.id === task.id ? { ...t, is_completed: nextState } : t))
        );
        try {
            await taskApi.toggle(task.id);
            await loadTasks();
        } catch (err) {
            await loadTasks();
            Alert.alert('Gagal', err.message || 'Gagal memperbarui status tugas.');
        }
    };

    const handleSaveTask = async (payload, taskId) => {
        if (taskId) {
            await taskApi.update(taskId, payload);
        } else {
            await taskApi.create(payload);
        }
        await loadTasks();
    };

    const handleDeleteTask = async (task) => {
        try {
            await taskApi.remove(task.id);
            await loadTasks();
        } catch (err) {
            Alert.alert('Gagal', err.message || 'Gagal menghapus tugas.');
        }
    };

    const pendingTasks = tasks.filter((t) => !t.is_completed);
    const completedTasks = tasks.filter((t) => t.is_completed);

    return (
        <SafeAreaView edges={['top']} style={[styles.safe, { backgroundColor: colors.background }]}>
            <View style={styles.header}>
                <View style={styles.headerLeft}>
                    <LinearGradient colors={['#2563eb', '#0ea5e9']} style={styles.headerIcon}>
                        <CheckSquare size={20} color="#ffffff" strokeWidth={2.4} />
                    </LinearGradient>
                    <View>
                        <Text style={[styles.title, { color: colors.text }]}>Daftar Tugas</Text>
                        <Text style={[styles.subtitle, { color: colors.textMuted }]}>
                            {summary.pending} tertunda • {summary.completed} selesai
                        </Text>
                    </View>
                </View>

                <Pressable
                    onPress={() => {
                        setEditingTask(null);
                        setModalVisible(true);
                    }}
                >
                    <LinearGradient colors={['#2563eb', '#0ea5e9']} style={styles.addBtn}>
                        <Plus size={20} color="#ffffff" strokeWidth={2.6} />
                    </LinearGradient>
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
                            onRefresh={() => loadTasks(true)}
                            tintColor={colors.primary}
                        />
                    }
                >
                    {tasks.length === 0 ? (
                        <View
                            style={[
                                styles.emptyCard,
                                { backgroundColor: colors.surface, borderColor: colors.border },
                            ]}
                        >
                            <CheckSquare size={34} color={colors.primary} />
                            <Text style={[styles.emptyTitle, { color: colors.text }]}>
                                Belum Ada Tugas
                            </Text>
                            <Text style={[styles.emptyDesc, { color: colors.textMuted }]}>
                                Tambahkan agenda atau tugas sekali jalan dengan tenggat dan
                                prioritasnya.
                            </Text>
                        </View>
                    ) : (
                        <>
                            {pendingTasks.length > 0 && (
                                <View style={styles.section}>
                                    <Text
                                        style={[
                                            styles.sectionTitle,
                                            { color: colors.textSecondary },
                                        ]}
                                    >
                                        Belum ({pendingTasks.length})
                                    </Text>
                                    {pendingTasks.map((task) => (
                                        <TaskCard
                                            key={task.id}
                                            task={task}
                                            onToggle={handleToggleTask}
                                            onEdit={(item) => {
                                                setEditingTask(item);
                                                setModalVisible(true);
                                            }}
                                            onDelete={handleDeleteTask}
                                        />
                                    ))}
                                </View>
                            )}

                            {completedTasks.length > 0 && (
                                <View style={styles.section}>
                                    <Text style={[styles.sectionTitle, { color: colors.emerald }]}>
                                        Selesai ({completedTasks.length})
                                    </Text>
                                    {completedTasks.map((task) => (
                                        <TaskCard
                                            key={task.id}
                                            task={task}
                                            onToggle={handleToggleTask}
                                            onEdit={(item) => {
                                                setEditingTask(item);
                                                setModalVisible(true);
                                            }}
                                            onDelete={handleDeleteTask}
                                        />
                                    ))}
                                </View>
                            )}
                        </>
                    )}
                </ScrollView>
            )}

            <TaskFormModal
                visible={modalVisible}
                task={editingTask}
                onClose={() => setModalVisible(false)}
                onSave={handleSaveTask}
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
    scrollBody: {
        paddingHorizontal: 16,
        paddingBottom: 24,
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
        padding: 28,
        alignItems: 'center',
        marginTop: 12,
    },
    emptyTitle: {
        fontSize: 16,
        fontWeight: '800',
        marginTop: 10,
    },
    emptyDesc: {
        fontSize: 12.5,
        textAlign: 'center',
        marginTop: 4,
        lineHeight: 18,
    },
});
