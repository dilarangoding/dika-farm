import { formatRupiah } from '@/lib/currency';

/**
 * TEMPORARY REPORT FIXTURES for Laporan Keuangan (Admin · Laporan Keuangan ·
 * Harian / Bulanan / Tahunan / Kustom.png, Phase 7B). These are the finals'
 * sample aggregates, kept as separate typed fixtures: they are NOT derived from
 * `sampleTransactions` / `sampleExpenses`, they are not authoritative
 * calculations, and the sample numbers are only partly consistent with the other
 * fixtures (e.g. "4 transaksi belum lunas / Rp9.250.000" vs the Dashboard rows).
 * Values printed in the finals are exact; chart bars whose values are not
 * printed (some daily bars and the months of the yearly chart other than
 * September–November) are reconstructed: monthly values so that they add up to
 * the quarter totals shown in the table, daily bars read from the chart (±0.1 jt,
 * Estimated; Kamis 3 Des is Rp4.000.000 per the weekly report). The "Mingguan"
 * fixture comes from `Utama.png`, identified by its content (Mingguan segment
 * selected, "30 Nov – 6 Des 2026"); the file name is still unconfirmed with the
 * owner and the image is a content-area export (1192 px wide). Phase 8: the
 * mobile Mingguan final ("30 Nov – 6 Des 2026") carries the same figures, which
 * corroborates that identification. Replace with page props in the backend phase.
 */
export type ReportPeriod = 'daily' | 'weekly' | 'monthly' | 'yearly' | 'custom';

export type ReportChartGroup = { label: string; tooltipTitle: string; income: number; expense: number };

export type ReportData = {
    dateLabel: string;
    /**
     * Wording of the mobile finals (Admin Mobile · Laporan Keuangan · *), which
     * shorten notes, chart titles and axis labels. The numbers are the same
     * fixture values; `chartLabels` has one entry per chart group.
     */
    mobile: {
        revenueNote: string;
        expensesNote: string;
        receivableNote: string;
        chartTitle: string;
        chartSubtitle: string;
        chartLabels: readonly string[];
    };
    stats: {
        revenue: { value: number; note: string };
        expenses: { value: number; note: string };
        profit: { value: number; note: string };
        receivable: { value: number; note: string };
    };
    chart: {
        title: string;
        subtitle: string;
        yMax: number;
        yStep: number;
        groups: readonly ReportChartGroup[];
        /** Group shown with a tooltip at first (as in the final). */
        defaultActive?: number;
        /** When set, all other groups are drawn faded (daily chart). */
        selectedIndex?: number;
    };
    recap: { rows: readonly { name: string; sold?: number; amount: number }[]; total: number };
    breakdown: {
        title: string;
        subtitle: string;
        firstColumn: string;
        columns: readonly [string, string, string];
        rows: readonly { label: string; values: readonly [number | null, number | null, number | null] }[];
        total: { label: string; values: readonly [number, number, number] };
    };
};

const million = 1_000_000;
const m = (value: number): number => Math.round(value * million);

/** "Rp1.350.000", "–" for no value, "–Rp850.000" for a negative balance. */
export function formatReportAmount(value: number | null): string {
    if (value === null) {
        return '–';
    }

    return value < 0 ? `–${formatRupiah(-value)}` : formatRupiah(value);
}

const breakdownSubtitle = 'Angka yang sama dengan grafik, ikut terunduh di CSV dan PDF';
const bibitSubtitle = 'Jumlah polybag terjual dan omzetnya';
export const recapSubtitle = bibitSubtitle;

