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
import { Flag, X } from 'lucide-react-native';
import { useTheme } from '../context/ThemeContext';
import { getAutoPriorityInfo, getTodayDateString } from '../utils/date';

const PRIORITY_COLORS = {
    high: { bg: 'rgba(244,63,94,0.12)', text: '#f43f5e' },
    medium: { bg: 'rgba(245,158,11,0.14)', text: '#d97706' },
    low: { bg: 'rgba(14,165,233,0.12)', text: '#0284c7' },
};

export function TaskFormModal({ visible, task = null, onClose, onSave }) {
    const { colors } = useTheme();
    const isEditing = Boolean(task);

    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [dueDate, setDueDate] = useState(getTodayDateString());
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        if (task) {
            setTitle(task.title || '');
            setDescription(task.description || '');
            setDueDate(
                task.due_date ? String(task.due_date).split('T')[0] : getTodayDateString()
            );
        } else {
            setTitle('');
            setDescription('');
            setDueDate(getTodayDateString());
        }
        setError('');
    }, [task, visible]);

    const autoPriority = getAutoPriorityInfo(dueDate);
    const badgeColor = PRIORITY_COLORS[autoPriority.level] || PRIORITY_COLORS.low;

    const handleSubmit = async () => {
        if (!title.trim()) {
            setError('Judul tugas wajib diisi.');
            return;
        }
        const trimmedDate = dueDate.trim();
        if (trimmedDate && !/^\d{4}-\d{2}-\d{2}$/.test(trimmedDate)) {
            setError('Format tenggat harus YYYY-MM-DD (contoh: 2026-12-05).');
            return;
        }
        setError('');
        setSaving(true);
        try {
            await onSave(
                {
                    title: title.trim(),
                    description: description.trim() || null,
                    due_date: trimmedDate || getTodayDateString(),
                },
                task?.id || null
            );
            onClose();
        } catch (err) {
            setError(err.message || 'Gagal menyimpan tugas.');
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
                                {isEditing ? 'Edit Tugas' : 'Buat Tugas Baru'}
                            </Text>
                            <Text style={[styles.subheading, { color: colors.textMuted }]}>
                                Tingkatan otomatis mengikuti jarak hari tenggat.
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
                            Judul Tugas *
                        </Text>
                        <TextInput
                            value={title}
                            onChangeText={setTitle}
                            placeholder="Contoh: Kirim laporan bulanan"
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
                            Tenggat (YYYY-MM-DD)
                        </Text>
                        <TextInput
                            value={dueDate}
                            onChangeText={setDueDate}
                            placeholder="2026-12-05"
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

                        <View
                            style={[
                                styles.priorityPreview,
                                {
                                    backgroundColor: colors.surfaceAlt,
                                    borderColor: colors.border,
                                },
                            ]}
                        >
                            <View style={styles.previewLeft}>
                                <Flag size={14} color={colors.primary} />
                                <Text style={[styles.previewLabel, { color: colors.textSecondary }]}>
                                    Tingkatan Otomatis
                                </Text>
                            </View>
                            <View style={[styles.previewBadge, { backgroundColor: badgeColor.bg }]}>
                                <Text style={[styles.previewBadgeText, { color: badgeColor.text }]}>
                                    {autoPriority.label} ({autoPriority.hint})
                                </Text>
                            </View>
                        </View>

                        <Text style={[styles.label, { color: colors.textSecondary }]}>
                            Catatan (Opsional)
                        </Text>
                        <TextInput
                            value={description}
                            onChangeText={setDescription}
                            placeholder="Detail tambahan..."
                            placeholderTextColor={colors.textFaint}
                            multiline
                            style={[
                                styles.input,
                                {
                                    backgroundColor: colors.surfaceAlt,
                                    borderColor: colors.border,
                                    color: colors.text,
                                    minHeight: 70,
                                    textAlignVertical: 'top',
                                },
                            ]}
                        />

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
                                        {isEditing ? 'Simpan Perubahan' : 'Simpan Tugas'}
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
        maxHeight: '85%',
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
    priorityPreview: {
        marginTop: 12,
        paddingHorizontal: 13,
        paddingVertical: 10,
        borderRadius: 14,
        borderWidth: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    previewLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
    },
    previewLabel: {
        fontSize: 12,
        fontWeight: '700',
    },
    previewBadge: {
        paddingHorizontal: 9,
        paddingVertical: 4,
        borderRadius: 9,
    },
    previewBadgeText: {
        fontSize: 11,
        fontWeight: '800',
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
