import React, { useEffect, useRef, useState } from "react";
import { animate, m, useReducedMotion } from "motion/react";
import { TrendingUp } from "lucide-react";
import { formatIndonesianDate } from "@/lib/utils";

export function HeroProgressCard({
    selectedDate,
    dailySummary = { total: 0, completed: 0, percentage: 0 },
}) {
    const formattedDate = formatIndonesianDate(selectedDate);
    const { total = 0, completed = 0, percentage = 0 } = dailySummary;
    const shouldReduceMotion = useReducedMotion();
    const [displayPercentage, setDisplayPercentage] = useState(
        shouldReduceMotion ? percentage : 0,
    );
    const prevPercentageRef = useRef(shouldReduceMotion ? percentage : 0);

    useEffect(() => {
        if (shouldReduceMotion) {
            setDisplayPercentage(percentage);
            prevPercentageRef.current = percentage;
            return;
        }

        const from = prevPercentageRef.current;
        const controls = animate(from, percentage, {
            duration: 0.55,
            ease: [0.22, 1, 0.36, 1],
            onUpdate: (latest) => {
                prevPercentageRef.current = latest;
                setDisplayPercentage(Math.round(latest));
            },
        });

        return () => controls.stop();
    }, [percentage, shouldReduceMotion]);

    const statusMessage =
        total === 0
            ? "Mulai buat habit pertama untuk melacak konsistensi."
            : percentage === 100
              ? "Luar biasa! Semua habit hari ini telah tuntas."
              : "Terus pertahankan ritme kebiasaan positif Anda.";

    return (
        <m.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.24, ease: "easeOut" }}
            className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-blue-600 via-sky-600 to-sky-500 text-white px-4 py-3.5 shadow-lg shadow-sky-500/20"
        >
            {/* Ambient Background Glow Circles (depth ala modern Pinterest UI) */}
            <div className="absolute -right-10 -bottom-10 w-44 h-44 rounded-full bg-white/10 blur-2xl pointer-events-none" />
            <div className="absolute right-4 -top-8 w-28 h-28 rounded-full bg-sky-300/20 blur-xl pointer-events-none" />

            {/* Top row: Date */}
            <div className="relative z-10 flex items-center justify-between mb-1.5 text-xs">
                <span className="font-semibold text-sky-100/95 text-[11px]">
                    {formattedDate}
                </span>

                <span className="inline-flex items-center gap-1 text-[10px] font-bold text-sky-100 uppercase tracking-wider">
                    <TrendingUp className="w-3.5 h-3.5" />
                </span>
            </div>

            {/* Middle row: Big headline and percentage */}
            <div className="relative z-10 flex items-end justify-between my-1">
                <div>
                    <h2 className="text-xl font-black tracking-tight leading-none">
                        {total > 0
                            ? `${completed} dari ${total} Selesai`
                            : "Belum Ada Habit"}
                    </h2>
                    <m.p
                        key={statusMessage}
                        initial={{ opacity: 0, y: 3 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.18, ease: "easeOut" }}
                        className="text-[11px] text-sky-100/90 font-medium mt-1"
                    >
                        {statusMessage}
                    </m.p>
                </div>

                <div className="text-right">
                    <m.span
                        key={percentage === 100 && total > 0 ? "all-done" : "progress"}
                        initial={percentage === 100 && total > 0 ? { scale: 0.85 } : false}
                        animate={{ scale: 1 }}
                        transition={{ type: "spring", stiffness: 420, damping: 18 }}
                        className="inline-block text-2xl font-black tracking-tighter tabular-nums"
                    >
                        {displayPercentage}%
                    </m.span>
                </div>
            </div>

            {/* Simple Clean Progress Line */}
            <div className="relative z-10 mt-2.5 pt-0.5">
                <div className="h-1 w-full bg-white/25 rounded-full overflow-hidden">
                    <m.div
                        initial={{ width: "0%" }}
                        animate={{ width: `${percentage}%` }}
                        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                        className="h-full bg-white rounded-full"
                    />
                </div>
            </div>
        </m.div>
    );
}
