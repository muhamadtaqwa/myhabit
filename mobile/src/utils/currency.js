export function formatRupiah(amount) {
    const num = Number(amount) || 0;
    const prefix = num < 0 ? '-Rp ' : 'Rp ';
    return prefix + Math.abs(Math.round(num)).toLocaleString('id-ID');
}

export function getCurrentMonthString() {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    return `${year}-${month}`;
}

export function shiftMonthString(monthStr, delta) {
    const parts = String(monthStr || '').split('-').map(Number);
    const base =
        parts.length === 2 && !parts.some(Number.isNaN)
            ? new Date(parts[0], parts[1] - 1 + delta, 1)
            : new Date();
    const year = base.getFullYear();
    const month = String(base.getMonth() + 1).padStart(2, '0');
    return `${year}-${month}`;
}
