import React from 'react';
import { Trash2 } from 'lucide-react';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from '@/Components/ui/Dialog';

/**
 * Reusable destructive confirmation dialog styled as a mobile bottom-sheet
 * and centered desktop modal via shared Dialog primitives.
 */
export function ConfirmDialog({
    open,
    onOpenChange,
    title = 'Hapus item ini?',
    description = '',
    confirmLabel = 'Hapus',
    cancelLabel = 'Batal',
    onConfirm,
    processing = false,
}) {
    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-sm rounded-t-3xl sm:rounded-3xl border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131d36] p-5 gap-4">
                <DialogHeader className="text-left pr-6">
                    <div className="flex items-start gap-3">
                        <div className="w-11 h-11 shrink-0 rounded-2xl bg-rose-50 dark:bg-rose-950/40 text-rose-600 flex items-center justify-center">
                            <Trash2 className="w-5 h-5 stroke-[2.2]" />
                        </div>
                        <div className="min-w-0">
                            <DialogTitle className="text-base font-extrabold text-slate-900 dark:text-white">
                                {title}
                            </DialogTitle>
                            {description && (
                                <DialogDescription className="mt-1 text-sm text-slate-500 dark:text-slate-400 break-words">
                                    {description}
                                </DialogDescription>
                            )}
                        </div>
                    </div>
                </DialogHeader>

                <div className="grid grid-cols-2 gap-3 pt-1">
                    <button
                        type="button"
                        onClick={() => onOpenChange(false)}
                        disabled={processing}
                        className="h-11 rounded-2xl text-sm font-bold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 active:scale-95 transition touch-manipulation disabled:opacity-50"
                    >
                        {cancelLabel}
                    </button>
                    <button
                        type="button"
                        onClick={onConfirm}
                        disabled={processing}
                        className="h-11 rounded-2xl text-sm font-bold bg-rose-600 hover:bg-rose-700 text-white active:scale-95 transition touch-manipulation disabled:opacity-50"
                    >
                        {processing ? 'Menghapus...' : confirmLabel}
                    </button>
                </div>
            </DialogContent>
        </Dialog>
    );
}
