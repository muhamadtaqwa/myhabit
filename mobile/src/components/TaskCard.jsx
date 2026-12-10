import React, { useEffect } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, {
    FadeInDown,
    LinearTransition,
    useAnimatedStyle,
    useSharedValue,
    withSpring,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { Calendar, Check, MoreVertical } from 'lucide-react-native';
import { useTheme } from '../context/ThemeContext';
import { formatShortDate, getAutoPriorityInfo } from '../utils/date';

const PRIORITY_STYLE = {
    high: { label: 'Tinggi', bg: 'rgba(244,63,94,0.12)', text: '#f43f5e' },
    medium: { label: 'Sedang', bg: 'rgba(245,158,11,0.14)', text: '#d97706' },
    low: { label: 'Rendah', bg: 'rgba(14,165,233,0.12)', text: '#0284c7' },
};

export function TaskCard({ task, onToggle, onEdit, onDelete }) {
    const { colors } = useTheme();
    const isCompleted = Boolean(task.is_completed);
    const checkScale = useSharedValue(1);
    useEffect(() => {
        checkScale.value = 0.86;
        checkScale.value = withSpring(1, { damping: 14, stiffness: 320 });
    }, [isCompleted]);

    const checkAnimStyle = useAnimatedStyle(() => ({
        transform: [{ scale: checkScale.value }],
    }));

    const autoInfo = getAutoPriorityInfo(task.due_date);
    const priorityKey = task.due_date ? autoInfo.level : task.priority;
    const priority = PRIORITY_STYLE[priorityKey] || PRIORITY_STYLE.medium;

    const openMenu = () => {
        Alert.alert(task.title, 'Pilih aksi untuk tugas ini', [
            { text: 'Edit Tugas', onPress: () => onEdit?.(task) },
            {
                text: 'Hapus Tugas',
                style: 'destructive',
                onPress: () =>
                    Alert.alert('Hapus Tugas', `Yakin ingin menghapus "${task.title}"?`, [
                        { text: 'Batal', style: 'cancel' },
                        { text: 'Hapus', style: 'destructive', onPress: () => onDelete?.(task) },
                    ]),
            },
            { text: 'Tutup', style: 'cancel' },
        ]);
    };

    return (
        <Animated.View
            entering={FadeInDown.duration(180)}
            layout={LinearTransition.springify().damping(18).stiffness(220)}
            style={[
                styles.card,
                {
                    backgroundColor: isCompleted ? colors.surfaceMuted : colors.surface,
                    borderColor: isCompleted ? colors.borderLight : colors.border,
                    opacity: isCompleted ? 0.78 : 1,
                },
            ]}
        >
            <View style={styles.leftRow}>
                <Pressable
                    onPress={() => onToggle?.(task)}
                    onPressIn={() => {
                        checkScale.value = withSpring(0.86, { damping: 16, stiffness: 380 });
                    }}
                    onPressOut={() => {
                        checkScale.value = withSpring(1, { damping: 14, stiffness: 320 });
                    }}
                    hitSlop={6}
                >
                    <Animated.View style={checkAnimStyle}>
                        {isCompleted ? (
                            <LinearGradient
                                colors={['#10b981', '#059669']}
                                style={styles.checkboxChecked}
                            >
                                <Check size={16} color="#ffffff" strokeWidth={3} />
                            </LinearGradient>
                        ) : (
                            <View
                                style={[
                                    styles.checkboxUnchecked,
                                    {
                                        backgroundColor: colors.surfaceAlt,
                                        borderColor: colors.border,
                                    },
                                ]}
                            />
                        )}
                    </Animated.View>
                </Pressable>

                <View style={styles.content}>
                    <Text
                        numberOfLines={2}
                        style={[
                            styles.title,
                            {
                                color: isCompleted ? colors.textFaint : colors.text,
                                textDecorationLine: isCompleted ? 'line-through' : 'none',
                            },
                        ]}
                    >
                        {task.title}
                    </Text>

                    {task.description ? (
                        <Text
                            numberOfLines={1}
                            style={[styles.desc, { color: colors.textMuted }]}
                        >
                            {task.description}
                        </Text>
                    ) : null}

                    <View style={styles.metaRow}>
                        <View style={[styles.badge, { backgroundColor: priority.bg }]}>
                            <Text style={[styles.badgeText, { color: priority.text }]}>
                                {priority.label}
                            </Text>
                        </View>

                        {task.due_date ? (
                            <View style={styles.dueRow}>
                                <Calendar size={11} color={colors.textMuted} />
                                <Text style={[styles.dueText, { color: colors.textMuted }]}>
                                    {formatShortDate(task.due_date)} ({autoInfo.hint})
                                </Text>
                            </View>
                        ) : null}
                    </View>
                </View>
            </View>

            <Pressable onPress={openMenu} hitSlop={8} style={styles.menuBtn}>
                <MoreVertical size={18} color={colors.textFaint} />
            </Pressable>
        </Animated.View>
    );
}

const styles = StyleSheet.create({
    card: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 14,
        paddingVertical: 12,
        borderRadius: 18,
        borderWidth: 1,
    },
    leftRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        flex: 1,
        paddingRight: 8,
    },
    checkboxChecked: {
        width: 28,
        height: 28,
        borderRadius: 10,
        alignItems: 'center',
        justifyContent: 'center',
    },
    checkboxUnchecked: {
        width: 28,
        height: 28,
        borderRadius: 10,
        borderWidth: 2,
    },
    content: {
        flex: 1,
    },
    title: {
        fontSize: 14,
        fontWeight: '700',
    },
    desc: {
        fontSize: 12,
        marginTop: 2,
    },
    metaRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        marginTop: 6,
    },
    badge: {
        paddingHorizontal: 8,
        paddingVertical: 2,
        borderRadius: 6,
    },
    badgeText: {
        fontSize: 10.5,
        fontWeight: '800',
    },
    dueRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
    },
    dueText: {
        fontSize: 11,
        fontWeight: '600',
    },
    menuBtn: {
        padding: 6,
    },
});
