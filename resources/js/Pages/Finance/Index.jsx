import React, { useState } from 'react';
import { router } from '@inertiajs/react';
import { AppLayout } from '@/Layouts/AppLayout';
import { ThemeToggle } from '@/Components/ui/ThemeToggle';
import { TransactionFormDrawer } from '@/Components/Finance/TransactionFormDrawer';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/Components/ui/DropdownMenu';
import {
    ArrowDownLeft,
    ArrowUpRight,
    Calendar,
    ChevronLeft,
    ChevronRight,
    MoreVertical,
    Pencil,
    Plus,
    Trash2,
    TrendingDown,
    TrendingUp,
    Wallet,
} from 'lucide-react';
import { cn, formatRupiah, formatShortDate } from '@/lib/utils';

function shiftMonth(monthStr, delta) {
    const [year, month] = monthStr.split('-').map(Number);
    const d = new Date(year, month - 1 + delta, 1);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

export function FinanceHeader({ onOpenNew }) {
    return (
        <header className="sticky md:static top-0 z-30 px-4 pt-[max(1rem,env(safe-area-inset-top))] pb-3 md:px-0 md:pt-2 md:pb-4 bg-white/80 dark:bg-[#0b132b]/80 md:bg-transparent md:dark:bg-transparent backdrop-blur-md md:backdrop-blur-none border-b border-slate-200/80 dark:border-slate-800/80 md:border-b-0">
            <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-10 h-10 shrink-0 rounded-2xl bg-gradient-to-tr from-blue-600 to-sky-500 flex items-center justify-center text-white shadow-md shadow-sky-500/25">
                        <Wallet className="w-5 h-5 stroke-[2.4]" />
                    </div>
                    <div className="min-w-0">
                        <h1 className="text-base md:text-xl font-extrabold md:font-black tracking-tight text-slate-900 dark:text-white leading-tight truncate">
                            Catatan Keuangan
                        </h1>
                    </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                    <div className="md:hidden">
                        <ThemeToggle className="bg-white/80 dark:bg-slate-800/80 border-slate-200/80 dark:border-slate-700/80 shadow-xs" />
                    </div>

                    <button
                        type="button"
                        onClick={onOpenNew}
                        aria-label="Catat transaksi baru"
                        className="inline-flex items-center justify-center w-10 h-10 rounded-2xl bg-gradient-to-r from-blue-600 to-sky-500 text-white shadow-md shadow-sky-500/25 active:scale-95 transition touch-manipulation focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-500"
                    >
                        <Plus className="w-4 h-4 stroke-[2.5]" />
                    </button>
                </div>
            </div>
        </header>
    );
}

export default function FinanceIndex({
    transactions = [],
    selectedMonth,
    monthLabel,
    activeType = 'all',
    summary = {
        balance: 0,
        month_income: 0,
        month_expense: 0,
        month_net: 0,
    },
    categoryBreakdown = [],
    categories = { expense: [], income: [] },
}) {
    const [drawerOpen, setDrawerOpen] = useState(false);
    const [editingTransaction, setEditingTransaction] = useState(null);

    const navigateFilter = (nextMonth, nextType) => {
        router.get(
            route('finance.index'),
            {
                month: nextMonth ?? selectedMonth,
                type: nextType ?? activeType,
            },
            { preserveState: true, preserveScroll: true }
        );
    };

    const handleOpenNew = () => {
        setEditingTransaction(null);
        setDrawerOpen(true);
    };

    const handleEdit = (tx) => {
        setEditingTransaction(tx);
        setDrawerOpen(true);
    };

    const handleDelete = (tx) => {
        if (confirm(`Hapus catatan "${tx.title}" (${formatRupiah(tx.amount)})?`)) {
            router.delete(route('finance.destroy', tx.id), {
                preserveScroll: true,
            });
        }
    };

    const typeFilters = [
        { id: 'all', label: 'Semua' },
        { id: 'expense', label: 'Pengeluaran' },
        { id: 'income', label: 'Pemasukan' },
    ];

    return (
        <AppLayout title="Catatan Keuangan">
            <div className="flex-1 flex flex-col">
                <FinanceHeader onOpenNew={handleOpenNew} />

                <main className="flex-1 px-4 py-2 md:px-0 md:py-1 space-y-2.5">
                    {/* Hero Balance Card + Monthly Income/Expense */}
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-2.5 md:gap-3">
                        <div className="lg:col-span-1 relative overflow-hidden rounded-2xl bg-gradient-to-br from-blue-600 via-sky-600 to-sky-500 text-white px-4 py-3 shadow-lg shadow-sky-500/20 flex flex-col justify-center">
                            <div className="absolute -right-8 -bottom-8 w-32 h-32 rounded-full bg-white/10 blur-2xl pointer-events-none" />
                            <p className="text-[11px] font-semibold text-sky-100">Total Saldo Saat Ini</p>
                            <p className="text-xl sm:text-2xl font-black tracking-tight mt-0.5">
                                {formatRupiah(summary.balance)}
                            </p>
                            <p className="text-[11px] font-medium text-sky-100/90 mt-1">
                                Arus kas {monthLabel}:{' '}
                                <span className="font-bold text-white">
                                    {summary.month_net >= 0 ? '+' : ''}
                                    {formatRupiah(summary.month_net)}
                                </span>
                            </p>
                        </div>

                        <div className="lg:col-span-2 grid grid-cols-2 gap-2.5">
                            <div className="px-3.5 py-2.5 rounded-2xl bg-white dark:bg-[#131d36] border border-slate-200/80 dark:border-slate-800/80 shadow-xs flex flex-col justify-between">
                                <div className="flex items-center justify-between">
                                    <span className="text-xs font-bold text-slate-500 dark:text-slate-400">
                                        Pemasukan
                                    </span>
                                    <div className="w-7 h-7 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-500 flex items-center justify-center">
                                        <TrendingUp className="w-3.5 h-3.5 stroke-[2.3]" />
                                    </div>
                                </div>
                                <p className="text-base sm:text-xl font-black text-emerald-600 dark:text-emerald-400 mt-1 truncate">
                                    {formatRupiah(summary.month_income)}
                                </p>
                            </div>

                            <div className="px-3.5 py-2.5 rounded-2xl bg-white dark:bg-[#131d36] border border-slate-200/80 dark:border-slate-800/80 shadow-xs flex flex-col justify-between">
                                <div className="flex items-center justify-between">
                                    <span className="text-xs font-bold text-slate-500 dark:text-slate-400">
                                        Pengeluaran
                                    </span>
                                    <div className="w-7 h-7 rounded-xl bg-rose-50 dark:bg-rose-950/40 text-rose-500 flex items-center justify-center">
                                        <TrendingDown className="w-3.5 h-3.5 stroke-[2.3]" />
                                    </div>
                                </div>
                                <p className="text-base sm:text-xl font-black text-rose-600 dark:text-rose-400 mt-1 truncate">
                                    {formatRupiah(summary.month_expense)}
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Month Selector */}
                    <div className="flex items-center justify-between px-2.5 py-1.5 rounded-xl bg-white dark:bg-[#131d36] border border-slate-200/80 dark:border-slate-800/80 shadow-xs">
                        <button
                            type="button"
                            onClick={() => navigateFilter(shiftMonth(selectedMonth, -1), activeType)}
                            aria-label="Bulan sebelumnya"
                            className="p-1 rounded-lg text-slate-500 hover:text-slate-800 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 active:scale-95 transition"
                        >
                            <ChevronLeft className="w-4 h-4" />
                        </button>
                        <div className="flex items-center gap-1.5">
                            <Calendar className="w-3.5 h-3.5 text-sky-500" />
                            <span className="text-xs font-extrabold text-slate-800 dark:text-white capitalize">
                                {monthLabel}
                            </span>
                        </div>
                        <button
                            type="button"
                            onClick={() => navigateFilter(shiftMonth(selectedMonth, 1), activeType)}
                            aria-label="Bulan berikutnya"
                            className="p-1 rounded-lg text-slate-500 hover:text-slate-800 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 active:scale-95 transition"
                        >
                            <ChevronRight className="w-4 h-4" />
                        </button>
                    </div>

                    {/* Filter & Category Breakdown */}
                    <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5">
                            {typeFilters.map((f) => (
                                <button
                                    key={f.id}
                                    type="button"
                                    onClick={() => navigateFilter(selectedMonth, f.id)}
                                    className={cn(
                                        'px-3 py-1 rounded-full text-xs font-bold border transition',
                                        activeType === f.id
                                            ? 'bg-sky-500 text-white border-sky-500 shadow-sm shadow-sky-500/25'
                                            : 'bg-white dark:bg-[#131d36] text-slate-600 dark:text-slate-300 border-slate-200/80 dark:border-slate-800 hover:border-sky-300'
                                    )}
                                >
                                    {f.label}
                                </button>
                            ))}
                        </div>
                        <span className="text-xs font-semibold text-slate-400">
                            {transactions.length} transaksi pada {monthLabel}
                        </span>
                    </div>

                    {/* Category Breakdown (if any expenses this month) */}
                    {categoryBreakdown.length > 0 && activeType !== 'income' && (
                        <div className="p-3 rounded-2xl bg-white dark:bg-[#131d36] border border-slate-200/80 dark:border-slate-800/80 shadow-xs space-y-2">
                            <h2 className="text-xs font-extrabold text-slate-700 dark:text-slate-200">
                                Ringkasan Pengeluaran per Kategori
                            </h2>
                            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-2.5">
                                {categoryBreakdown.map((item) => (
                                    <div key={item.category} className="space-y-1">
                                        <div className="flex items-center justify-between text-xs">
                                            <span className="font-bold text-slate-700 dark:text-slate-200 truncate pr-2">
                                                {item.category}
                                            </span>
                                            <span className="font-bold text-slate-500 dark:text-slate-400 shrink-0">
                                                {formatRupiah(item.total)} ({item.percentage}%)
                                            </span>
                                        </div>
                                        <div className="h-1.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                                            <div
                                                className="h-full rounded-full"
                                                style={{
                                                    width: `${Math.max(4, item.percentage)}%`,
                                                    backgroundColor: item.color,
                                                }}
                                            />
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Transactions List */}
                    {transactions.length === 0 ? (
                        <div className="py-8 px-5 text-center bg-white dark:bg-[#131d36] rounded-2xl border border-slate-200/80 dark:border-slate-800/80 shadow-xs flex flex-col items-center">
                            <div className="w-12 h-12 rounded-2xl bg-sky-50 dark:bg-sky-950/40 text-sky-500 flex items-center justify-center mb-2.5">
                                <Wallet className="w-6 h-6 stroke-[2]" />
                            </div>
                            <h2 className="text-sm font-extrabold text-slate-900 dark:text-white">
                                Belum Ada Catatan Keuangan
                            </h2>
                            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-xs">
                                Mulai catat pemasukan atau pengeluaran Anda di bulan {monthLabel}.
                            </p>
                            <button
                                type="button"
                                onClick={handleOpenNew}
                                className="mt-3 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl font-bold text-xs bg-gradient-to-r from-blue-600 to-sky-500 text-white shadow-lg shadow-sky-500/30 active:scale-95 transition"
                            >
                                <Plus className="w-4 h-4 stroke-[2.5]" />
                                <span>Catat Transaksi Pertama</span>
                            </button>
                        </div>
                    ) : (
                        <div className="space-y-2 md:grid md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 md:gap-2.5 md:space-y-0">
                            {transactions.map((tx) => {
                                const isIncome = tx.type === 'income';
                                return (
                                    <div
                                        key={tx.id}
                                        className="flex items-center justify-between gap-2.5 px-3 py-2 rounded-2xl bg-white dark:bg-[#131d36] border border-slate-200/80 dark:border-slate-800/80 shadow-xs"
                                    >
                                        <div className="flex items-center gap-2.5 min-w-0 flex-1">
                                            <div
                                                className={cn(
                                                    'w-9 h-9 rounded-xl flex items-center justify-center shrink-0',
                                                    isIncome
                                                        ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-500'
                                                        : 'bg-rose-50 dark:bg-rose-950/40 text-rose-500'
                                                )}
                                            >
                                                {isIncome ? (
                                                    <ArrowDownLeft className="w-4.5 h-4.5 stroke-[2.3]" />
                                                ) : (
                                                    <ArrowUpRight className="w-4.5 h-4.5 stroke-[2.3]" />
                                                )}
                                            </div>
                                            <div className="min-w-0 flex-1">
                                                <h3 className="text-sm font-bold text-slate-900 dark:text-white truncate">
                                                    {tx.title}
                                                </h3>
                                                <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                                                    {tx.category} • {formatShortDate(tx.transaction_date)}
                                                </p>
                                            </div>
                                        </div>

                                        <div className="flex items-center gap-1 shrink-0">
                                            <span
                                                className={cn(
                                                    'text-xs sm:text-sm font-black',
                                                    isIncome
                                                        ? 'text-emerald-600 dark:text-emerald-400'
                                                        : 'text-rose-600 dark:text-rose-400'
                                                )}
                                            >
                                                {isIncome ? '+' : '-'}
                                                {formatRupiah(tx.amount)}
                                            </span>

                                            <DropdownMenu>
                                                <DropdownMenuTrigger className="p-1 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200">
                                                    <MoreVertical className="w-4 h-4" />
                                                </DropdownMenuTrigger>
                                                <DropdownMenuContent
                                                    align="end"
                                                    className="rounded-2xl p-1.5 shadow-xl border-slate-200 dark:border-slate-800"
                                                >
                                                    <DropdownMenuItem
                                                        onClick={() => handleEdit(tx)}
                                                        className="rounded-xl py-2"
                                                    >
                                                        <Pencil className="w-3.5 h-3.5 mr-2 text-slate-500" />
                                                        Edit
                                                    </DropdownMenuItem>
                                                    <DropdownMenuSeparator className="bg-slate-100 dark:bg-slate-800" />
                                                    <DropdownMenuItem
                                                        onClick={() => handleDelete(tx)}
                                                        className="text-rose-600 dark:text-rose-400 rounded-xl py-2"
                                                    >
                                                        <Trash2 className="w-3.5 h-3.5 mr-2 text-rose-500" />
                                                        Hapus
                                                    </DropdownMenuItem>
                                                </DropdownMenuContent>
                                            </DropdownMenu>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </main>
            </div>

            <TransactionFormDrawer
                open={drawerOpen}
                onOpenChange={setDrawerOpen}
                transaction={editingTransaction}
                categories={categories}
            />
        </AppLayout>
    );
}
