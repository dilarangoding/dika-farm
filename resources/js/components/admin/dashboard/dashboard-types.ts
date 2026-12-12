import type {
    Availability,
    IsoDate,
    PaymentStatus,
    Rupiah,
} from '@/types/domain';

/** Contracts of the Dashboard (`DashboardController`; `dashboard` is a deferred prop = `ReportQuery::dashboard()`). */
export type DashboardMetrics = {
    omzet: Rupiah;
    expenses: Rupiah;
    /** Omzet minus expenses; may be negative. */
    surplus: Rupiah;
    transactionCount: number;
    /** Whole percent against the previous month; `null` when the previous month had none. */
    omzetChange: number | null;
    expensesChange: number | null;
    receivable: Rupiah;
    receivableCount: number;
};

export type DashboardUnpaidRow = {
    id: number;
    date: IsoDate;
    buyer: string;
    items: { product: string; quantity: number }[];
    total: Rupiah;
    paid: Rupiah;
    outstanding: Rupiah;
    paymentStatus: PaymentStatus | null;
};

export type DashboardTopProduct = { name: string; quantity: number };

export type DashboardStockItem = {
    id: number;
    name: string;
    availability: Availability;
};

export type DashboardData = {
    /** "Desember 2026". */
    monthLabel: string;
    metrics: DashboardMetrics;
    unpaid: DashboardUnpaidRow[];
    topProducts: DashboardTopProduct[];
    stockAttention: DashboardStockItem[];
};

/** "Naik 12% dari bulan lalu" / "Turun 5% dari bulan lalu"; `undefined` when there is no comparison. */
export function formatMonthChange(change: number | null): string | undefined {
    if (change === null) {
        return undefined;
    }

    if (change === 0) {
        return 'Sama dengan bulan lalu';
    }

    return `${change > 0 ? 'Naik' : 'Turun'} ${Math.abs(change).toLocaleString('id-ID')}% dari bulan lalu`;
}

/** Hint under a stock-attention product (wording of the mobile final / catalog availability help). */
export const stockAttentionNotes: Record<'terbatas' | 'habis', string> = {
    terbatas: 'Pengunjung diminta konfirmasi jumlah',
    habis: 'Tidak bisa dipesan sementara',
};
