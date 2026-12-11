import React, { useState } from 'react';
import { m } from 'motion/react';
import { TrendingDown, TrendingUp, Wallet } from 'lucide-react';
import { cn, formatRupiah } from '@/lib/utils';

export function FinanceTrendChart({ finance = {} }) {
    const trend = finance.monthly_trend || [];
    const [selectedIndex, setSelectedIndex] = useState(
        trend.length > 0 ? trend.length - 1 : 0
    );

    const activeMonth = trend[selectedIndex] || trend[trend.length - 1] || null;
    const maxAmount = Math.max(
        1,
        ...trend.flatMap((m) => [m.income || 0, m.expense || 0])
    );

    const hasAnyData =
        (finance.total_count || 0) > 0 ||
        (finance.balance || 0) !== 0 ||
        trend.some((m) => (m.income || 0) > 0 || (m.expense || 0) > 0);

    const monthIncome = finance.month_income || 0;
    const monthExpense = finance.month_expense || 0;
    const spentPct =
        monthIncome > 0
            ? Math.min(100, Math.round((monthExpense / monthIncome) * 100))
            : monthExpense > 0
              ? 100
              : 0;
    const ringSize = 96;
    const ringStroke = 11;
    const ringRadius = (ringSize - ringStroke) / 2;
    const ringCircumference = 2 * Math.PI * ringRadius;
    const expenseDash = (spentPct / 100) * ringCircumference;

    return (
        <div className="px-3.5 py-3 rounded-2xl bg-white dark:bg-[#131d36] border border-slate-200/80 dark:border-slate-800/80 shadow-xs space-y-2.5">
            {/* Header */}
            <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                    <div className="w-7 h-7 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-500 flex items-center justify-center shrink-0">
                        <Wallet className="w-4 h-4 stroke-[2.2]" />
                    </div>
                    <div className="min-w-0">
                        <h2 className="text-xs font-bold text-slate-900 dark:text-white truncate">
                            Statistik Keuangan
                        </h2>
                        {finance.month_label && (
                            <p className="text-[10px] font-medium text-slate-400 capitalize">
                                {finance.month_label}
                            </p>
                        )}
                    </div>
                </div>

                {(finance.month_income || 0) > 0 && (
                    <span className="px-2.5 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 text-[11px] font-bold shrink-0">
                        Hemat {finance.saving_rate || 0}%
                    </span>
                )}
            </div>

            {/* Ring Gauge Left + 3 Stacked Rows Right */}
            <div className="flex items-center gap-4">
                <div
                    className="relative shrink-0 flex items-center justify-center"
                    title={`Terpakai ${spentPct}% dari pemasukan bulan ini`}
                >
                    <svg width={ringSize} height={ringSize} className="-rotate-90">
                        <circle
                            cx={ringSize / 2}
                            cy={ringSize / 2}
                            r={ringRadius}
                            fill="transparent"
                            stroke="currentColor"
                            strokeWidth={ringStroke}
                            className={
                                monthIncome > 0
                                    ? 'text-emerald-500/25 dark:text-emerald-500/20'
                                    : 'text-slate-100 dark:text-slate-800'
                            }
                        />
                        {monthIncome > 0 && spentPct < 100 && (
                            <circle
                                cx={ringSize / 2}
                                cy={ringSize / 2}
                                r={ringRadius}
                                fill="transparent"
                                stroke="#10b981"
                                strokeWidth={ringStroke}
                                strokeDasharray={`${ringCircumference} ${ringCircumference}`}
                            />
                        )}
                        {spentPct > 0 && (
                            <m.circle
                                cx={ringSize / 2}
                                cy={ringSize / 2}
                                r={ringRadius}
                                fill="transparent"
                                stroke="#f43f5e"
                                strokeWidth={ringStroke}
                                initial={{ strokeDasharray: `0 ${ringCircumference}` }}
                                animate={{ strokeDasharray: `${expenseDash} ${ringCircumference}` }}
                                transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
                                strokeLinecap="round"
                            />
                        )}
                    </svg>
                    <m.div
                        initial={{ opacity: 0, scale: 0.85 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 0.3, delay: 0.15, ease: 'easeOut' }}
                        className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none"
                    >
                        <span className="text-sm font-black text-slate-900 dark:text-white leading-none">
                            {spentPct}%
                        </span>
                        <span className="text-[9px] font-bold text-slate-400 mt-0.5">
                            Keluar
                        </span>
                    </m.div>
                </div>

                <div className="flex-1 flex flex-col gap-1.5 min-w-0">
                    <div className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-800">
                        <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 shrink-0">
                            Saldo Total
                        </span>
                        <span className="text-xs font-black text-slate-900 dark:text-white truncate">
                            {formatRupiah(finance.balance || 0)}
                        </span>
                    </div>
                    <div className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-xl bg-emerald-50/60 dark:bg-emerald-950/25 border border-emerald-200/50 dark:border-emerald-900/40">
                        <span className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1 shrink-0">
                            <TrendingUp className="w-3 h-3 shrink-0" />
                            <span>Pemasukan</span>
                        </span>
                        <span className="text-xs font-black text-emerald-700 dark:text-emerald-300 truncate">
                            {formatRupiah(monthIncome)}
                        </span>
                    </div>
                    <div className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-xl bg-rose-50/60 dark:bg-rose-950/25 border border-rose-200/50 dark:border-rose-900/40">
                        <span className="text-[11px] font-bold text-rose-600 dark:text-rose-400 flex items-center gap-1 shrink-0">
                            <TrendingDown className="w-3 h-3 shrink-0" />
                            <span>Pengeluaran</span>
                        </span>
                        <span className="text-xs font-black text-rose-700 dark:text-rose-300 truncate">
                            {formatRupiah(monthExpense)}
                        </span>
                    </div>
                </div>
            </div>

            {/* 6-Month Cashflow Trend */}
            {!hasAnyData ? (
                <p className="text-xs text-slate-400 text-center py-4">
                    Belum ada transaksi keuangan untuk ditampilkan.
                </p>
            ) : (
                <>
                    {activeMonth && (
                        <m.div
                            key={activeMonth.month}
                            initial={{ opacity: 0, y: 3 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.16, ease: 'easeOut' }}
                            className="px-3 py-1.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 text-[11px]"
                        >
                            <span className="font-extrabold text-slate-800 dark:text-white capitalize">
                                {activeMonth.label} ({activeMonth.month})
                            </span>
                            <div className="flex items-center gap-2.5 font-bold">
                                <span className="text-emerald-600 dark:text-emerald-400">
                                    +{formatRupiah(activeMonth.income)}
                                </span>
                                <span className="text-rose-600 dark:text-rose-400">
                                    -{formatRupiah(activeMonth.expense)}
                                </span>
                            </div>
                        </m.div>
                    )}

                    <div className="grid grid-cols-6 gap-2 h-24 items-end pt-2">
                        {trend.map((item, idx) => {
                            const isSelected = idx === selectedIndex;
                            const incPct =
                                item.income > 0
                                    ? Math.max(10, Math.round((item.income / maxAmount) * 100))
                                    : 4;
                            const expPct =
                                item.expense > 0
                                    ? Math.max(10, Math.round((item.expense / maxAmount) * 100))
                                    : 4;

                            return (
                                <button
                                    key={item.month}
                                    type="button"
                                    onClick={() => setSelectedIndex(idx)}
                                    className={cn(
                                        'h-full flex flex-col items-center justify-end rounded-xl px-1 py-1 transition',
                                        isSelected
                                            ? 'bg-sky-50/80 dark:bg-sky-950/30 ring-1 ring-sky-200 dark:ring-sky-800'
                                            : 'hover:bg-slate-50 dark:hover:bg-slate-800/40'
                                    )}
                                >
                                    <div className="flex-1 w-full flex items-end justify-center gap-1 pb-1">
                                        <m.div
                                            initial={{ height: '0%' }}
                                            animate={{ height: `${incPct}%` }}
                                            transition={{
                                                duration: 0.45,
                                                delay: idx * 0.04,
                                                ease: [0.22, 1, 0.36, 1],
                                            }}
                                            className={cn(
                                                'w-2.5 rounded-t-md',
                                                item.income > 0
                                                    ? 'bg-emerald-500'
                                                    : 'bg-slate-200 dark:bg-slate-700'
                                            )}
                                        />
                                        <m.div
                                            initial={{ height: '0%' }}
                                            animate={{ height: `${expPct}%` }}
                                            transition={{
                                                duration: 0.45,
                                                delay: idx * 0.04 + 0.03,
                                                ease: [0.22, 1, 0.36, 1],
                                            }}
                                            className={cn(
                                                'w-2.5 rounded-t-md',
                                                item.expense > 0
                                                    ? 'bg-rose-500'
                                                    : 'bg-slate-200 dark:bg-slate-700'
                                            )}
                                        />
                                    </div>
                                    <span
                                        className={cn(
                                            'text-[10px] capitalize',
                                            isSelected
                                                ? 'font-extrabold text-sky-600 dark:text-sky-400'
                                                : 'font-semibold text-slate-400'
                                        )}
                                    >
                                        {item.label}
                                    </span>
                                </button>
                            );
                        })}
                    </div>

                    <div className="flex items-center justify-end gap-3 text-[10px] font-bold text-slate-500 dark:text-slate-400 pt-0.5">
                        <span className="inline-flex items-center gap-1">
                            <span className="w-2 h-2 rounded-full bg-emerald-500" />
                            Pemasukan
                        </span>
                        <span className="inline-flex items-center gap-1">
                            <span className="w-2 h-2 rounded-full bg-rose-500" />
                            Pengeluaran
                        </span>
                    </div>
                </>
            )}
        </div>
    );
}
