import React, { useState } from 'react';
import { m } from 'motion/react';
import { CalendarDays } from 'lucide-react';
import { cn } from '@/lib/utils';

function getHeatmapTone(percentage, total) {
    if (total === 0 || percentage <= 0) {
        return 'bg-slate-100 dark:bg-slate-800/80 text-slate-400 dark:text-slate-500';
    }
    if (percentage < 40) {
        return 'bg-sky-200 dark:bg-sky-900/70 text-sky-800 dark:text-sky-200';
    }
    if (percentage < 80) {
        return 'bg-sky-400 dark:bg-sky-600 text-white';
    }
    if (percentage < 100) {
        return 'bg-blue-600 dark:bg-sky-500 text-white';
    }
    return 'bg-emerald-500 dark:bg-emerald-500 text-white';
}

export function HabitHeatmapChart({ data = [] }) {
    const todayIdx = data.findIndex((d) => d.is_today);
    const [selectedIdx, setSelectedIdx] = useState(
        todayIdx >= 0 ? todayIdx : Math.max(0, data.length - 1)
    );

    if (!data || data.length === 0) {
        return null;
    }

    const activeDay = data[selectedIdx] || data[data.length - 1];

    return (
        <div className="px-3.5 py-3 rounded-2xl bg-white dark:bg-[#131d36] border border-slate-200/80 dark:border-slate-800/80 shadow-xs space-y-2.5">
            {/* Header + Selected Day Pill */}
            <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-500 flex items-center justify-center">
                        <CalendarDays className="w-4 h-4 stroke-[2.2]" />
                    </div>
                    <div>
                        <h2 className="text-xs font-bold text-slate-900 dark:text-white">
                            Heatmap Konsistensi 30 Hari
                        </h2>
                    </div>
                </div>

                {activeDay && (
                    <m.div
                        key={activeDay.date}
                        initial={{ opacity: 0, y: 3 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.16, ease: 'easeOut' }}
                        className="px-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-[11px] font-bold text-slate-600 dark:text-slate-300"
                    >
                        <span className="text-slate-900 dark:text-white">{activeDay.label}</span>
                        {' • '}
                        <span className="text-sky-600 dark:text-sky-400">
                            {activeDay.completed}/{activeDay.total} ({activeDay.percentage}%)
                        </span>
                    </m.div>
                )}
            </div>

            {/* 30-day grid (10 cols on phone, 15 cols on sm+ desktop) */}
            <div className="grid grid-cols-10 sm:grid-cols-[repeat(15,minmax(0,1fr))] gap-1.5">
                {data.map((day, idx) => {
                    const isSelected = idx === selectedIdx;
                    return (
                        <m.button
                            key={day.date}
                            type="button"
                            onClick={() => setSelectedIdx(idx)}
                            initial={{ opacity: 0, scale: 0.8 }}
                            animate={{ opacity: 1, scale: isSelected ? 1.05 : 1 }}
                            whileTap={{ scale: 0.88 }}
                            transition={{
                                duration: 0.2,
                                delay: idx * 0.008,
                                ease: 'easeOut',
                            }}
                            title={`${day.label}: ${day.completed}/${day.total} (${day.percentage}%)`}
                            aria-label={`${day.label}: ${day.completed} dari ${day.total} selesai`}
                            className={cn(
                                'h-7 rounded-lg text-[10px] font-bold flex items-center justify-center transition-colors',
                                getHeatmapTone(day.percentage, day.total),
                                day.is_today && 'ring-1 ring-sky-500/70',
                                isSelected && 'ring-2 ring-slate-900 dark:ring-white z-10'
                            )}
                        >
                            {day.day_number}
                        </m.button>
                    );
                })}
            </div>

            {/* Scale Legend */}
            <div className="flex items-center justify-end gap-1.5 text-[10px] font-semibold text-slate-400 pt-0.5">
                <span>0%</span>
                <span className="w-2.5 h-2.5 rounded-sm bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700" />
                <span className="w-2.5 h-2.5 rounded-sm bg-sky-200 dark:bg-sky-900/70" />
                <span className="w-2.5 h-2.5 rounded-sm bg-sky-400 dark:bg-sky-600" />
                <span className="w-2.5 h-2.5 rounded-sm bg-blue-600 dark:bg-sky-500" />
                <span className="w-2.5 h-2.5 rounded-sm bg-emerald-500" />
                <span>100%</span>
            </div>
        </div>
    );
}
