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
import { ArrowDownLeft, ArrowUpRight, X } from 'lucide-react-native';
import { useTheme } from '../context/ThemeContext';
import { getTodayDateString } from '../utils/date';

const QUICK_AMOUNTS = [
    { label: '10rb', value: 10000 },
    { label: '25rb', value: 25000 },
    { label: '50rb', value: 50000 },
    { label: '100rb', value: 100000 },
    { label: '500rb', value: 500000 },
];

export function TransactionFormModal({
    visible,
    transaction = null,
    categories = { expense: [], income: [] },
    onClose,
    onSave,
}) {
    const { colors } = useTheme();
    const isEditing = Boolean(transaction);

    const [type, setType] = useState('expense');
    const [amount, setAmount] = useState('');
    const [title, setTitle] = useState('');
    const [category, setCategory] = useState('Makanan & Minuman');
    const [transactionDate, setTransactionDate] = useState(getTodayDateString());
    const [notes, setNotes] = useState('');
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        if (transaction) {
            setType(transaction.type || 'expense');
            setAmount(String(transaction.amount ?? ''));
            setTitle(transaction.title || '');
            setCategory(transaction.category || 'Lainnya');
            setTransactionDate(
                transaction.transaction_date
                    ? String(transaction.transaction_date).split('T')[0]
                    : getTodayDateString()
            );
            setNotes(transaction.notes || '');
        } else {
            setType('expense');
            setAmount('');
            setTitle('');
            setCategory(categories.expense?.[0]?.name || 'Makanan & Minuman');
            setTransactionDate(getTodayDateString());
            setNotes('');
        }
        setError('');
    }, [transaction, visible, categories.expense]);

    const currentCategories =
        type === 'income' ? categories.income || [] : categories.expense || [];

    const handleSwitchType = (nextType) => {
        setType(nextType);
        const list = nextType === 'income' ? categories.income || [] : categories.expense || [];
        if (!list.some((c) => c.name === category)) {
            setCategory(list[0]?.name || 'Lainnya');
        }
    };

    const handleSubmit = async () => {
        const numericAmount = parseInt(amount.replace(/\D/g, ''), 10);
        if (!numericAmount || numericAmount < 1) {
            setError('Masukkan nominal minimal Rp 1.');
            return;
        }
        if (!title.trim()) {
            setError('Keterangan transaksi wajib diisi.');
            return;
        }
        const trimmedDate = transactionDate.trim();
        if (!/^\d{4}-\d{2}-\d{2}$/.test(trimmedDate)) {
            setError('Format tanggal harus YYYY-MM-DD (contoh: 2026-12-03).');
            return;
        }

        setError('');
        setSaving(true);
        try {
            await onSave(
                {
                    type,
                    amount: numericAmount,
                    category: category || 'Lainnya',
                    title: title.trim(),
                    notes: notes.trim() || null,
                    transaction_date: trimmedDate,
                },
                transaction?.id || null
            );
            onClose();
        } catch (err) {
            setError(err.message || 'Gagal menyimpan catatan.');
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
                                {isEditing ? 'Edit Transaksi' : 'Catat Transaksi'}
                            </Text>
                            <Text style={[styles.subheading, { color: colors.textMuted }]}>
                                Catat pemasukan atau pengeluaran Anda.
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

                        {/* Type Toggle */}
                        <View style={[styles.typeWrap, { backgroundColor: colors.surfaceAlt }]}>
                            <Pressable
                                onPress={() => handleSwitchType('expense')}
                                style={[
                                    styles.typeBtn,
                                    type === 'expense' && { backgroundColor: colors.rose },
                                ]}
                            >
                                <ArrowUpRight
                                    size={15}
                                    color={type === 'expense' ? '#ffffff' : colors.textSecondary}
                                />
                                <Text
                                    style={{
                                        fontSize: 12.5,
                                        fontWeight: '800',
                                        color: type === 'expense' ? '#ffffff' : colors.textSecondary,
                                    }}
                                >
                                    Pengeluaran
                                </Text>
                            </Pressable>
                            <Pressable
                                onPress={() => handleSwitchType('income')}
                                style={[
                                    styles.typeBtn,
                                    type === 'income' && { backgroundColor: colors.emerald },
                                ]}
                            >
                                <ArrowDownLeft
                                    size={15}
                                    color={type === 'income' ? '#ffffff' : colors.textSecondary}
                                />
                                <Text
                                    style={{
                                        fontSize: 12.5,
                                        fontWeight: '800',
                                        color: type === 'income' ? '#ffffff' : colors.textSecondary,
                                    }}
                                >
                                    Pemasukan
                                </Text>
                            </Pressable>
                        </View>

                        <Text style={[styles.label, { color: colors.textSecondary }]}>
                            Nominal (Rp) *
                        </Text>
                        <TextInput
                            value={amount}
                            onChangeText={setAmount}
                            placeholder="50000"
                            placeholderTextColor={colors.textFaint}
                            keyboardType="numeric"
                            style={[
                                styles.input,
                                {
                                    backgroundColor: colors.surfaceAlt,
                                    borderColor: colors.border,
                                    color: colors.text,
                                    fontSize: 16,
                                    fontWeight: '800',
                                },
                            ]}
                        />
                        <View style={styles.presetRow}>
                            {QUICK_AMOUNTS.map((p) => (
                                <Pressable
                                    key={p.value}
                                    onPress={() => setAmount(String(p.value))}
                                    style={[
                                        styles.presetChip,
                                        {
                                            backgroundColor: colors.surfaceAlt,
                                            borderColor: colors.border,
                                        },
                                    ]}
                                >
                                    <Text
                                        style={{
                                            fontSize: 11.5,
                                            fontWeight: '700',
                                            color: colors.textSecondary,
                                        }}
                                    >
                                        {p.label}
                                    </Text>
                                </Pressable>
                            ))}
                        </View>

                        <Text style={[styles.label, { color: colors.textSecondary }]}>
                            Keterangan *
                        </Text>
                        <TextInput
                            value={title}
                            onChangeText={setTitle}
                            placeholder={
                                type === 'income'
                                    ? 'Contoh: Gaji bulanan, Bonus'
                                    : 'Contoh: Makan siang, Bensin'
                            }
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

                        <Text style={[styles.label, { color: colors.textSecondary }]}>Kategori</Text>
                        <View style={styles.catGrid}>
                            {currentCategories.map((cat) => {
                                const active = category === cat.name;
                                return (
                                    <Pressable
                                        key={cat.name}
                                        onPress={() => setCategory(cat.name)}
                                        style={[
                                            styles.catChip,
                                            {
                                                backgroundColor: active
                                                    ? colors.primary
                                                    : colors.surfaceAlt,
                                                borderColor: active
                                                    ? colors.primary
                                                    : colors.border,
                                            },
                                        ]}
                                    >
                                        <Text
                                            style={{
                                                fontSize: 12,
                                                fontWeight: '700',
                                                color: active ? '#ffffff' : colors.textSecondary,
                                            }}
                                        >
                                            {cat.name}
                                        </Text>
                                    </Pressable>
                                );
                            })}
                        </View>

                        <Text style={[styles.label, { color: colors.textSecondary }]}>
                            Tanggal (YYYY-MM-DD)
                        </Text>
                        <TextInput
                            value={transactionDate}
                            onChangeText={setTransactionDate}
                            placeholder="2026-12-03"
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
                            Catatan (Opsional)
                        </Text>
                        <TextInput
                            value={notes}
                            onChangeText={setNotes}
                            placeholder="Catatan tambahan..."
                            placeholderTextColor={colors.textFaint}
                            multiline
                            style={[
                                styles.input,
                                {
                                    backgroundColor: colors.surfaceAlt,
                                    borderColor: colors.border,
                                    color: colors.text,
                                    minHeight: 64,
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
                                        {isEditing ? 'Simpan Perubahan' : 'Simpan Catatan'}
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
    overlay: { flex: 1, justifyContent: 'flex-end' },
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
    header: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
    heading: { fontSize: 18, fontWeight: '800' },
    subheading: { fontSize: 12, marginTop: 2 },
    closeBtn: { padding: 6 },
    body: { paddingBottom: 16 },
    errorBox: { padding: 10, borderRadius: 12, marginBottom: 10 },
    errorText: { fontSize: 12, fontWeight: '700' },
    typeWrap: {
        flexDirection: 'row',
        borderRadius: 14,
        padding: 4,
        gap: 6,
    },
    typeBtn: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 6,
        paddingVertical: 10,
        borderRadius: 11,
    },
    label: { fontSize: 12, fontWeight: '700', marginBottom: 6, marginTop: 11 },
    input: {
        borderWidth: 1,
        borderRadius: 14,
        paddingHorizontal: 14,
        paddingVertical: 11,
        fontSize: 14,
        fontWeight: '500',
    },
    presetRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 8 },
    presetChip: {
        paddingHorizontal: 10,
        paddingVertical: 5,
        borderRadius: 9,
        borderWidth: 1,
    },
    catGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 7 },
    catChip: {
        paddingHorizontal: 11,
        paddingVertical: 7,
        borderRadius: 11,
        borderWidth: 1,
    },
    submitBtnWrap: { marginTop: 18 },
    submitBtn: {
        paddingVertical: 14,
        borderRadius: 16,
        alignItems: 'center',
        justifyContent: 'center',
    },
    submitText: { color: '#ffffff', fontSize: 14, fontWeight: '800' },
});
