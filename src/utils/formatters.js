export function formatRupiah(amount) {
    if (!Number.isFinite(amount))
        return 'Rp 0';
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
    })
        .format(amount)
        .replace(/\u00A0/g, ' ');
}
export function generateId(prefix) {
    const randomPart = Math.floor(1000 + Math.random() * 9000);
    const timePart = Date.now().toString().slice(-3);
    return `${prefix}-${randomPart}${timePart}`;
}
export function getRoleLabel(role) {
    switch (role) {
        case 'admin':
            return 'Admin';
        case 'pemilik':
            return 'Pemilik';
        case 'penyewa':
            return 'Penyewa';
    }
}
export function getBookingStatusLabel(status) {
    return status === 'dipesan' ? 'Dipesan' : 'Menunggu Konfirmasi';
}
