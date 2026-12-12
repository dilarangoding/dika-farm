import { expenseSummary } from '@/components/admin/sample-expenses';
import { formatRupiah } from '@/lib/currency';
import { catalog, expenses, sales, transactions } from '@/routes/admin';

/**
 * TEMPORARY PRESENTATION DATA for the Dashboard (Admin · Dashboard.png).
 * The figures are the final's sample values (revenue, expenses, profit,
 * counts, rankings): NOT real financial records and NOT derived from the
 * transaction fixtures, so they may disagree with them (the final itself does:
 * it says "4 transaksi" above a six-row list). The "Belum lunas" rows ARE
 * derived from `sampleTransactions`. Replace with page props in the backend phase.
 */
export const dashboardGreeting = {
    description: 'Minggu, 6 Desember 2026 · ringkasan bulan Desember',
} as const;

export const dashboardStats = [
    { icon: 'income', label: 'Pemasukan bulan ini', value: 'Rp18.450.000', description: 'Naik 12% dari November' },
    { icon: 'expense', label: 'Pengeluaran bulan ini', value: formatRupiah(expenseSummary.total), description: '14 catatan · terbesar: polybag' },
    { icon: 'profit', label: 'Laba bersih', value: 'Rp12.330.000', description: 'Pemasukan dikurangi pengeluaran' },
    { icon: 'count', label: 'Transaksi tercatat', value: '32', description: '4 belum lunas' },
] as const;

/** `bar` is the filled share of the track in percent (presentation only). */
export const topSeedlings = [
    { name: 'Kopi Arabika', quantity: 1240, bar: 91 },
    { name: 'Aren', quantity: 860, bar: 63 },
    { name: 'Mahoni', quantity: 520, bar: 38 },
    { name: 'Dukuh', quantity: 180, bar: 13 },
] as const;

export const stockAttention = [
    { name: 'Bibit Aren', note: 'Laris bulan ini, sisa bibit siap jual sedikit', status: 'Terbatas' },
    { name: 'Bibit Mangklid', note: 'Disembunyikan dari tombol pesan', status: 'Habis' },
] as const;

/**
 * TEMPORARY PRESENTATION DATA for the mobile Dashboard (Admin Mobile ·
 * Ringkasan.png). Same sample figures as the desktop where they exist
 * (income, profit, the December expense total), but the mobile final draws a
 * different fourth card ("Belum dibayar" instead of "Transaksi tercatat") and
 * says "9 catatan" where the desktop says "14 catatan"; the two were not
 * reconciled. The mobile stock note of Aren is cut off in the final
 * ("…konfirmasi jum"); the completion below ("…jumlah") is taken from the
 * catalog availability help text. Replace with page props in the backend phase.
 */
export const dashboardMobile = {
    period: 'Ringkasan Desember 2026',
    stats: [
        { label: 'Pemasukan', amount: 18450000, note: '32 transaksi' },
        { label: 'Pengeluaran', amount: expenseSummary.total, note: '9 catatan' },
        { label: 'Laba bersih', amount: 12330000, note: 'Bulan berjalan', tone: 'highlight' },
        { label: 'Belum dibayar', amount: 9250000, note: '4 pembeli' },
    ],
    stockCheck: [
        { name: 'Aren', note: 'Pengunjung diminta konfirmasi jumlah', status: 'Terbatas' },
        { name: 'Mangklid', note: 'Tidak bisa dipesan sementara', status: 'Habis' },
    ],
    topSeedlingsMonth: 'November',
    unpaidLimit: 4,
} as const;

/** Destinations of the Dashboard actions; set when the page exists. */
export const dashboardDestinations: { sales?: string; transactions?: string; expenses?: string; catalog?: string } = {
    sales: sales().url,
    transactions: transactions().url,
    expenses: expenses().url,
    catalog: catalog().url,
};
