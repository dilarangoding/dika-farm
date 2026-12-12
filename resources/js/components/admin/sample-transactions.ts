import { formatRupiah } from '@/lib/currency';

/**
 * TEMPORARY PRESENTATION FIXTURES shared by the Dashboard and Riwayat
 * Transaksi (Phase 7A). The rows are the sample rows of the approved finals
 * (Admin · Riwayat Transaksi, Admin · Dashboard): names, numbers, amounts and
 * statuses are NOT real customers or financial records, and phone numbers are
 * masked as in the finals. Two rows (Bu Rara, Bu Heni) come from the Dashboard
 * "Belum lunas" list and are appended after the history's first eight rows.
 * No identifiers beyond `id`, no stock or ledger fields are defined. Replace
 * with Inertia page props in the backend phase.
 */
export type PaymentStatus = 'Lunas' | 'DP' | 'Belum Dibayar';
export type OrderStatus = 'Disiapkan' | 'Selesai';
export type ReceivingLabel = 'Ambil di lokasi' | 'Kirim ke alamat';

export type SampleTransaction = {
    id: string;
    /** ISO date (yyyy-mm-dd), local calendar date. */
    date: string;
    buyer: string;
    /** Second line under the buyer: city and/or masked phone. */
    contact: string;
    items: readonly { product: string; quantity: number }[];
    receiving: ReceivingLabel;
    total: number;
    payment: PaymentStatus;
    /** Amount already received for a DP transaction. */
    paid?: number;
    order: OrderStatus;
};

export const sampleTransactions: readonly SampleTransaction[] = [
    { id: 'trx-bu-sri-wahyuni', date: '2026-12-06', buyer: 'Bu Sri Wahyuni', contact: '0812 ••••1204', items: [{ product: 'Kopi Arabika', quantity: 200 }], receiving: 'Ambil di lokasi', total: 1000000, payment: 'Lunas', order: 'Disiapkan' },
    { id: 'trx-pak-joko', date: '2026-12-05', buyer: 'Pak Joko', contact: 'Purwokerto · 0857 ••••3310', items: [{ product: 'Aren', quantity: 150 }], receiving: 'Kirim ke alamat', total: 1350000, payment: 'Lunas', order: 'Selesai' },
    { id: 'trx-bu-rina', date: '2026-12-04', buyer: 'Bu Rina', contact: 'Cilacap · 0821 ••••7781', items: [{ product: 'Kopi Arabika', quantity: 300 }, { product: 'Aren', quantity: 100 }], receiving: 'Kirim ke alamat', total: 2500000, payment: 'DP', paid: 1000000, order: 'Disiapkan' },
    { id: 'trx-kelompok-tani-makmur', date: '2026-12-03', buyer: 'Kelompok Tani Makmur', contact: '0813 ••••5520', items: [{ product: 'Aren', quantity: 500 }], receiving: 'Kirim ke alamat', total: 4000000, payment: 'Belum Dibayar', order: 'Disiapkan' },
    { id: 'trx-mas-fajar', date: '2026-12-02', buyer: 'Mas Fajar', contact: '0896 ••••0412', items: [{ product: 'Dukuh', quantity: 40 }], receiving: 'Ambil di lokasi', total: 600000, payment: 'Lunas', order: 'Selesai' },
    { id: 'trx-pak-darto', date: '2026-12-01', buyer: 'Pak Darto', contact: '0852 ••••9087', items: [{ product: 'Mahoni', quantity: 250 }], receiving: 'Ambil di lokasi', total: 750000, payment: 'Belum Dibayar', order: 'Disiapkan' },
    { id: 'trx-toko-tani-subur', date: '2026-11-30', buyer: 'Toko Tani Subur', contact: 'Ajibarang · 0878 ••••2245', items: [{ product: 'Sengon', quantity: 400 }], receiving: 'Kirim ke alamat', total: 1000000, payment: 'Lunas', order: 'Selesai' },
    { id: 'trx-cv-kopi-serayu', date: '2026-11-28', buyer: 'CV Kopi Serayu', contact: 'Banjarnegara · 0811 ••••6630', items: [{ product: 'Kopi Arabika', quantity: 1200 }], receiving: 'Kirim ke alamat', total: 6000000, payment: 'DP', paid: 3000000, order: 'Disiapkan' },
    { id: 'trx-bu-rara', date: '2026-12-04', buyer: 'Bu Rara · Cilacap', contact: '', items: [{ product: 'Kopi Arabika', quantity: 300 }, { product: 'Aren', quantity: 100 }], receiving: 'Kirim ke alamat', total: 2500000, payment: 'DP', paid: 1000000, order: 'Disiapkan' },
    { id: 'trx-bu-heni', date: '2026-12-04', buyer: 'Bu Heni', contact: '', items: [{ product: 'Kopi Arabika', quantity: 300 }, { product: 'Aren', quantity: 100 }], receiving: 'Kirim ke alamat', total: 2500000, payment: 'DP', paid: 1000000, order: 'Disiapkan' },
];

/** Sample "today" of the finals (Minggu, 6 Desember 2026), used where the finals show a date. */
export const sampleToday = new Date(2026, 11, 6);

/** Outstanding amount: provisional arithmetic for display only (total − received; 0 when paid in full). */
export function outstandingAmount(transaction: SampleTransaction): number {
    return transaction.payment === 'Lunas' ? 0 : Math.max(0, transaction.total - (transaction.paid ?? 0));
}

export function isUnpaid(transaction: SampleTransaction): boolean {
    return transaction.payment !== 'Lunas';
}

const months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'] as const;

/** "6 Des" for an ISO date. */
export function formatShortDate(iso: string): string {
    const [, month, day] = iso.split('-').map(Number);

    return `${day} ${months[month - 1]}`;
}

/** "4 Desember 2026" for an ISO date. */
export function formatIsoLongDate(iso: string): string {
    const [year, month, day] = iso.split('-').map(Number);

    return new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(year, month - 1, day));
}

/** "Kopi Arabika × 300, Aren × 100". */
export function formatItems(transaction: SampleTransaction): string {
    return transaction.items.map((item) => `${item.product} × ${item.quantity.toLocaleString('id-ID')}`).join(', ');
}

export { formatRupiah };
