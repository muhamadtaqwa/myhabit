import React, { useEffect } from 'react';
import { useForm } from '@inertiajs/react';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from '@/Components/ui/Dialog';
import { Calendar, Flag } from 'lucide-react';
import { cn, getAutoPriorityInfo, getLocalTodayDateString } from '@/lib/utils';

const PRIORITY_BADGE_STYLES = {
    high: 'bg-rose-50 text-rose-600 border-rose-200 dark:bg-rose-950/40 dark:text-rose-400 dark:border-rose-800',
    medium: 'bg-amber-50 text-amber-600 border-amber-200 dark:bg-amber-950/40 dark:text-amber-400 dark:border-amber-800',
    low: 'bg-sky-50 text-sky-600 border-sky-200 dark:bg-sky-950/40 dark:text-sky-400 dark:border-sky-800',
};

export function TaskFormDrawer({ open, onOpenChange, task = null }) {
    const isEditing = Boolean(task);

    const { data, setData, post, put, processing, errors, reset, clearErrors } = useForm({
        title: '',
        description: '',
        due_date: getLocalTodayDateString(),
    });

    useEffect(() => {
        if (task) {
            setData({
                title: task.title || '',
                description: task.description || '',
                due_date: task.due_date ? task.due_date.split('T')[0] : getLocalTodayDateString(),
            });
        } else {
            reset();
            setData('due_date', getLocalTodayDateString());
        }
        clearErrors();
    }, [task, open]);

    const autoPriority = getAutoPriorityInfo(data.due_date);

    const handleSubmit = (e) => {
        e.preventDefault();

        if (isEditing) {
            put(route('tasks.update', task.id), {
                preserveScroll: true,
                onSuccess: () => {
                    onOpenChange(false);
                    reset();
                },
            });
        } else {
            post(route('tasks.store'), {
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
            <DialogContent className="max-h-[90vh] overflow-y-auto no-scrollbar rounded-t-[28px] border-slate-200/80 dark:border-slate-800 bg-white dark:bg-[#111a33]">
                <DialogHeader>
                    <DialogTitle className="text-lg font-extrabold text-slate-900 dark:text-white">
                        {isEditing ? 'Ubah Tugas' : 'Tambah Tugas Baru'}
                    </DialogTitle>
                    <DialogDescription className="text-xs text-slate-500 dark:text-slate-400">
                        {isEditing
                            ? 'Perbarui detail tugas. Prioritas otomatis menyesuaikan jarak hari tenggat.'
                            : 'Prioritas otomatis mengikuti jarak hari tenggat (Hari ini = Tinggi, Besok = Sedang, Lusa+ = Rendah).'}
                    </DialogDescription>
                </DialogHeader>

                <form onSubmit={handleSubmit} className="space-y-4 pt-1">
                    {/* Title */}
                    <div>
                        <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                            Judul Tugas <span className="text-rose-500">*</span>
                        </label>
                        <input
                            type="text"
                            placeholder="Contoh: Kirim laporan bulanan, Beli vitamin, dll"
                            value={data.title}
                            onChange={(e) => setData('title', e.target.value)}
                            required
                            className="w-full px-4 py-3 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500 text-sm font-medium"
                        />
                        {errors.title && (
                            <p className="mt-1 text-xs text-rose-500 font-semibold">{errors.title}</p>
                        )}
                    </div>

                    {/* Due Date */}
                    <div>
                        <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5 flex items-center gap-1.5">
                            <Calendar className="w-3.5 h-3.5 text-sky-500" />
                            <span>Tenggat Waktu</span>
                        </label>
                        <input
                            type="date"
                            value={data.due_date}
                            onChange={(e) => setData('due_date', e.target.value)}
                            className="w-full px-4 py-2.5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-500 text-sm font-medium"
                        />
                    </div>

                    {/* Automatic Priority Preview */}
                    <div className="flex items-center justify-between px-3.5 py-2.5 rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/40">
                        <div className="flex items-center gap-2 text-xs font-bold text-slate-600 dark:text-slate-300">
                            <Flag className="w-3.5 h-3.5 text-sky-500" />
                            <span>Tingkatan Otomatis</span>
                        </div>
                        <span
                            className={cn(
                                'text-[11px] font-extrabold px-2.5 py-1 rounded-xl border',
                                PRIORITY_BADGE_STYLES[autoPriority.level]
                            )}
                        >
                            {autoPriority.label} ({autoPriority.hint})
                        </span>
                    </div>

                    {/* Description */}
                    <div>
                        <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                            Catatan Tambahan (Opsional)
                        </label>
                        <textarea
                            rows={3}
                            placeholder="Detail atau catatan pendukung tugas..."
                            value={data.description}
                            onChange={(e) => setData('description', e.target.value)}
                            className="w-full px-4 py-2.5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500 text-sm font-medium resize-none"
                        />
                    </div>

                    {/* Submit Button */}
                    <div className="pt-2">
                        <button
                            type="submit"
                            disabled={processing}
                            className="w-full py-3.5 px-4 rounded-2xl font-extrabold text-sm bg-gradient-to-r from-blue-600 to-sky-500 text-white shadow-lg shadow-sky-500/30 hover:opacity-95 active:scale-98 transition disabled:opacity-50"
                        >
                            {processing
                                ? 'Menyimpan...'
                                : isEditing
                                ? 'Simpan Perubahan'
                                : 'Simpan Tugas Baru'}
                        </button>
                    </div>
                </form>
            </DialogContent>
        </Dialog>
    );
}
