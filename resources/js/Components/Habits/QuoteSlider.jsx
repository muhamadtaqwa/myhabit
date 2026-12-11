import React, { useEffect, useState } from 'react';
import { AnimatePresence, m, useReducedMotion } from 'motion/react';
import { cn } from '@/lib/utils';

const DAILY_QUOTES = [
    'Konsistensi kecil setiap hari jauh lebih kuat daripada niat besar yang hanya sesekali.',
    'Disiplin bukan tentang sempurna setiap hari, tapi tentang kembali bangkit saat terlewat.',
    'Kendalikan pengeluaran kecil hari ini agar ketenangan finansialmu terjaga esok hari.',
    'Fokus selesaikan satu tugas prioritas sebelum berpindah ke pekerjaan berikutnya.',
    'Kebiasaan baik terasa berat di awal, namun menjadi penopang hidup di masa depan.',
    'Uang yang tercatat rapi memberi kendali penuh atas prioritas hidupmu.',
    'Jangan menunggu mood baik untuk bergerak; mulai lima menit, ritme akan mengikuti.',
    'Menyisihkan sedikit di awal jauh lebih mudah daripada menyesali yang habis di akhir.',
];

const slideVariants = {
    enter: (direction) => ({
        x: direction > 0 ? '100%' : '-100%',
        opacity: 0.35,
    }),
    center: {
        x: '0%',
        opacity: 1,
    },
    exit: (direction) => ({
        x: direction > 0 ? '-100%' : '100%',
        opacity: 0.35,
    }),
};

export function QuoteSlider({ quotes = DAILY_QUOTES, intervalMs = 6000 }) {
    const [[index, direction], setSlide] = useState([0, 1]);
    const [isPaused, setIsPaused] = useState(false);
    const shouldReduceMotion = useReducedMotion();

    const total = quotes.length;
    const activeIndex = total > 0 ? ((index % total) + total) % total : 0;

    const paginate = (dir) => {
        setSlide(([prevIndex]) => [prevIndex + dir, dir]);
    };

    const goTo = (targetIndex) => {
        if (targetIndex === activeIndex) return;
        const dir = targetIndex > activeIndex ? 1 : -1;
        setSlide([targetIndex, dir]);
    };

    useEffect(() => {
        if (total <= 1 || isPaused || shouldReduceMotion) return;

        const timer = window.setInterval(() => {
            setSlide(([prevIndex]) => [prevIndex + 1, 1]);
        }, intervalMs);

        return () => window.clearInterval(timer);
    }, [total, isPaused, intervalMs, shouldReduceMotion]);

    if (total === 0) return null;

    return (
        <div
            onMouseEnter={() => setIsPaused(true)}
            onMouseLeave={() => setIsPaused(false)}
            onTouchStart={() => setIsPaused(true)}
            onTouchEnd={() => setIsPaused(false)}
            className="px-3 py-1.5 rounded-2xl bg-white dark:bg-[#131d36] border border-slate-200/80 dark:border-slate-800/80 shadow-xs space-y-1"
            aria-roledescription="carousel"
            aria-label="Kutipan harian"
        >
            <div className="relative overflow-hidden h-8 flex items-center">
                <AnimatePresence initial={false} custom={direction} mode="popLayout">
                    <m.div
                        key={activeIndex}
                        custom={direction}
                        variants={shouldReduceMotion ? undefined : slideVariants}
                        initial={shouldReduceMotion ? { opacity: 0 } : 'enter'}
                        animate={shouldReduceMotion ? { opacity: 1 } : 'center'}
                        exit={shouldReduceMotion ? { opacity: 0 } : 'exit'}
                        transition={
                            shouldReduceMotion
                                ? { duration: 0.15 }
                                : {
                                      x: { type: 'spring', stiffness: 340, damping: 34 },
                                      opacity: { duration: 0.2 },
                                  }
                        }
                        drag={total > 1 && !shouldReduceMotion ? 'x' : false}
                        dragConstraints={{ left: 0, right: 0 }}
                        dragElastic={0.2}
                        onDragEnd={(_, info) => {
                            if (info.offset.x < -40 || info.velocity.x < -300) {
                                paginate(1);
                            } else if (info.offset.x > 40 || info.velocity.x > 300) {
                                paginate(-1);
                            }
                        }}
                        className="w-full flex items-center justify-center cursor-grab active:cursor-grabbing select-none touch-pan-y"
                    >
                        <p className="w-full text-center text-[11px] sm:text-xs font-semibold text-slate-700 dark:text-slate-200 leading-tight line-clamp-2">
                            {quotes[activeIndex]}
                        </p>
                    </m.div>
                </AnimatePresence>
            </div>

            {total > 1 && (
                <div className="flex items-center justify-center gap-1">
                    {quotes.map((_, idx) => {
                        const isActive = idx === activeIndex;
                        return (
                            <button
                                key={idx}
                                type="button"
                                onClick={() => goTo(idx)}
                                aria-label={`Slide ${idx + 1}`}
                                className={cn(
                                    'h-1 rounded-full transition-all duration-300',
                                    isActive
                                        ? 'w-4 bg-sky-500'
                                        : 'w-1.5 bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600'
                                )}
                            />
                        );
                    })}
                </div>
            )}
        </div>
    );
}
