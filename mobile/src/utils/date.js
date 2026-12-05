const DAYS_ID = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
const MONTHS_ID = [
    'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
    'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
];

export function getTodayDateString() {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
}

export function formatIndonesianDate(dateStr) {
    if (!dateStr) return '';
    const parts = String(dateStr).split('-').map(Number);
    if (parts.length !== 3 || parts.some(Number.isNaN)) return String(dateStr);

    const [year, month, day] = parts;
    const d = new Date(year, month - 1, day);
    const dayName = DAYS_ID[d.getDay()] || '';
    const monthName = MONTHS_ID[d.getMonth()] || '';
    return `${dayName}, ${day} ${monthName} ${year}`;
}

export function formatShortDate(dateStr) {
    if (!dateStr) return '';
    const parts = String(dateStr).split('-').map(Number);
    if (parts.length !== 3 || parts.some(Number.isNaN)) return String(dateStr);
    const [year, month, day] = parts;
    return `${day} ${MONTHS_ID[month - 1]?.slice(0, 3) || ''} ${year}`;
}

export function getAutoPriorityInfo(dateStr) {
    if (!dateStr || !/^\d{4}-\d{2}-\d{2}/.test(String(dateStr))) {
        return { level: 'low', label: 'Rendah', hint: 'Tanpa tenggat' };
    }
    const cleanDate = String(dateStr).split('T')[0];
    const [y, m, d] = cleanDate.split('-').map(Number);
    const target = new Date(y, m - 1, d);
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
