import React, { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    KeyboardAvoidingView,
    Modal,
    Platform,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { X } from 'lucide-react-native';
import { useTheme } from '../context/ThemeContext';
import { COLOR_PALETTE, HABIT_ICONS, HabitIcon, TIME_OPTIONS } from '../utils/icons';

export function HabitFormModal({ visible, habit = null, onClose, onSave }) {
    const { colors } = useTheme();
    const isEditing = Boolean(habit);

    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [timeOfDay, setTimeOfDay] = useState('anytime');
    const [icon, setIcon] = useState('Check');
    const [color, setColor] = useState('#0284c7');
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        if (habit) {
            setTitle(habit.title || '');
            setDescription(habit.description || '');
            setTimeOfDay(habit.time_of_day || 'anytime');
            setIcon(habit.icon || 'Check');
            setColor(habit.color || '#0284c7');
        } else {
            setTitle('');
            setDescription('');
            setTimeOfDay('anytime');
            setIcon('Check');
            setColor('#0284c7');
        }
        setError('');
    }, [habit, visible]);

    const handleSubmit = async () => {
        if (!title.trim()) {
            setError('Nama kebiasaan wajib diisi.');
            return;
        }
        setError('');
        setSaving(true);
        try {
            await onSave(
                {
                    title: title.trim(),
                    description: description.trim() || null,
                    time_of_day: timeOfDay,
                    icon,
                    color,
                },
                habit?.id || null
            );
            onClose();
        } catch (err) {
            setError(err.message || 'Gagal menyimpan kebiasaan.');
        } finally {
            setSaving(false);
        }
    };

    return (
        <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : undefined}
                style={styles.overlay}
            >
                <Pressable style={styles.backdrop} onPress={onClose} />
                <View
                    style={[
                        styles.sheet,
                        { backgroundColor: colors.surface, borderColor: colors.border },
                    ]}
                >
                    <View style={styles.header}>
                        <View style={{ flex: 1 }}>
                            <Text style={[styles.heading, { color: colors.text }]}>
                                {isEditing ? 'Ubah Kebiasaan' : 'Buat Kebiasaan Baru'}
                            </Text>
                            <Text style={[styles.subheading, { color: colors.textMuted }]}>
                                {isEditing
                                    ? 'Sesuaikan nama dan jadwal habit Anda.'
                                    : 'Tambahkan kebiasaan harian baru.'}
                            </Text>
                        </View>
                        <Pressable onPress={onClose} hitSlop={10} style={styles.closeBtn}>
                            <X size={20} color={colors.textMuted} />
                        </Pressable>
                    </View>

                    <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.body}>
                        {error ? (
                            <View style={[styles.errorBox, { backgroundColor: colors.roseSoft }]}>
                                <Text style={[styles.errorText, { color: colors.rose }]}>{error}</Text>
                            </View>
                        ) : null}

                        <Text style={[styles.label, { color: colors.textSecondary }]}>
                            Nama Kebiasaan *
                        </Text>
                        <TextInput
                            value={title}
                            onChangeText={setTitle}
                            placeholder="Contoh: Minum air putih 2L, Lari pagi"
                            placeholderTextColor={colors.textFaint}
                            style={[
                                styles.input,
                                {
                                    backgroundColor: colors.surfaceAlt,
                                    borderColor: colors.border,
                                    color: colors.text,
                                },
                            ]}
                        />

                        <Text style={[styles.label, { color: colors.textSecondary }]}>
                            Catatan Singkat (Opsional)
                        </Text>
                        <TextInput
                            value={description}
                            onChangeText={setDescription}
                            placeholder="Target atau pengingat singkat..."
                            placeholderTextColor={colors.textFaint}
                            style={[
                                styles.input,
                                {
                                    backgroundColor: colors.surfaceAlt,
                                    borderColor: colors.border,
                                    color: colors.text,
                                },
                            ]}
                        />

                        <Text style={[styles.label, { color: colors.textSecondary }]}>
                            Waktu Pelaksanaan
                        </Text>
                        <View style={styles.timeGrid}>
                            {TIME_OPTIONS.map((opt) => {
                                const IconComp = opt.icon;
                                const active = timeOfDay === opt.id;
                                return (
                                    <Pressable
                                        key={opt.id}
                                        onPress={() => setTimeOfDay(opt.id)}
                                        style={[
                                            styles.timeChip,
                                            {
                                                backgroundColor: active
                                                    ? colors.primary
                                                    : colors.surfaceAlt,
                                                borderColor: active ? colors.primary : colors.border,
                                            },
                                        ]}
                                    >
                                        <IconComp
                                            size={15}
                                            color={active ? '#ffffff' : colors.primary}
                                        />
                                        <Text
                                            style={{
                                                fontSize: 12.5,
                                                fontWeight: '700',
                                                color: active ? '#ffffff' : colors.textSecondary,
                                            }}
                                        >
                                            {opt.label}
                                        </Text>
                                    </Pressable>
                                );
                            })}
                        </View>

                        <Text style={[styles.label, { color: colors.textSecondary }]}>
                            Pilih Warna
                        </Text>
                        <View style={styles.colorRow}>
                            {COLOR_PALETTE.map((c) => {
                                const swatchColor = c.value;
                                const active = color === swatchColor;
                                return (
                                    <Pressable
                                        key={swatchColor}
                                        onPress={() => setColor(swatchColor)}
                                        style={[
                                            styles.colorCircle,
                                            {
                                                backgroundColor: swatchColor,
                                                borderWidth: active ? 3 : 0,
                                                borderColor: colors.text,
                                            },
                                        ]}
                                    />
                                );
                            })}
                        </View>

                        <Text style={[styles.label, { color: colors.textSecondary }]}>
                            Pilih Ikon
                        </Text>
                        <View
                            style={[
                                styles.iconGrid,
                                {
                                    backgroundColor: colors.surfaceAlt,
                                    borderColor: colors.border,
                                },
                            ]}
                        >
                            {HABIT_ICONS.map((item) => {
                                const active = icon === item.name;
                                return (
                                    <Pressable
                                        key={item.name}
                                        onPress={() => setIcon(item.name)}
                                        style={[
                                            styles.iconCell,
                                            {
                                                backgroundColor: active
                                                    ? colors.primary
                                                    : 'transparent',
                                            },
                                        ]}
                                    >
                                        <HabitIcon
                                            name={item.name}
                                            size={18}
                                            color={active ? '#ffffff' : colors.textSecondary}
                                        />
                                    </Pressable>
                                );
                            })}
                        </View>

                        <Pressable
                            onPress={handleSubmit}
                            disabled={saving}
                            style={({ pressed }) => [
                                styles.submitBtnWrap,
                                { opacity: saving || pressed ? 0.85 : 1 },
                            ]}
                        >
                            <LinearGradient
                                colors={['#2563eb', '#0ea5e9']}
                                start={{ x: 0, y: 0 }}
                                end={{ x: 1, y: 0 }}
                                style={styles.submitBtn}
                            >
                                {saving ? (
                                    <ActivityIndicator color="#ffffff" size="small" />
                                ) : (
                                    <Text style={styles.submitText}>
                                        {isEditing ? 'Simpan Perubahan' : 'Simpan Kebiasaan'}
                                    </Text>
                                )}
                            </LinearGradient>
                        </Pressable>
                    </ScrollView>
                </View>
            </KeyboardAvoidingView>
        </Modal>
    );
}

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        justifyContent: 'flex-end',
    },
    backdrop: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: 'rgba(15, 23, 42, 0.55)',
    },
    sheet: {
        maxHeight: '88%',
        borderTopLeftRadius: 28,
        borderTopRightRadius: 28,
        borderTopWidth: 1,
        paddingHorizontal: 20,
        paddingTop: 18,
        paddingBottom: 24,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 12,
    },
    heading: {
        fontSize: 18,
        fontWeight: '800',
    },
    subheading: {
        fontSize: 12,
        marginTop: 2,
    },
    closeBtn: {
        padding: 6,
    },
    body: {
        paddingBottom: 16,
    },
    errorBox: {
        padding: 10,
        borderRadius: 12,
        marginBottom: 12,
    },
    errorText: {
        fontSize: 12,
        fontWeight: '700',
    },
    label: {
        fontSize: 12,
        fontWeight: '700',
        marginBottom: 6,
        marginTop: 10,
    },
    input: {
        borderWidth: 1,
        borderRadius: 14,
        paddingHorizontal: 14,
        paddingVertical: 11,
        fontSize: 14,
        fontWeight: '500',
    },
    timeGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
    },
    timeChip: {
        width: '48.5%',
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        paddingHorizontal: 12,
        paddingVertical: 10,
        borderRadius: 14,
        borderWidth: 1,
    },
    colorRow: {
        flexDirection: 'row',
        gap: 10,
        flexWrap: 'wrap',
        paddingVertical: 4,
    },
    colorCircle: {
        width: 30,
        height: 30,
        borderRadius: 999,
    },
    iconGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        padding: 8,
        borderRadius: 16,
        borderWidth: 1,
        gap: 6,
    },
    iconCell: {
        width: '14.8%',
        aspectRatio: 1,
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center',
    },
    submitBtnWrap: {
        marginTop: 18,
    },
    submitBtn: {
        paddingVertical: 14,
        borderRadius: 16,
        alignItems: 'center',
        justifyContent: 'center',
    },
    submitText: {
        color: '#ffffff',
        fontSize: 14,
        fontWeight: '800',
    },
});
