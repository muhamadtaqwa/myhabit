import React, { useEffect, useState } from "react";
import { router } from "@inertiajs/react";
import { m } from "motion/react";
import { AppLayout, useHabitDrawer } from "@/Layouts/AppLayout";
import { HabitIcon } from "@/lib/icons";
import { ThemeToggle } from "@/Components/ui/ThemeToggle";
import {
    Archive,
    ArchiveRestore,
    Clock,
    Moon,
    Pencil,
    Plus,
    SlidersHorizontal,
    Sun,
    SunMedium,
    Trash2,
} from "lucide-react";
import { cn } from "@/lib/utils";

const TIME_LABELS = {
    morning: { label: "Pagi", icon: Sun },
    afternoon: { label: "Siang", icon: SunMedium },
    evening: { label: "Malam", icon: Moon },
    anytime: { label: "Kapan Saja", icon: Clock },
};

export function ManageHeader({ onOpenNewHabit }) {
    return (
        <header className="sticky md:static top-0 z-30 px-4 pt-[max(1rem,env(safe-area-inset-top))] pb-3 md:px-0 md:pt-2 md:pb-4 bg-white/80 dark:bg-[#0b132b]/80 md:bg-transparent md:dark:bg-transparent backdrop-blur-md md:backdrop-blur-none border-b border-slate-200/80 dark:border-slate-800/80 md:border-b-0">
            <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-10 h-10 shrink-0 rounded-2xl bg-gradient-to-tr from-blue-600 to-sky-500 flex items-center justify-center text-white shadow-md shadow-sky-500/25">
                        <SlidersHorizontal className="w-5 h-5 stroke-[2.4]" />
                    </div>
                    <div className="min-w-0">
                        <h1 className="text-base md:text-xl font-extrabold md:font-black tracking-tight text-slate-900 dark:text-white leading-tight truncate">
                            Kelola Habit
                        </h1>
                    </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                    <div className="md:hidden">
                        <ThemeToggle className="w-9 h-9 bg-white/80 dark:bg-slate-800/80 border-slate-200/80 dark:border-slate-700/80 shadow-xs" />
                    </div>

                    <button
                        type="button"
                        onClick={onOpenNewHabit}
                        aria-label="Tambah habit baru"
                        className="inline-flex items-center justify-center w-10 h-10 rounded-2xl bg-gradient-to-r from-blue-600 to-sky-500 text-white shadow-md shadow-sky-500/25 active:scale-95 transition touch-manipulation focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-500"
                    >
                        <Plus className="w-4 h-4 stroke-[2.5]" />
                    </button>
                </div>
            </div>
        </header>
    );
}

function ActionButton({
    icon: Icon,
    label,
    onClick,
    tone = "default",
    iconClass,
}) {
    const tones = {
        default:
            "text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800/70 active:bg-slate-200 dark:active:bg-slate-700",
        primary:
            "text-sky-700 dark:text-sky-300 bg-sky-50 dark:bg-sky-950/40 active:bg-sky-100 dark:active:bg-sky-900/50",
        danger: "text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/40 active:bg-rose-100 dark:active:bg-rose-900/50",
    };

    return (
        <button
            type="button"
            onClick={onClick}
            aria-label={label}
            className={cn(
                "flex items-center justify-center gap-1.5 h-9.5 rounded-xl text-xs font-bold transition touch-manipulation",
                "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-500",
                tones[tone],
            )}
        >
            <Icon className={cn("w-3.5 h-3.5 stroke-[2.2]", iconClass)} />
            <span>{label}</span>
        </button>
    );
}

