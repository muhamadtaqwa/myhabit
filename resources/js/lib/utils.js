import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs) {
    return twMerge(clsx(inputs));
}

function parseDateOnly(dateString) {
    if (!dateString) return null;
    const clean = String(dateString).split('T')[0];
    if (!/^\d{4}-\d{2}-\d{2}$/.test(clean)) return null;
    const date = new Date(clean + 'T00:00:00');
    return Number.isNaN(date.getTime()) ? null : date;
}

export function formatIndonesianDate(dateString) {
    const date = parseDateOnly(dateString);
    if (!date) return dateString ? String(dateString) : '';
    return new Intl.DateTimeFormat('id-ID', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric',
    }).format(date);
}

export function getLocalTodayDateString() {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
}

export function formatShortDate(dateString) {
    const date = parseDateOnly(dateString);
    if (!date) return dateString ? String(dateString) : '';
    return new Intl.DateTimeFormat('id-ID', {
        weekday: 'short',
        day: 'numeric',
        month: 'short',
    }).format(date);
}

export function formatRupiah(amount) {
    const num = Number(amount) || 0;
    const prefix = num < 0 ? '-Rp ' : 'Rp ';
    return prefix + Math.abs(Math.round(num)).toLocaleString('id-ID');
}

export function getAutoPriorityInfo(dueDateStr) {
    const target = parseDateOnly(dueDateStr);
    if (!target) {
        return { level: 'low', label: 'Rendah', hint: 'Tanpa tenggat' };
    }
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const diffDays = Math.round((target - today) / (1000 * 60 * 60 * 24));

    if (diffDays < 0) {
        return { level: 'high', label: 'Tinggi', hint: `Terlewat ${Math.abs(diffDays)} hari` };
    }
    if (diffDays === 0) {
        return { level: 'high', label: 'Tinggi', hint: 'Hari ini' };
    }
    if (diffDays === 1) {
        return { level: 'medium', label: 'Sedang', hint: 'Besok' };
    }
    return { level: 'low', label: 'Rendah', hint: `${diffDays} hari lagi` };
}
