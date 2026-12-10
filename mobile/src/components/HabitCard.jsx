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
import { Check, Clock, Flame, Moon, MoreVertical, Sun, SunMedium } from 'lucide-react-native';
import { useTheme } from '../context/ThemeContext';
import { HabitIcon } from '../utils/icons';

const TIME_META = {
    morning: { label: 'Pagi', icon: Sun },
    afternoon: { label: 'Siang', icon: SunMedium },
    evening: { label: 'Malam', icon: Moon },
    anytime: { label: 'Kapan Saja', icon: Clock },
};

export function HabitCard({ habit, onToggle, onEdit, onArchive, onDelete, isToggling = false }) {
    const { colors } = useTheme();
    const isCompleted = Boolean(habit.is_completed);
    const checkScale = useSharedValue(1);
    useEffect(() => {
        checkScale.value = 0.86;
        checkScale.value = withSpring(1, { damping: 14, stiffness: 320 });
    }, [isCompleted]);

    const checkAnimStyle = useAnimatedStyle(() => ({
        transform: [{ scale: checkScale.value }],
    }));

    const accentColor = habit.color || '#0284c7';
    const timeInfo = TIME_META[habit.time_of_day] || TIME_META.anytime;
    const TimeIcon = timeInfo.icon;

    const openActionMenu = () => {
        Alert.alert(habit.title, 'Pilih aksi untuk kebiasaan ini', [
            { text: 'Edit Habit', onPress: () => onEdit?.(habit) },
            {
                text: habit.is_archived ? 'Aktifkan Kembali' : 'Arsipkan',
                onPress: () => onArchive?.(habit),
            },
            {
                text: 'Hapus Habit',
                style: 'destructive',
                onPress: () =>
                    Alert.alert(
                        'Konfirmasi Hapus',
                        `Hapus habit "${habit.title}"? Data riwayatnya juga akan ikut terhapus.`,
                        [
                            { text: 'Batal', style: 'cancel' },
                            { text: 'Hapus', style: 'destructive', onPress: () => onDelete?.(habit) },
                        ]
                    ),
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
                <View
                    style={[
                        styles.iconSquircle,
                        {
                            backgroundColor: `${accentColor}1D`,
                            opacity: isCompleted ? 0.65 : 1,
                        },
                    ]}
                >
                    <HabitIcon name={habit.icon} size={19} color={accentColor} />
                </View>

                <View style={styles.textWrap}>
                    <Text
                        numberOfLines={1}
                        style={[
                            styles.title,
                            {
                                color: isCompleted ? colors.textFaint : colors.text,
                                textDecorationLine: isCompleted ? 'line-through' : 'none',
                            },
                        ]}
                    >
                        {habit.title}
                    </Text>

                    <View style={styles.metaRow}>
                        <View style={[styles.timeTag, { backgroundColor: colors.surfaceAlt }]}>
                            <TimeIcon size={11} color={colors.primary} strokeWidth={2.3} />
                            <Text style={[styles.timeLabel, { color: colors.textMuted }]}>
                                {timeInfo.label}
                            </Text>
                        </View>

                        <Text style={{ color: colors.textFaint, fontSize: 11 }}>•</Text>

                        <View style={[styles.streakPill, { backgroundColor: colors.amberSoft }]}>
                            <Flame size={11} color={colors.amber} strokeWidth={2.4} />
                            <Text style={[styles.streakText, { color: colors.amber }]}>
                                {habit.current_streak || 0} hari
                            </Text>
                        </View>
                    </View>
                </View>
            </View>

            <View style={styles.rightRow}>
                <Pressable
                    onPress={openActionMenu}
                    hitSlop={8}
                    style={({ pressed }) => [styles.menuBtn, { opacity: pressed ? 0.6 : 1 }]}
                >
                    <MoreVertical size={18} color={colors.textFaint} />
                </Pressable>

                <Pressable
                    onPress={() => onToggle?.(habit)}
                    onPressIn={() => {
                        checkScale.value = withSpring(0.86, { damping: 16, stiffness: 380 });
                    }}
                    onPressOut={() => {
                        checkScale.value = withSpring(1, { damping: 14, stiffness: 320 });
                    }}
                    disabled={isToggling}
                    accessibilityLabel={`Tandai ${habit.title}`}
                >
                    <Animated.View style={checkAnimStyle}>
                        {isCompleted ? (
                            <LinearGradient
                                colors={['#0ea5e9', '#2563eb']}
                                start={{ x: 0, y: 1 }}
                                end={{ x: 1, y: 0 }}
                                style={styles.checkboxChecked}
                            >
                                <Check size={18} color="#ffffff" strokeWidth={3} />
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
                            >
                                <Check size={16} color={colors.textFaint} strokeWidth={2.5} />
                            </View>
                        )}
                    </Animated.View>
                </Pressable>
            </View>
        </Animated.View>
    );
}

const styles = StyleSheet.create({
    card: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 14,
        paddingVertical: 11,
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
    iconSquircle: {
        width: 42,
        height: 42,
        borderRadius: 13,
        alignItems: 'center',
        justifyContent: 'center',
    },
    textWrap: {
        flex: 1,
    },
    title: {
        fontSize: 14,
        fontWeight: '700',
        letterSpacing: -0.2,
    },
    metaRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        marginTop: 4,
    },
    timeTag: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        paddingHorizontal: 7,
        paddingVertical: 2,
        borderRadius: 6,
    },
    timeLabel: {
        fontSize: 11,
        fontWeight: '600',
    },
    streakPill: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 3,
        paddingHorizontal: 7,
        paddingVertical: 2,
        borderRadius: 6,
    },
    streakText: {
        fontSize: 11,
        fontWeight: '700',
    },
    rightRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
    },
    menuBtn: {
        padding: 6,
        borderRadius: 10,
    },
    checkboxChecked: {
        width: 40,
        height: 40,
        borderRadius: 13,
        alignItems: 'center',
        justifyContent: 'center',
        shadowColor: '#0ea5e9',
        shadowOffset: { width: 0, height: 3 },
        shadowOpacity: 0.3,
        shadowRadius: 6,
        elevation: 3,
    },
    checkboxUnchecked: {
        width: 40,
        height: 40,
        borderRadius: 13,
        borderWidth: 1.5,
        alignItems: 'center',
        justifyContent: 'center',
    },
});