function ConfirmDeleteSheet({ habit, onCancel, onConfirm }) {
    useEffect(() => {
        if (!habit) return;
        const onKey = (e) => e.key === "Escape" && onCancel();
        document.addEventListener("keydown", onKey);
        return () => document.removeEventListener("keydown", onKey);
    }, [habit, onCancel]);

    if (!habit) return null;

    return (
        <div
            className="fixed inset-0 z-50 flex items-end sm:items-center justify-center"
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-title"
        >
            <m.button
                type="button"
                aria-label="Tutup"
                onClick={onCancel}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.16 }}
                className="absolute inset-0 bg-slate-900/50 backdrop-blur-sm"
            />
            <m.div
                initial={{ opacity: 0, y: 20, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ type: "spring", stiffness: 440, damping: 32 }}
                className="relative w-full sm:max-w-sm bg-white dark:bg-[#131d36] rounded-t-3xl sm:rounded-3xl px-5 pt-3 pb-[max(1.25rem,env(safe-area-inset-bottom))] shadow-2xl border-t border-slate-200 dark:border-slate-800"
            >
                <div className="mx-auto mb-4 h-1.5 w-10 rounded-full bg-slate-300 dark:bg-slate-700 sm:hidden" />
                <div className="flex items-start gap-3">
                    <div className="w-11 h-11 shrink-0 rounded-2xl bg-rose-50 dark:bg-rose-950/40 text-rose-600 flex items-center justify-center">
                        <Trash2 className="w-5 h-5 stroke-[2.2]" />
                    </div>
                    <div className="min-w-0">
                        <h2
                            id="delete-title"
                            className="text-base font-extrabold text-slate-900 dark:text-white"
                        >
                            Hapus habit ini?
                        </h2>
                        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400 break-words">
                            “{habit.title}” akan dihapus permanen beserta
                            riwayatnya. Jika ingin menyimpannya, arsipkan saja.
                        </p>
                    </div>
                </div>

                <div className="mt-5 grid grid-cols-2 gap-3">
                    <button
                        type="button"
                        onClick={onCancel}
                        className="h-12 rounded-2xl text-sm font-bold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 active:scale-95 transition touch-manipulation"
                    >
                        Batal
                    </button>
                    <button
                        type="button"
                        onClick={onConfirm}
                        className="h-12 rounded-2xl text-sm font-bold bg-rose-600 text-white active:scale-95 transition touch-manipulation"
                    >
                        Hapus
                    </button>
                </div>
            </m.div>
        </div>
    );
}

function EmptyState({ tab, onCreate }) {
    const isActive = tab === "active";

    return (
        <div className="py-12 px-6 text-center bg-white dark:bg-[#131d36] rounded-3xl border border-slate-200/80 dark:border-slate-800/80">
            <div className="mx-auto mb-4 w-14 h-14 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-400 flex items-center justify-center">
                {isActive ? (
                    <Plus className="w-7 h-7" />
                ) : (
                    <Archive className="w-7 h-7" />
                )}
            </div>
            <p className="text-sm font-bold text-slate-700 dark:text-slate-200">
                {isActive ? "Belum ada habit aktif" : "Arsip masih kosong"}
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                {isActive
                    ? "Mulai dengan satu kebiasaan kecil hari ini."
                    : "Habit yang Anda arsipkan akan muncul di sini."}
            </p>
            {isActive && (
                <button
                    type="button"
                    onClick={onCreate}
                    className="mt-5 inline-flex items-center justify-center gap-1.5 h-11 px-5 rounded-2xl font-bold text-sm bg-gradient-to-r from-blue-600 to-sky-500 text-white shadow-md shadow-sky-500/25 active:scale-95 transition touch-manipulation"
                >
                    <Plus className="w-4 h-4 stroke-[2.5]" />
                    Buat habit pertama
                </button>
            )}
        </div>
    );
}

function HabitCard({ habit, onEdit, onArchive, onDelete }) {
    const timeInfo = TIME_LABELS[habit.time_of_day] || TIME_LABELS.anytime;
    const TimeIcon = timeInfo.icon;
    const color = habit.color || "#0284c7";

    return (
        <m.article
            layout="position"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.18, ease: "easeOut" }}
            className={cn(
                "px-3.5 py-2.5 rounded-2xl bg-white dark:bg-[#131d36] border border-slate-200/80 dark:border-slate-800/80 shadow-sm",
                habit.is_archived && "opacity-90",
            )}
        >
            {/* Ikon & judul */}
            <div className="flex items-center gap-3 min-w-0">
                <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                    style={{ backgroundColor: `${color}1f`, color }}
                >
                    <HabitIcon
                        name={habit.icon}
                        className="w-5 h-5 stroke-[2.2]"
                    />
                </div>
                <div className="min-w-0 flex-1">
                    <h3 className="text-sm font-bold leading-snug text-slate-900 dark:text-white line-clamp-2 break-words">
                        {habit.title}
                    </h3>
                    <div className="mt-0.5 flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                        <span className="inline-flex items-center gap-1 font-semibold text-[11px]">
                            <TimeIcon className="w-3 h-3 text-sky-500" />
                            {timeInfo.label}
                        </span>
                    </div>
                </div>
            </div>

            {/* Aksi: tombol berlabel agar jelas & mudah ditekan di layar sentuh */}
            <div className="mt-2.5 pt-2 border-t border-slate-100 dark:border-slate-800 grid grid-cols-3 gap-1.5">
                <ActionButton
                    icon={Pencil}
                    label="Edit"
                    tone="primary"
                    onClick={onEdit}
                />
                <ActionButton
                    icon={habit.is_archived ? ArchiveRestore : Archive}
                    label={habit.is_archived ? "Aktifkan" : "Arsipkan"}
                    onClick={onArchive}
                    iconClass={
                        habit.is_archived
                            ? "text-emerald-600 dark:text-emerald-400"
                            : undefined
                    }
                />
                <ActionButton
                    icon={Trash2}
                    label="Hapus"
                    tone="danger"
                    onClick={onDelete}
                />
            </div>
        </m.article>
    );
}

