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
