import React, { useEffect } from 'react';
import { useForm } from '@inertiajs/react';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from '@/Components/ui/Dialog';
import { ArrowDownLeft, ArrowUpRight, Calendar, Tag } from 'lucide-react';
import { cn, getLocalTodayDateString } from '@/lib/utils';

const QUICK_AMOUNTS = [
    { label: '10rb', value: 10000 },
    { label: '25rb', value: 25000 },
    { label: '50rb', value: 50000 },
    { label: '100rb', value: 100000 },
    { label: '500rb', value: 500000 },
];

export function TransactionFormDrawer({
    open,
    onOpenChange,
    transaction = null,
    categories = { expense: [], income: [] },
}) {
    const isEditing = Boolean(transaction);

    const { data, setData, post, put, processing, errors, reset, clearErrors } = useForm({
        type: 'expense',
        amount: '',
        category: 'Makanan & Minuman',
        title: '',
        notes: '',
        transaction_date: getLocalTodayDateString(),
    });

    useEffect(() => {
        if (transaction) {
            setData({
                type: transaction.type || 'expense',
                amount: String(transaction.amount ?? ''),
                category: transaction.category || 'Lainnya',
                title: transaction.title || '',
                notes: transaction.notes || '',
                transaction_date: transaction.transaction_date
                    ? String(transaction.transaction_date).split('T')[0]
                    : getLocalTodayDateString(),
            });
        } else {
            reset();
            setData({
                type: 'expense',
                amount: '',
                category: categories.expense?.[0]?.name || 'Makanan & Minuman',
                title: '',
                notes: '',
                transaction_date: getLocalTodayDateString(),
            });
        }
        clearErrors();
    }, [transaction, open]);

    const currentCategories =
        data.type === 'income' ? categories.income || [] : categories.expense || [];

    const handleTypeSwitch = (nextType) => {
        const list = nextType === 'income' ? categories.income || [] : categories.expense || [];
        const stillExists = list.some((c) => c.name === data.category);
        setData((prev) => ({
            ...prev,
            type: nextType,
            category: stillExists ? prev.category : list[0]?.name || 'Lainnya',
        }));
    };

    const handleSubmit = (e) => {
        e.preventDefault();

        if (isEditing) {
            put(route('finance.update', transaction.id), {
                preserveScroll: true,
                onSuccess: () => {
                    onOpenChange(false);
                    reset();
                },
            });
        } else {
            post(route('finance.store'), {
                preserveScroll: true,
                onSuccess: () => {
                    onOpenChange(false);
                    reset();
                },
            });
        }
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-h-[88vh] overflow-y-auto no-scrollbar rounded-t-[26px] p-4 sm:p-5 gap-2.5 border-slate-200/80 dark:border-slate-800 bg-white dark:bg-[#111a33]">
                <DialogHeader className="space-y-0.5 pr-7">
                    <DialogTitle className="text-base font-extrabold text-slate-900 dark:text-white">
                        {isEditing ? 'Ubah Catatan Keuangan' : 'Catat Transaksi Baru'}
                    </DialogTitle>
                    <DialogDescription className="text-[11px] text-slate-500 dark:text-slate-400">
                        Catat pemasukan atau pengeluaran agar saldo selalu terpantau.
                    </DialogDescription>
                </DialogHeader>

                <form onSubmit={handleSubmit} className="space-y-2.5">
                    {/* Type Switch */}
                    <div className="grid grid-cols-2 gap-1.5 p-0.5 rounded-xl bg-slate-100 dark:bg-slate-900/80">
                        <button
                            type="button"
                            onClick={() => handleTypeSwitch('expense')}
                            className={cn(
                                'flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-bold transition',
                                data.type === 'expense'
                                    ? 'bg-rose-500 text-white shadow-md shadow-rose-500/25'
                                    : 'text-slate-600 dark:text-slate-400'
                            )}
                        >
                            <ArrowUpRight className="w-3.5 h-3.5" />
                            <span>Pengeluaran</span>
                        </button>
                        <button
                            type="button"
                            onClick={() => handleTypeSwitch('income')}
                            className={cn(
                                'flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-bold transition',
                                data.type === 'income'
                                    ? 'bg-emerald-500 text-white shadow-md shadow-emerald-500/25'
                                    : 'text-slate-600 dark:text-slate-400'
                            )}
                        >
                            <ArrowDownLeft className="w-3.5 h-3.5" />
                            <span>Pemasukan</span>
                        </button>
                    </div>

                    {/* Nominal */}
                    <div>
                        <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">
                            Nominal (Rp) <span className="text-rose-500">*</span>
                        </label>
                        <div className="relative">
                            <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-xs font-black text-slate-400">
                                Rp
                            </span>
                            <input
                                type="number"
                                min="1"
                                step="1"
                                inputMode="numeric"
                                placeholder="50000"
                                value={data.amount}
                                onChange={(e) => setData('amount', e.target.value)}
                                required
                                className="w-full pl-9 pr-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500 text-sm font-extrabold"
                            />
                        </div>
                        <div className="flex flex-wrap gap-1 mt-1.5">
                            {QUICK_AMOUNTS.map((preset) => (
                                <button
                                    key={preset.value}
                                    type="button"
                                    onClick={() => setData('amount', String(preset.value))}
                                    className="px-2 py-0.5 rounded-md text-[10.5px] font-bold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-sky-50 hover:text-sky-600 dark:hover:bg-sky-950/50 transition"
                                >
                                    {preset.label}
                                </button>
                            ))}
                        </div>
                        {errors.amount && (
                            <p className="mt-1 text-xs text-rose-500 font-semibold">
                                {errors.amount}
                            </p>
                        )}
                    </div>

                    {/* Title */}
                    <div>
                        <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">
                            Keterangan <span className="text-rose-500">*</span>
                        </label>
                        <input
                            type="text"
                            placeholder={
                                data.type === 'income'
                                    ? 'Contoh: Gaji bulanan, Proyek freelance'
                                    : 'Contoh: Makan siang, Bensin motor'
                            }
                            value={data.title}
                            onChange={(e) => setData('title', e.target.value)}
                            required
                            className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500 text-xs sm:text-sm font-medium"
                        />
                        {errors.title && (
                            <p className="mt-1 text-xs text-rose-500 font-semibold">
                                {errors.title}
                            </p>
                        )}
                    </div>

                    {/* Category */}
                    <div>
                        <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1 flex items-center gap-1.5">
                            <Tag className="w-3 h-3 text-sky-500" />
                            <span>Kategori</span>
                        </label>
                        <div className="flex flex-wrap gap-1">
                            {currentCategories.map((cat) => {
                                const active = data.category === cat.name;
                                return (
                                    <button
                                        key={cat.name}
                                        type="button"
                                        onClick={() => setData('category', cat.name)}
                                        className={cn(
                                            'px-2.5 py-1 rounded-lg border text-[11px] font-bold transition active:scale-95',
                                            active
                                                ? 'bg-sky-500 text-white border-sky-500 shadow-sm shadow-sky-500/25'
                                                : 'bg-slate-50 dark:bg-slate-900/50 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:border-sky-300'
                                        )}
                                    >
                                        {cat.name}
                                    </button>
                                );
                            })}
                        </div>
                        {errors.category && (
                            <p className="mt-1 text-xs text-rose-500 font-semibold">
                                {errors.category}
                            </p>
                        )}
                    </div>

                    {/* Date */}
                    <div>
                        <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1 flex items-center gap-1.5">
                            <Calendar className="w-3 h-3 text-sky-500" />
                            <span>Tanggal Transaksi</span>
                        </label>
                        <input
                            type="date"
                            value={data.transaction_date}
                            onChange={(e) => setData('transaction_date', e.target.value)}
                            required
                            className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-500 text-xs sm:text-sm font-medium"
                        />
                    </div>

                    {/* Notes */}
                    <div>
                        <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">
                            Catatan (Opsional)
                        </label>
                        <textarea
                            rows={1}
                            placeholder="Catatan tambahan..."
                            value={data.notes}
                            onChange={(e) => setData('notes', e.target.value)}
                            className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500 text-xs sm:text-sm font-medium resize-none"
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={processing}
                        className="w-full py-2.5 px-4 rounded-xl font-bold text-sm bg-gradient-to-r from-blue-600 to-sky-500 text-white shadow-lg shadow-sky-500/30 hover:opacity-95 active:scale-98 transition disabled:opacity-50"
                    >
                        {processing
                            ? 'Menyimpan...'
                            : isEditing
                              ? 'Simpan Perubahan'
                              : 'Simpan Catatan'}
                    </button>
                </form>
            </DialogContent>
        </Dialog>
    );
}