function ManageContent({ habits = [] }) {
    const [tab, setTab] = useState("active");
    const [habitToDelete, setHabitToDelete] = useState(null);
    const { openNewHabit, openEditHabit } = useHabitDrawer();

    const activeHabits = habits.filter((h) => !h.is_archived);
    const archivedHabits = habits.filter((h) => h.is_archived);
    const displayedHabits = tab === "active" ? activeHabits : archivedHabits;

    const tabs = [
        { key: "active", label: "Aktif", count: activeHabits.length },
        { key: "archived", label: "Diarsipkan", count: archivedHabits.length },
    ];

    const handleArchiveToggle = (habit) => {
        router.post(
            route("habits.archive", habit.id),
            {},
            { preserveScroll: true },
        );
    };

    const handleConfirmDelete = () => {
        if (!habitToDelete) return;
        router.delete(route("habits.destroy", habitToDelete.id), {
            preserveScroll: true,
            onFinish: () => setHabitToDelete(null),
        });
    };

    return (
        <div className="flex-1 flex flex-col">
            <ManageHeader onOpenNewHabit={openNewHabit} />

            {/* pb besar di mobile agar konten tidak tertutup bottom navigation / home indicator */}
            <main className="flex-1 px-4 md:px-0 pt-4 pb-[calc(6rem+env(safe-area-inset-bottom))] md:pb-8 space-y-4">
                {/* Tabs */}
                <div
                    role="tablist"
                    aria-label="Filter habit"
                    className="flex p-1.5 gap-1 rounded-2xl bg-slate-200/60 dark:bg-[#131d36] w-full md:max-w-md"
                >
                    {tabs.map((t) => {
                        const isActive = tab === t.key;
                        return (
                            <button
                                key={t.key}
                                type="button"
                                role="tab"
                                aria-selected={isActive}
                                onClick={() => setTab(t.key)}
                                className={cn(
                                    "relative flex-1 h-11 text-sm font-bold rounded-xl transition touch-manipulation",
                                    isActive
                                        ? "text-sky-600 dark:text-sky-400"
                                        : "text-slate-500 dark:text-slate-400 active:text-slate-800 dark:active:text-slate-200",
                                )}
                            >
                                {isActive && (
                                    <m.span
                                        layoutId="habits-manage-tab-pill"
                                        transition={{ type: "spring", stiffness: 450, damping: 35 }}
                                        className="absolute inset-0 rounded-xl bg-white dark:bg-slate-800 shadow-sm"
                                    />
                                )}
                                <span className="relative z-10">
                                    {t.label} ({t.count})
                                </span>
                            </button>
                        );
                    })}
                </div>

                {/* Daftar habit */}
                {displayedHabits.length === 0 ? (
                    <EmptyState tab={tab} onCreate={openNewHabit} />
                ) : (
                    <div className="space-y-2 sm:grid sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 gap-3 sm:space-y-0">
                        {displayedHabits.map((habit) => (
                            <HabitCard
                                key={habit.id}
                                habit={habit}
                                onEdit={() => openEditHabit(habit)}
                                onArchive={() => handleArchiveToggle(habit)}
                                onDelete={() => setHabitToDelete(habit)}
                            />
                        ))}
                    </div>
                )}
            </main>

            <ConfirmDeleteSheet
                habit={habitToDelete}
                onCancel={() => setHabitToDelete(null)}
                onConfirm={handleConfirmDelete}
            />
        </div>
    );
}

export default function Index(props) {
    return (
        <AppLayout title="Kelola Kebiasaan" categories={props.categories}>
            <ManageContent {...props} />
        </AppLayout>
    );
}
