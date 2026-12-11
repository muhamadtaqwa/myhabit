import React from 'react';
import { m } from 'motion/react';
import { CheckSquare } from 'lucide-react';

export function TaskBreakdownCard({ metrics = {} }) {
    const total = metrics.tasks_total || 0;
    if (total <= 0) {
        return null;
    }

    const completed = metrics.tasks_completed || 0;
    const high = metrics.tasks_high || 0;
    const medium = metrics.tasks_medium || 0;
    const low = metrics.tasks_low || 0;
    const overdue = metrics.tasks_overdue || 0;
    const rate = metrics.tasks_rate || 0;

    const segments = [
        { label: 'Selesai', count: completed, color: '#10b981' },
        { label: 'Tinggi', count: high, color: '#f43f5e' },
        { label: 'Sedang', count: medium, color: '#f59e0b' },
        { label: 'Rendah', count: low, color: '#0ea5e9' },
    ].filter((s) => s.count > 0);

    const size = 98;
    const strokeWidth = 12;
    const radius = (size - strokeWidth) / 2;
    const circumference = 2 * Math.PI * radius;

    let accumulatedRatio = 0;

    return (
        <div className="px-3.5 py-3 rounded-2xl bg-white dark:bg-[#131d36] border border-slate-200/80 dark:border-slate-800/80 shadow-xs flex flex-col justify-between space-y-2.5">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-xl bg-violet-50 dark:bg-violet-950/40 text-violet-500 flex items-center justify-center">
                        <CheckSquare className="w-4 h-4 stroke-[2.2]" />
                    </div>
                    <div>
                        <h2 className="text-xs font-bold text-slate-900 dark:text-white">
                            Progres & Diagram Tugas
                        </h2>
                        <p className="text-[10px] font-medium text-slate-400">
                            {completed} dari {total} selesai
                        </p>
                    </div>
                </div>
                <span className="px-2.5 py-1 rounded-full bg-violet-50 dark:bg-violet-950/40 text-xs font-black text-violet-600 dark:text-violet-400">
                    {rate}%
                </span>
            </div>

            {/* Donut Diagram + Segment Legend */}
            <div className="flex items-center gap-4">
                <div className="relative shrink-0 flex items-center justify-center">
                    <svg width={size} height={size} className="-rotate-90">
                        <circle
                            cx={size / 2}
                            cy={size / 2}
                            r={radius}
                            fill="transparent"
                            stroke="currentColor"
                            strokeWidth={strokeWidth}
                            className="text-slate-100 dark:text-slate-800"
                        />
                        {segments.map((seg, idx) => {
                            const ratio = seg.count / total;
                            const dash = `${ratio * circumference} ${circumference}`;
                            const offset = -(accumulatedRatio * circumference);
                            accumulatedRatio += ratio;
                            return (
                                <m.circle
                                    key={seg.label}
                                    cx={size / 2}
                                    cy={size / 2}
                                    r={radius}
                                    fill="transparent"
                                    stroke={seg.color}
                                    strokeWidth={strokeWidth}
                                    initial={{ strokeDasharray: `0 ${circumference}` }}
                                    animate={{ strokeDasharray: dash }}
                                    transition={{
                                        duration: 0.6,
                                        delay: idx * 0.08,
                                        ease: [0.22, 1, 0.36, 1],
                                    }}
                                    strokeDashoffset={offset}
                                    strokeLinecap="butt"
                                />
                            );
                        })}
                    </svg>
                    <m.div
                        initial={{ opacity: 0, scale: 0.85 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 0.3, delay: 0.15, ease: 'easeOut' }}
                        className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none"
                    >
                        <span className="text-base font-black text-slate-900 dark:text-white leading-none">
                            {rate}%
                        </span>
                        <span className="text-[9px] font-semibold text-slate-400 mt-0.5">
                            Selesai
                        </span>
                    </m.div>
                </div>

                {/* Breakdown grid */}
                <div className="flex-1 grid grid-cols-2 gap-1.5 text-[11px]">
                    <div className="px-2.5 py-1.5 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/25 border border-emerald-200/50 dark:border-emerald-900/40">
                        <span className="text-[10px] font-semibold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                            Selesai
                        </span>
                        <span className="font-black text-emerald-700 dark:text-emerald-300">
                            {completed}
                        </span>
                    </div>
                    <div className="px-2.5 py-1.5 rounded-xl bg-rose-50/70 dark:bg-rose-950/25 border border-rose-200/60 dark:border-rose-900/40">
                        <span className="text-[10px] font-semibold text-rose-600 dark:text-rose-400 flex items-center gap-1">
                            <span className="w-1.5 h-1.5 rounded-full bg-rose-500" />
                            Tinggi{overdue > 0 ? ` (${overdue} telat)` : ''}
                        </span>
                        <span className="font-black text-rose-700 dark:text-rose-300">
                            {high}
                        </span>
                    </div>
                    <div className="px-2.5 py-1.5 rounded-xl bg-amber-50/70 dark:bg-amber-950/20 border border-slate-200/70 dark:border-slate-800">
                        <span className="text-[10px] font-semibold text-amber-600 dark:text-amber-400 flex items-center gap-1">
                            <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                            Sedang
                        </span>
                        <span className="font-black text-slate-800 dark:text-slate-200">
                            {medium}
                        </span>
                    </div>
                    <div className="px-2.5 py-1.5 rounded-xl bg-sky-50/70 dark:bg-sky-950/20 border border-slate-200/70 dark:border-slate-800">
                        <span className="text-[10px] font-semibold text-sky-600 dark:text-sky-400 flex items-center gap-1">
                            <span className="w-1.5 h-1.5 rounded-full bg-sky-500" />
                            Rendah
                        </span>
                        <span className="font-black text-slate-800 dark:text-slate-200">
                            {low}
                        </span>
                    </div>
                </div>
            </div>
        </div>
    );
}
