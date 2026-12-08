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
import { useFocusEffect } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import {
    ArrowDownLeft,
    ArrowUpRight,
    Calendar,
    ChevronLeft,
    ChevronRight,
    MoreVertical,
    Plus,
    TrendingDown,
    TrendingUp,
    Wallet,
} from 'lucide-react-native';
import { financeApi } from '../../src/api/endpoints';
import { useTheme } from '../../src/context/ThemeContext';
import { formatShortDate } from '../../src/utils/date';
import {
    formatRupiah,
    getCurrentMonthString,
    shiftMonthString,
} from '../../src/utils/currency';
import { TransactionFormModal } from '../../src/components/TransactionFormModal';

const TYPE_CHIPS = [
    { id: 'all', label: 'Semua' },
    { id: 'expense', label: 'Pengeluaran' },
    { id: 'income', label: 'Pemasukan' },
];

export default function FinanceScreen() {
    const { colors } = useTheme();

    const [selectedMonth, setSelectedMonth] = useState(getCurrentMonthString());
    const [activeType, setActiveType] = useState('all');
    const selectedMonthRef = useRef(selectedMonth);
    const activeTypeRef = useRef(activeType);
    selectedMonthRef.current = selectedMonth;
    activeTypeRef.current = activeType;

    const [monthLabel, setMonthLabel] = useState('');
    const [transactions, setTransactions] = useState([]);
    const [summary, setSummary] = useState({
        balance: 0,
        month_income: 0,
        month_expense: 0,
        month_net: 0,
    });
    const [categoryBreakdown, setCategoryBreakdown] = useState([]);
    const [categories, setCategories] = useState({ expense: [], income: [] });

    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [modalVisible, setModalVisible] = useState(false);
    const [editingTransaction, setEditingTransaction] = useState(null);

    const loadFinance = useCallback(async (monthParam, typeParam, isRefresh = false) => {
        const m = monthParam || selectedMonthRef.current;
        const t = typeParam || activeTypeRef.current;
        if (isRefresh) setRefreshing(true);
        try {
            const data = await financeApi.getAll(m, t);
            setTransactions(data.transactions || []);
            setSummary(
                data.summary || {
                    balance: 0,
                    month_income: 0,
                    month_expense: 0,
                    month_net: 0,
                }
            );
            setCategoryBreakdown(data.categoryBreakdown || []);
            if (data.categories) setCategories(data.categories);
            if (data.monthLabel) setMonthLabel(data.monthLabel);
            if (data.selectedMonth) {
                selectedMonthRef.current = data.selectedMonth;
                setSelectedMonth(data.selectedMonth);
            }
        } catch (err) {
            Alert.alert('Gagal Memuat', err.message || 'Tidak dapat memuat catatan keuangan.');
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, []);

    useFocusEffect(
        useCallback(() => {
            loadFinance(selectedMonthRef.current, activeTypeRef.current);
        }, [loadFinance])
    );

    const handleChangeMonth = (delta) => {
        const nextMonth = shiftMonthString(selectedMonth, delta);
        selectedMonthRef.current = nextMonth;
        setSelectedMonth(nextMonth);
        loadFinance(nextMonth, activeType);
    };

    const handleChangeType = (nextType) => {
        if (nextType === activeType) return;
        activeTypeRef.current = nextType;
        setActiveType(nextType);
        loadFinance(selectedMonth, nextType);
    };

    const handleSave = async (payload, txId) => {
        if (txId) {
            await financeApi.update(txId, payload);
        } else {
            await financeApi.create(payload);
        }
        await loadFinance(selectedMonth, activeType);
    };

    const openTxMenu = (tx) => {
        Alert.alert(tx.title, formatRupiah(tx.amount), [
            {
                text: 'Edit Catatan',
                onPress: () => {
                    setEditingTransaction(tx);
                    setModalVisible(true);
                },
            },
            {
                text: 'Hapus',
                style: 'destructive',
                onPress: () =>
                    Alert.alert(
                        'Konfirmasi Hapus',
                        `Hapus catatan "${tx.title}"?`,
                        [
                            { text: 'Batal', style: 'cancel' },
                            {
                                text: 'Hapus',
                                style: 'destructive',
                                onPress: async () => {
                                    try {
                                        await financeApi.remove(tx.id);
                                        await loadFinance(selectedMonth, activeType);
                                    } catch (err) {
                                        Alert.alert('Gagal', err.message || 'Gagal menghapus.');
                                    }
                                },
                            },
                        ]
                    ),
            },
            { text: 'Tutup', style: 'cancel' },
        ]);
    };

    return (
        <SafeAreaView edges={['top']} style={[styles.safe, { backgroundColor: colors.background }]}>
            <View style={styles.header}>
                <View style={styles.headerLeft}>
                    <LinearGradient colors={['#2563eb', '#0ea5e9']} style={styles.headerIcon}>
                        <Wallet size={20} color="#ffffff" strokeWidth={2.4} />
                    </LinearGradient>
                    <View>
                        <Text style={[styles.title, { color: colors.text }]}>Catatan Keuangan</Text>
                        <Text style={[styles.subtitle, { color: colors.textMuted }]}>
                            Pantau pemasukan & pengeluaran Anda
                        </Text>
                    </View>
                </View>

                <Pressable
                    onPress={() => {
                        setEditingTransaction(null);
                        setModalVisible(true);
                    }}
                    accessibilityLabel="Catat transaksi baru"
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
                            onRefresh={() => loadFinance(selectedMonth, activeType, true)}
                            tintColor={colors.primary}
                        />
                    }
                >
                    {/* Hero Saldo */}
                    <LinearGradient
                        colors={['#2563eb', '#0284c7', '#0ea5e9']}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 1 }}
                        style={styles.heroCard}
                    >
                        <Text style={styles.heroLabel}>Total Saldo Saat Ini</Text>
                        <Text style={styles.heroValue}>{formatRupiah(summary.balance)}</Text>
                        <Text style={styles.heroNet}>
                            Arus kas {monthLabel || selectedMonth}:{' '}
                            <Text style={{ fontWeight: '800', color: '#ffffff' }}>
                                {summary.month_net >= 0 ? '+' : ''}
                                {formatRupiah(summary.month_net)}
                            </Text>
                        </Text>
                    </LinearGradient>

                    {/* Monthly Income / Expense */}
                    <View style={styles.summaryGrid}>
                        <View
                            style={[
                                styles.summaryCard,
                                { backgroundColor: colors.surface, borderColor: colors.border },
                            ]}
                        >
                            <View style={styles.summaryTop}>
                                <Text style={[styles.summaryLabel, { color: colors.textMuted }]}>
                                    Pemasukan
                                </Text>
                                <View
                                    style={[
                                        styles.summaryIconBox,
                                        { backgroundColor: colors.emeraldSoft },
                                    ]}
                                >
                                    <TrendingUp size={15} color={colors.emerald} />
                                </View>
                            </View>
                            <Text
                                numberOfLines={1}
                                style={[styles.summaryAmount, { color: colors.emerald }]}
                            >
                                {formatRupiah(summary.month_income)}
                            </Text>
                        </View>

                        <View
                            style={[
                                styles.summaryCard,
                                { backgroundColor: colors.surface, borderColor: colors.border },
                            ]}
                        >
                            <View style={styles.summaryTop}>
                                <Text style={[styles.summaryLabel, { color: colors.textMuted }]}>
                                    Pengeluaran
                                </Text>
                                <View
                                    style={[
                                        styles.summaryIconBox,
                                        { backgroundColor: colors.roseSoft },
                                    ]}
                                >
                                    <TrendingDown size={15} color={colors.rose} />
                                </View>
                            </View>
                            <Text
                                numberOfLines={1}
                                style={[styles.summaryAmount, { color: colors.rose }]}
                            >
                                {formatRupiah(summary.month_expense)}
                            </Text>
                        </View>
                    </View>

                    {/* Month Selector */}
                    <View
                        style={[
                            styles.monthCard,
                            { backgroundColor: colors.surface, borderColor: colors.border },
                        ]}
                    >
                        <Pressable
                            onPress={() => handleChangeMonth(-1)}
                            hitSlop={10}
                            style={[styles.monthBtn, { backgroundColor: colors.surfaceAlt }]}
                        >
                            <ChevronLeft size={17} color={colors.textSecondary} />
                        </Pressable>
                        <View style={styles.monthCenter}>
                            <Calendar size={15} color={colors.primary} />
                            <Text style={[styles.monthText, { color: colors.text }]}>
                                {monthLabel || selectedMonth}
                            </Text>
                        </View>
                        <Pressable
                            onPress={() => handleChangeMonth(1)}
                            hitSlop={10}
                            style={[styles.monthBtn, { backgroundColor: colors.surfaceAlt }]}
                        >
                            <ChevronRight size={17} color={colors.textSecondary} />
                        </Pressable>
                    </View>

                    {/* Filter Chips */}
                    <View style={styles.filterRow}>
                        {TYPE_CHIPS.map((c) => {
                            const active = activeType === c.id;
                            return (
                                <Pressable
                                    key={c.id}
                                    onPress={() => handleChangeType(c.id)}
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
                                    <Text
                                        style={{
                                            fontSize: 12,
                                            fontWeight: '700',
                                            color: active ? '#ffffff' : colors.textSecondary,
                                        }}
                                    >
                                        {c.label}
                                    </Text>
                                </Pressable>
                            );
                        })}
                    </View>

                    {/* Category Breakdown */}
                    {categoryBreakdown.length > 0 && activeType !== 'income' && (
                        <View
                            style={[
                                styles.card,
                                { backgroundColor: colors.surface, borderColor: colors.border },
                            ]}
                        >
                            <Text
                                style={[
                                    styles.sectionTitle,
                                    { color: colors.text, marginBottom: 10 },
                                ]}
                            >
                                Pengeluaran per Kategori
                            </Text>
                            <View style={{ gap: 9 }}>
                                {categoryBreakdown.map((item) => (
                                    <View key={item.category}>
                                        <View style={styles.distHeader}>
                                            <Text
                                                style={{
                                                    fontSize: 12,
                                                    fontWeight: '700',
                                                    color: colors.text,
                                                }}
                                            >
                                                {item.category}
                                            </Text>
                                            <Text
                                                style={{
                                                    fontSize: 11.5,
                                                    fontWeight: '700',
                                                    color: colors.textMuted,
                                                }}
                                            >
                                                {formatRupiah(item.total)} ({item.percentage}%)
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
                                                        backgroundColor:
                                                            item.color || colors.primary,
                                                    },
                                                ]}
                                            />
                                        </View>
                                    </View>
                                ))}
                            </View>
                        </View>
                    )}

                    {/* Transactions List */}
                    {transactions.length === 0 ? (
                        <View
                            style={[
                                styles.emptyCard,
                                { backgroundColor: colors.surface, borderColor: colors.border },
                            ]}
                        >
                            <Wallet size={32} color={colors.primary} />
                            <Text style={[styles.emptyTitle, { color: colors.text }]}>
                                Belum Ada Transaksi
                            </Text>
                            <Text style={[styles.emptyDesc, { color: colors.textMuted }]}>
                                Ketuk tombol + di kanan atas untuk mencatat pemasukan atau
                                pengeluaran.
                            </Text>
                        </View>
                    ) : (
                        <View style={{ gap: 8 }}>
                            <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>
                                Riwayat Transaksi ({transactions.length})
                            </Text>
                            {transactions.map((tx) => {
                                const isIncome = tx.type === 'income';
                                return (
                                    <Pressable
                                        key={tx.id}
                                        onPress={() => openTxMenu(tx)}
                                        style={[
                                            styles.txCard,
                                            {
                                                backgroundColor: colors.surface,
                                                borderColor: colors.border,
                                            },
                                        ]}
                                    >
                                        <View style={styles.txLeft}>
                                            <View
                                                style={[
                                                    styles.txIconBox,
                                                    {
                                                        backgroundColor: isIncome
                                                            ? colors.emeraldSoft
                                                            : colors.roseSoft,
                                                    },
                                                ]}
                                            >
                                                {isIncome ? (
                                                    <ArrowDownLeft
                                                        size={18}
                                                        color={colors.emerald}
                                                    />
                                                ) : (
                                                    <ArrowUpRight size={18} color={colors.rose} />
                                                )}
                                            </View>
                                            <View style={{ flex: 1 }}>
                                                <Text
                                                    numberOfLines={1}
                                                    style={[styles.txTitle, { color: colors.text }]}
                                                >
                                                    {tx.title}
                                                </Text>
                                                <Text
                                                    numberOfLines={1}
                                                    style={[
                                                        styles.txMeta,
                                                        { color: colors.textMuted },
                                                    ]}
                                                >
                                                    {tx.category} •{' '}
                                                    {formatShortDate(tx.transaction_date)}
                                                </Text>
                                            </View>
                                        </View>

                                        <View style={styles.txRight}>
                                            <Text
                                                style={[
                                                    styles.txAmount,
                                                    {
                                                        color: isIncome
                                                            ? colors.emerald
                                                            : colors.rose,
                                                    },
                                                ]}
                                            >
                                                {isIncome ? '+' : '-'}
                                                {formatRupiah(tx.amount)}
                                            </Text>
                                            <MoreVertical size={16} color={colors.textFaint} />
                                        </View>
                                    </Pressable>
                                );
                            })}
                        </View>
                    )}
                </ScrollView>
            )}

            <TransactionFormModal
                visible={modalVisible}
                transaction={editingTransaction}
                categories={categories}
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
        paddingBottom: 12,
    },
    headerLeft: { flexDirection: 'row', alignItems: 'center', gap: 10 },
    headerIcon: {
        width: 40,
        height: 40,
        borderRadius: 14,
        alignItems: 'center',
        justifyContent: 'center',
    },
    title: { fontSize: 18, fontWeight: '900', letterSpacing: -0.4 },
    subtitle: { fontSize: 12, marginTop: 1 },
    monthCard: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        borderRadius: 16,
        borderWidth: 1,
        paddingHorizontal: 10,
        paddingVertical: 8,
    },
    monthBtn: {
        width: 34,
        height: 34,
        borderRadius: 11,
        alignItems: 'center',
        justifyContent: 'center',
    },
    monthCenter: { flexDirection: 'row', alignItems: 'center', gap: 7 },
    monthText: { fontSize: 13.5, fontWeight: '800', textTransform: 'capitalize' },
    addBtn: {
        width: 40,
        height: 40,
        borderRadius: 14,
        alignItems: 'center',
        justifyContent: 'center',
    },
    scrollBody: { paddingHorizontal: 16, paddingBottom: 24, gap: 14 },
    heroCard: {
        borderRadius: 20,
        paddingHorizontal: 16,
        paddingVertical: 15,
        shadowColor: '#0284c7',
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.22,
        shadowRadius: 12,
        elevation: 5,
    },
    heroLabel: { color: '#e0f2fe', fontSize: 12, fontWeight: '600' },
    heroValue: {
        color: '#ffffff',
        fontSize: 26,
        fontWeight: '900',
        letterSpacing: -0.6,
        marginTop: 4,
    },
    heroNet: { color: 'rgba(224,242,254,0.9)', fontSize: 12, marginTop: 6 },
    summaryGrid: { flexDirection: 'row', gap: 10 },
    summaryCard: {
        flex: 1,
        borderRadius: 18,
        borderWidth: 1,
        padding: 13,
    },
    summaryTop: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 6,
    },
    summaryLabel: { fontSize: 12, fontWeight: '700' },
    summaryIconBox: {
        width: 28,
        height: 28,
        borderRadius: 10,
        alignItems: 'center',
        justifyContent: 'center',
    },
    summaryAmount: { fontSize: 15, fontWeight: '900' },
    filterRow: { flexDirection: 'row', gap: 8 },
    chip: {
        paddingHorizontal: 14,
        paddingVertical: 8,
        borderRadius: 999,
        borderWidth: 1,
    },
    card: { borderRadius: 18, borderWidth: 1, padding: 14 },
    sectionTitle: { fontSize: 12.5, fontWeight: '800', paddingHorizontal: 2 },
    distHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 },
    distTrack: { height: 7, borderRadius: 999, overflow: 'hidden' },
    distFill: { height: '100%', borderRadius: 999 },
    emptyCard: {
        borderRadius: 22,
        borderWidth: 1,
        padding: 28,
        alignItems: 'center',
    },
    emptyTitle: { fontSize: 16, fontWeight: '800', marginTop: 10 },
    emptyDesc: { fontSize: 12.5, textAlign: 'center', marginTop: 4, lineHeight: 18 },
    txCard: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 13,
        paddingVertical: 11,
        borderRadius: 18,
        borderWidth: 1,
        gap: 10,
    },
    txLeft: { flexDirection: 'row', alignItems: 'center', gap: 11, flex: 1 },
    txIconBox: {
        width: 38,
        height: 38,
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center',
    },
    txTitle: { fontSize: 13.5, fontWeight: '700' },
    txMeta: { fontSize: 11.5, marginTop: 2 },
    txRight: { flexDirection: 'row', alignItems: 'center', gap: 4 },
    txAmount: { fontSize: 13, fontWeight: '900' },
});
