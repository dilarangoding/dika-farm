import { formatIsoMedium } from '@/components/admin/transactions/transaction-format';
import { formatRupiah, formatRupiahCompact } from '@/lib/currency';
import type { IsoDate, PaymentStatus, Rupiah } from '@/types/domain';

/** Contracts of Laporan keuangan (`ReportController`, `ReportFilterRequest`; `report` is a deferred prop = `ReportQuery::report()`). */
export type ReportPeriod = 'daily' | 'weekly' | 'monthly' | 'yearly' | 'custom';

/** Active filters as echoed by the server (`ReportFilterRequest::filters()`). `month` is `YYYY-MM`, `year` is `YYYY`. */
export type ReportFilters = {
    period: ReportPeriod;
    date: IsoDate;
    month: string;
    year: string;
    from: IsoDate;
    to: IsoDate;
    product: number | null;
    payment: PaymentStatus | null;
};

export type ReportProduct = { id: number; name: string };

/** `null` means the active filter does not apply to the figure. */
export type ReportStats = {
    omzet: Rupiah;
    cashReceived: Rupiah | null;
    refunds: Rupiah | null;
    netCash: Rupiah | null;
    receivable: Rupiah | null;
    receivableCount: number | null;
    expenses: Rupiah | null;
    surplus: Rupiah | null;
    transactionCount: number;
};

export type ReportRecapRow = { name: string; quantity: number; amount: Rupiah };

export type ReportSeriesPoint = {
    label: string;
    tooltip: string;
    from: IsoDate;
    to: IsoDate;
    income: Rupiah;
    expense: Rupiah;
};

export type ReportBreakdownRow = {
    label: string;
    income: Rupiah | null;
    expense: Rupiah | null;
    balance: Rupiah;
};

export type ReportQuarter = {
    label: string;
    income: Rupiah;
    expense: Rupiah;
    balance: Rupiah;
};

export type ReportData = {
    period: ReportPeriod;
    range: { from: IsoDate; to: IsoDate };
    label: string;
    /** `YYYY-MM-DD HH:mm`, Asia/Jakarta. */
    generatedAt: string;
    stats: ReportStats;
    recap: { rows: ReportRecapRow[]; deliveryCharge: Rupiah; total: Rupiah };
    series: ReportSeriesPoint[];
    breakdown: {
        rows: ReportBreakdownRow[];
        total: { income: Rupiah; expense: Rupiah; balance: Rupiah };
    };
    quarters: ReportQuarter[] | null;
};

export const periodOptions: readonly { value: ReportPeriod; label: string }[] =
    [
        { value: 'daily', label: 'Harian' },
        { value: 'weekly', label: 'Mingguan' },
        { value: 'monthly', label: 'Bulanan' },
        { value: 'yearly', label: 'Tahunan' },
        { value: 'custom', label: 'Kustom' },
    ];

export const paymentFilterOptions: readonly {
    value: 'all' | PaymentStatus;
    label: string;
}[] = [
    { value: 'all', label: 'Semua status bayar' },
    { value: 'lunas', label: 'Lunas' },
    { value: 'sebagian', label: 'DP' },
    { value: 'belum', label: 'Belum Dibayar' },
];

/** Shown under a figure the active filter does not apply to. */
export const notApplicableNote = 'Tidak berlaku untuk filter yang aktif';

/** "Rp1.350.000", "–" for no value, "–Rp850.000" for a negative balance. */
export function formatReportAmount(value: number | null): string {
    if (value === null) {
        return '–';
    }

    return value < 0 ? `–${formatRupiah(-value)}` : formatRupiah(value);
}

/** Compact form of the mobile cards ("Rp18,45 jt"), with the same "–" rules. */
export function formatReportCompact(value: number | null): string {
    if (value === null) {
        return '–';
    }

    return value < 0
        ? `–${formatRupiahCompact(-value)}`
        : formatRupiahCompact(value);
}

/** "12 Desember 2026 14.30" for the server's `YYYY-MM-DD HH:mm`. */
export function formatGeneratedAt(value: string): string {
    const [date, time = ''] = value.split(' ');

    return `${formatIsoMedium(date)} ${time.replace(':', '.')}`.trim();
}

/**
 * Query string parameters of the report page and its exports (the contract of
 * `ReportFilterRequest`): only the parameters the period reads are sent.
 */
export function reportQuery(filters: ReportFilters): Record<string, string> {
    const query: Record<string, string> = { period: filters.period };

    if (filters.period === 'daily' || filters.period === 'weekly') {
        query.date = filters.date;
    } else if (filters.period === 'monthly') {
        query.month = filters.month;
    } else if (filters.period === 'yearly') {
        query.year = filters.year;
    } else {
        query.from = filters.from;
        query.to = filters.to;
    }

    if (filters.product !== null) {
        query.product = String(filters.product);
    }

    if (filters.payment !== null) {
        query.payment = filters.payment;
    }

    return query;
}

const niceSteps = [1, 2, 5];

/**
 * Y axis of the chart: the smallest "nice" step (1, 2 or 5 × 10ⁿ, from 100 rb)
 * that fits the largest value in at most five intervals.
 */
export function chartScale(series: readonly ReportSeriesPoint[]): {
    yMax: number;
    yStep: number;
} {
    const largest = Math.max(
        0,
        ...series.flatMap((point) => [point.income, point.expense]),
    );
    let magnitude = 100_000;

    for (;;) {
        for (const factor of niceSteps) {
            const step = factor * magnitude;

            if (Math.ceil(largest / step) <= 5) {
                return {
                    yMax: Math.max(1, Math.ceil(largest / step)) * step,
                    yStep: step,
                };
            }
        }

        magnitude *= 10;
    }
}
