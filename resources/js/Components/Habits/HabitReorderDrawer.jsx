import React, { useEffect, useState } from 'react';
import { router } from '@inertiajs/react';
import { Reorder, useDragControls } from 'motion/react';
import { ArrowDown, ArrowUp, GripVertical } from 'lucide-react';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from '@/Components/ui/Dialog';
import { HabitIcon } from '@/lib/icons';
import { cn } from '@/lib/utils';

const TIME_LABELS = {
    morning: 'Pagi',
    afternoon: 'Siang',
    evening: 'Malam',
    anytime: 'Kapan Saja',
};

function ReorderHabitRow({ habit, index, total, onMove }) {
    const dragControls = useDragControls();

    return (
        <Reorder.Item
            value={habit}
            dragListener={false}
            dragControls={dragControls}
            whileDrag={{
                scale: 1.02,
                boxShadow: '0 10px 25px -5px rgba(2, 132, 199, 0.22)',
                zIndex: 20,
            }}
            className="flex items-center justify-between gap-2 px-2.5 py-2 rounded-2xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200/80 dark:border-slate-800 select-none"
        >
            <div className="flex items-center gap-2.5 min-w-0 flex-1">
                <button
                    type="button"
                    aria-label={`Geser urutan ${habit.title}`}
                    onPointerDown={(e) => dragControls.start(e)}
                    style={{ touchAction: 'none' }}
                    className="p-1.5 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-200/60 dark:hover:bg-slate-800 cursor-grab active:cursor-grabbing shrink-0"
                >
                    <GripVertical className="w-4 h-4" />
                </button>

                <span className="w-5 text-center text-[11px] font-extrabold text-slate-400 tabular-nums shrink-0">
                    {index + 1}
                </span>

                <div
                    className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0"
                    style={{
                        backgroundColor: `${habit.color || '#0284c7'}18`,
                        color: habit.color || '#0284c7',
                    }}
                >
                    <HabitIcon name={habit.icon} className="w-4 h-4 stroke-[2.2]" />
                </div>

                <div className="min-w-0 flex-1">
                    <p className="text-xs font-bold text-slate-900 dark:text-white truncate">
                        {habit.title}
                    </p>
                    <p className="text-[10px] font-semibold text-slate-400">
                        {TIME_LABELS[habit.time_of_day] || TIME_LABELS.anytime}
                    </p>
                </div>
            </div>

            <div className="flex items-center gap-1 shrink-0">
                <button
                    type="button"
                    onClick={() => onMove(index, -1)}
                    disabled={index === 0}
                    aria-label={`Naikkan ${habit.title}`}
                    className={cn(
                        'w-7 h-7 rounded-lg flex items-center justify-center border border-slate-200/80 dark:border-slate-700 bg-white dark:bg-slate-800 transition',
                        index === 0
                            ? 'opacity-30 cursor-not-allowed text-slate-400'
                            : 'text-slate-600 dark:text-slate-300 hover:border-sky-400 hover:text-sky-600 active:scale-90'
                    )}
                >
                    <ArrowUp className="w-3.5 h-3.5" />
                </button>
                <button
                    type="button"
                    onClick={() => onMove(index, 1)}
                    disabled={index === total - 1}
                    aria-label={`Turunkan ${habit.title}`}
                    className={cn(
                        'w-7 h-7 rounded-lg flex items-center justify-center border border-slate-200/80 dark:border-slate-700 bg-white dark:bg-slate-800 transition',
                        index === total - 1
                            ? 'opacity-30 cursor-not-allowed text-slate-400'
                            : 'text-slate-600 dark:text-slate-300 hover:border-sky-400 hover:text-sky-600 active:scale-90'
                    )}
                >
                    <ArrowDown className="w-3.5 h-3.5" />
                </button>
            </div>
        </Reorder.Item>
    );
}

export function HabitReorderDrawer({ open, onOpenChange, habits = [] }) {
    const [items, setItems] = useState(habits);
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        if (open) {
            setItems(habits);
        }
    }, [open, habits]);

    const moveItem = (index, delta) => {
        const targetIndex = index + delta;
        if (targetIndex < 0 || targetIndex >= items.length) return;
        const next = [...items];
        const [moved] = next.splice(index, 1);
        next.splice(targetIndex, 0, moved);
        setItems(next);
    };

    const handleSave = () => {
        if (saving || items.length === 0) return;
        setSaving(true);
        router.post(
            route('habits.reorder'),
            { habit_ids: items.map((h) => h.id) },
            {
                preserveScroll: true,
                onSuccess: () => onOpenChange(false),
                onFinish: () => setSaving(false),
            }
        );
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-h-[88vh] flex flex-col rounded-t-[26px] p-4 sm:p-5 gap-3 border-slate-200/80 dark:border-slate-800 bg-white dark:bg-[#111a33]">
                <DialogHeader className="pr-7">
                    <DialogTitle className="text-base font-extrabold text-slate-900 dark:text-white">
                        Atur Urutan Habit
                    </DialogTitle>
                    <DialogDescription className="sr-only">
                        Geser pegangan titik atau tekan panah atas/bawah, lalu simpan.
                    </DialogDescription>
                </DialogHeader>

                <div className="flex-1 overflow-y-auto no-scrollbar pr-0.5 max-h-[54vh]">
                    <Reorder.Group
                        axis="y"
                        values={items}
                        onReorder={setItems}
                        className="space-y-1.5"
                    >
                        {items.map((habit, idx) => (
                            <ReorderHabitRow
                                key={habit.id}
                                habit={habit}
                                index={idx}
                                total={items.length}
                                onMove={moveItem}
                            />
                        ))}
                    </Reorder.Group>
                </div>

                <div className="grid grid-cols-2 gap-2.5 pt-1">
                    <button
                        type="button"
                        onClick={() => onOpenChange(false)}
                        disabled={saving}
                        className="py-2.5 px-4 rounded-2xl font-bold text-xs bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 active:scale-95 transition disabled:opacity-50"
                    >
                        Batal
                    </button>
                    <button
                        type="button"
                        onClick={handleSave}
                        disabled={saving || items.length === 0}
                        className="py-2.5 px-4 rounded-2xl font-extrabold text-xs bg-gradient-to-r from-blue-600 to-sky-500 text-white shadow-lg shadow-sky-500/25 hover:opacity-95 active:scale-95 transition disabled:opacity-50"
                    >
                        {saving ? 'Menyimpan...' : 'Simpan Urutan'}
                    </button>
                </div>
            </DialogContent>
        </Dialog>
    );
}