export const reportData: Record<ReportPeriod, ReportData> = {
    daily: {
        dateLabel: 'Sabtu, 5 Des 2026',
        mobile: {
            revenueNote: '1 transaksi',
            expensesNote: 'Polybag',
            receivableNote: 'Semua lunas',
            chartTitle: 'Tujuh hari terakhir',
            chartSubtitle: 'Hari terpilih penuh, dalam juta rupiah',
            chartLabels: ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'],
        },
        stats: {
            revenue: { value: 1350000, note: '1 transaksi tercatat' },
            expenses: { value: 850000, note: 'Polybag 2.000 lembar' },
            profit: { value: 500000, note: 'Omzet dikurangi pengeluaran' },
            receivable: { value: 0, note: 'Semua transaksi hari ini lunas' },
        },
        chart: {
            title: 'Tujuh hari terakhir',
            subtitle: 'Hari terpilih ditampilkan penuh, dalam juta rupiah',
            yMax: m(5),
            yStep: m(1),
            selectedIndex: 6,
            defaultActive: 6,
            groups: [
                { label: 'Min 29', tooltipTitle: 'Minggu, 29 Nov', income: m(0.05), expense: m(0.05) },
                { label: 'Sen 30', tooltipTitle: 'Senin, 30 Nov', income: m(0.9), expense: m(0.6) },
                { label: 'Sel 1', tooltipTitle: 'Selasa, 1 Des', income: m(0.75), expense: m(1.2) },
                { label: 'Rab 2', tooltipTitle: 'Rabu, 2 Des', income: m(0.6), expense: m(1.05) },
                { label: 'Kam 3', tooltipTitle: 'Kamis, 3 Des', income: m(4.0), expense: m(0.6) },
                { label: 'Jum 4', tooltipTitle: 'Jumat, 4 Des', income: m(2.5), expense: m(0.15) },
                { label: 'Sab 5', tooltipTitle: 'Sabtu, 5 Des', income: m(1.35), expense: m(0.85) },
            ],
        },
        recap: { rows: [{ name: 'Aren', sold: 150, amount: 1200000 }, { name: 'Ongkos kirim', amount: 150000 }], total: 1350000 },
        breakdown: {
            title: 'Catatan hari ini',
            subtitle: 'Penjualan dan pengeluaran tanggal 5 Desember',
            firstColumn: 'Catatan',
            columns: ['Pemasukan', 'Pengeluaran', 'Saldo'],
            rows: [
                { label: 'Penjualan · Pak Joko, Aren × 150', values: [1350000, null, 1350000] },
                { label: 'Pengeluaran · Polybag 20×25 cm', values: [null, 850000, -850000] },
            ],
            total: { label: 'Total 5 Desember', values: [1350000, 850000, 500000] },
        },
    },
    weekly: {
        dateLabel: '30 Nov – 6 Des 2026',
        mobile: {
            revenueNote: '7 transaksi',
            expensesNote: 'Terbesar: benih',
            receivableNote: '3 belum lunas',
            chartTitle: 'Pemasukan dan pengeluaran',
            chartSubtitle: 'Per hari, dalam juta rupiah',
            chartLabels: ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'],
        },
        stats: {
            revenue: { value: 11100000, note: '7 transaksi tercatat' },
            expenses: { value: 4450000, note: 'Terbesar: benih dan perawatan' },
            profit: { value: 6650000, note: 'Omzet dikurangi pengeluaran' },
            receivable: { value: 6250000, note: '3 transaksi belum lunas' },
        },
        chart: {
            title: 'Pemasukan dan pengeluaran per hari',
            subtitle: '30 November – 6 Desember 2026, dalam juta rupiah',
            yMax: m(5),
            yStep: m(1),
            defaultActive: 3,
            groups: [
                { label: 'Sen', tooltipTitle: 'Senin, 30 Nov', income: m(0.9), expense: m(0.6) },
                { label: 'Sel', tooltipTitle: 'Selasa, 1 Des', income: m(0.75), expense: m(1.2) },
                { label: 'Rab', tooltipTitle: 'Rabu, 2 Des', income: m(0.6), expense: m(1.05) },
                { label: 'Kam', tooltipTitle: 'Kamis, 3 Des', income: m(4.0), expense: m(0.6) },
                { label: 'Jum', tooltipTitle: 'Jumat, 4 Des', income: m(2.5), expense: m(0.15) },
                { label: 'Sab', tooltipTitle: 'Sabtu, 5 Des', income: m(1.35), expense: m(0.85) },
                { label: 'Min', tooltipTitle: 'Minggu, 6 Des', income: m(1.0), expense: 0 },
            ],
        },
        recap: {
            rows: [
                { name: 'Aren', sold: 750, amount: 6000000 },
                { name: 'Kopi Arabika', sold: 500, amount: 2500000 },
                { name: 'Sengon', sold: 360, amount: 900000 },
                { name: 'Mahoni', sold: 250, amount: 750000 },
                { name: 'Dukuh', sold: 40, amount: 600000 },
                { name: 'Ongkos kirim', amount: 350000 },
            ],
            total: 11100000,
        },
        breakdown: {
            title: 'Rincian per hari',
            subtitle: breakdownSubtitle,
            firstColumn: 'Hari',
            columns: ['Pemasukan', 'Pengeluaran', 'Laba bersih'],
            rows: [
                { label: 'Senin, 30 Nov', values: [900000, 600000, 300000] },
                { label: 'Selasa, 1 Des', values: [750000, 1200000, -450000] },
                { label: 'Rabu, 2 Des', values: [600000, 1050000, -450000] },
                { label: 'Kamis, 3 Des', values: [4000000, 600000, 3400000] },
                { label: 'Jumat, 4 Des', values: [2500000, 150000, 2350000] },
                { label: 'Sabtu, 5 Des', values: [1350000, 850000, 500000] },
                { label: 'Minggu, 6 Des', values: [1000000, null, 1000000] },
            ],
            total: { label: 'Total minggu ini', values: [11100000, 4450000, 6650000] },
        },
    },
    monthly: {
        dateLabel: 'November 2026',
        mobile: {
            revenueNote: '29 transaksi',
            expensesNote: 'Terbesar: polybag',
            receivableNote: '1 transaksi DP',
            chartTitle: 'Pemasukan dan pengeluaran',
            chartSubtitle: 'Per minggu, dalam juta rupiah',
            chartLabels: ['1–7', '8–14', '15–21', '22–28', '29–30'],
        },
        stats: {
            revenue: { value: 16470000, note: '29 transaksi tercatat' },
            expenses: { value: 6440000, note: 'Terbesar: polybag Rp2.100.000' },
            profit: { value: 10030000, note: 'Omzet dikurangi pengeluaran' },
            receivable: { value: 3000000, note: '1 transaksi DP · CV Kopi Serayu' },
        },
        chart: {
            title: 'Pemasukan dan pengeluaran per minggu',
            subtitle: 'November 2026, dalam juta rupiah',
            yMax: m(5),
            yStep: m(1),
            defaultActive: 1,
            groups: [
                { label: '1–7 Nov', tooltipTitle: 'Minggu 1 · 1–7 Nov', income: m(3.9), expense: m(2.1) },
                { label: '8–14 Nov', tooltipTitle: 'Minggu 2 · 8–14 Nov', income: m(4.65), expense: m(1.25) },
                { label: '15–21 Nov', tooltipTitle: 'Minggu 3 · 15–21 Nov', income: m(3.2), expense: m(1.48) },
                { label: '22–28 Nov', tooltipTitle: 'Minggu 4 · 22–28 Nov', income: m(3.82), expense: m(1.01) },
                { label: '29–30 Nov', tooltipTitle: 'Minggu 5 · 29–30 Nov', income: m(0.9), expense: m(0.6) },
            ],
        },
        recap: {
            rows: [
                { name: 'Aren', sold: 720, amount: 5760000 },
                { name: 'Kopi Arabika', sold: 1050, amount: 5250000 },
                { name: 'Dukuh', sold: 150, amount: 2250000 },
                { name: 'Mahoni', sold: 600, amount: 1800000 },
                { name: 'Sengon', sold: 520, amount: 1300000 },
                { name: 'Ongkos kirim', amount: 110000 },
            ],
            total: 16470000,
        },
        breakdown: {
            title: 'Rincian per minggu',
            subtitle: breakdownSubtitle,
            firstColumn: 'Minggu',
            columns: ['Pemasukan', 'Pengeluaran', 'Laba bersih'],
            rows: [
                { label: 'Minggu 1 · 1–7 Nov', values: [3900000, 2100000, 1800000] },
                { label: 'Minggu 2 · 8–14 Nov', values: [4650000, 1250000, 3400000] },
                { label: 'Minggu 3 · 15–21 Nov', values: [3200000, 1480000, 1720000] },
                { label: 'Minggu 4 · 22–28 Nov', values: [3820000, 1010000, 2810000] },
                { label: 'Minggu 5 · 29–30 Nov', values: [900000, 600000, 300000] },
            ],
            total: { label: 'Total November', values: [16470000, 6440000, 10030000] },
        },
    },
    yearly: {
        dateLabel: 'Tahun 2026',
        mobile: {
            revenueNote: '312 transaksi',
            expensesNote: 'Terbesar: polybag',
            receivableNote: '4 belum lunas',
            chartTitle: 'Pemasukan dan pengeluaran',
            chartSubtitle: 'Per bulan, dalam juta rupiah',
            chartLabels: ['J', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D'],
        },
        stats: {
            revenue: { value: 149470000, note: '312 transaksi tercatat' },
            expenses: { value: 62740000, note: 'Terbesar: polybag Rp19.800.000' },
            profit: { value: 86730000, note: 'Omzet dikurangi pengeluaran' },
            receivable: { value: 9250000, note: '4 transaksi belum lunas' },
        },
        chart: {
            title: 'Pemasukan dan pengeluaran per bulan',
            subtitle: 'Tahun 2026, Desember sampai tanggal 6, dalam juta rupiah',
            yMax: m(20),
            yStep: m(4),
            defaultActive: 10,
            groups: [
                ['Jan', 'Januari', 9.2, 4.2], ['Feb', 'Februari', 8.4, 3.9], ['Mar', 'Maret', 11.6, 4.7],
                ['Apr', 'April', 12.3, 5.0], ['Mei', 'Mei', 10.8, 4.4], ['Jun', 'Juni', 13.5, 6.3],
                ['Jul', 'Juli', 13.4, 6.1], ['Agu', 'Agustus', 13.7, 5.5], ['Sep', 'September', 13.8, 5.8],
                ['Okt', 'Oktober', 15.1, 6.3], ['Nov', 'November', 16.47, 6.44], ['Des', 'Desember', 11.2, 4.1],
            ].map(([label, name, income, expense]) => ({
                label: label as string,
                tooltipTitle: `${name} 2026`,
                income: m(income as number),
                expense: m(expense as number),
            })),
        },
        recap: {
            rows: [
                { name: 'Aren', sold: 7420, amount: 59360000 },
                { name: 'Kopi Arabika', sold: 9860, amount: 49300000 },
                { name: 'Dukuh', sold: 1080, amount: 16200000 },
                { name: 'Mahoni', sold: 4150, amount: 12450000 },
                { name: 'Sengon', sold: 4380, amount: 10950000 },
                { name: 'Ongkos kirim', amount: 1210000 },
            ],
            total: 149470000,
        },
        breakdown: {
            title: 'Rincian per kuartal',
            subtitle: breakdownSubtitle,
            firstColumn: 'Kuartal',
            columns: ['Pemasukan', 'Pengeluaran', 'Laba bersih'],
            rows: [
                { label: 'Kuartal 1 · Jan–Mar', values: [29200000, 12800000, 16400000] },
                { label: 'Kuartal 2 · Apr–Jun', values: [36600000, 15700000, 20900000] },
                { label: 'Kuartal 3 · Jul–Sep', values: [40900000, 17400000, 23500000] },
                { label: 'Kuartal 4 · Okt–Des', values: [42770000, 16840000, 25930000] },
            ],
            total: { label: 'Total 2026', values: [149470000, 62740000, 86730000] },
        },
    },
    custom: {
        dateLabel: '1 Sep – 30 Nov 2026',
        mobile: {
            revenueNote: '86 transaksi',
            expensesNote: 'Terbesar: polybag',
            receivableNote: '1 transaksi DP',
            chartTitle: 'Pemasukan dan pengeluaran',
            chartSubtitle: 'Per bulan, dalam juta rupiah',
            chartLabels: ['Sep', 'Okt', 'Nov'],
        },
        stats: {
            revenue: { value: 45370000, note: '86 transaksi tercatat' },
            expenses: { value: 18540000, note: 'Terbesar: polybag Rp5.900.000' },
            profit: { value: 26830000, note: 'Omzet dikurangi pengeluaran' },
            receivable: { value: 3000000, note: '1 transaksi DP · CV Kopi Serayu' },
        },
        chart: {
            title: 'Pemasukan dan pengeluaran per bulan',
            subtitle: '1 September – 30 November 2026, dalam juta rupiah',
            yMax: m(20),
            yStep: m(4),
            groups: [
                { label: 'September', tooltipTitle: 'September 2026', income: m(13.8), expense: m(5.8) },
                { label: 'Oktober', tooltipTitle: 'Oktober 2026', income: m(15.1), expense: m(6.3) },
                { label: 'November', tooltipTitle: 'November 2026', income: m(16.47), expense: m(6.44) },
            ],
        },
        recap: {
            rows: [
                { name: 'Aren', sold: 2280, amount: 18240000 },
                { name: 'Kopi Arabika', sold: 3060, amount: 15300000 },
                { name: 'Dukuh', sold: 390, amount: 5850000 },
                { name: 'Mahoni', sold: 1320, amount: 3960000 },
                { name: 'Sengon', sold: 760, amount: 1900000 },
                { name: 'Ongkos kirim', amount: 120000 },
            ],
            total: 45370000,
        },
        breakdown: {
            title: 'Rincian per bulan',
            subtitle: breakdownSubtitle,
            firstColumn: 'Bulan',
            columns: ['Pemasukan', 'Pengeluaran', 'Laba bersih'],
            rows: [
                { label: 'September 2026', values: [13800000, 5800000, 8000000] },
                { label: 'Oktober 2026', values: [15100000, 6300000, 8800000] },
                { label: 'November 2026', values: [16470000, 6440000, 10030000] },
            ],
            total: { label: 'Total 1 Sep – 30 Nov', values: [45370000, 18540000, 26830000] },
        },
    },
};
