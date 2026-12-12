import { Link } from '@inertiajs/react';
import { AdminCard } from '@/components/admin/admin-card';
import {
    formatMonthChange,
    stockAttentionNotes,
} from '@/components/admin/dashboard/dashboard-types';
import type {
    DashboardData,
    DashboardUnpaidRow,
} from '@/components/admin/dashboard/dashboard-types';
import { formatReportCompact } from '@/components/admin/reports/report-types';
import { StatCard } from '@/components/admin/stat-card';
import { paymentBadgeLabel } from '@/components/admin/transactions/transaction-format';
import { LinkAction } from '@/components/public/link-action';
import { availabilityLabels } from '@/components/public/product-presentation';
import { StatusBadge } from '@/components/shared/status-badge';
import { formatRupiah } from '@/lib/currency';

type Destinations = {
    sales?: string;
    transactions?: string;
    expenses?: string;
    catalog?: string;
};

const unpaidLimit = 4;
const topLimit = 3;

/**
 * The mobile composition of the Dashboard (Admin Mobile · Ringkasan.png):
 * a 2 × 2 StatCard grid, the two full-width actions and three cards ("Belum
 * lunas", "Stok perlu dicek", "Bibit terlaris"). It differs from the desktop
 * (other fourth stat, list instead of table, different card titles), so it is a
 * separate markup shown below `lg`; the data (the page's `dashboard` prop) and
 * the payment dialog state are the Dashboard page's.
 */
export function DashboardMobileSections({
    dashboard,
    destinations,
    onMarkPaid,
}: {
    dashboard: DashboardData;
    destinations: Destinations;
    onMarkPaid: (transaction: DashboardUnpaidRow) => void;
}) {
    const { metrics } = dashboard;

    return (
        <div className="mt-4 flex flex-col gap-4 lg:hidden">
            <section
                aria-label="Ringkasan angka"
                className="grid grid-cols-2 gap-3"
            >
                <StatCard
                    label="Pemasukan"
                    value={formatReportCompact(metrics.omzet)}
                    description={
                        formatMonthChange(metrics.omzetChange) ??
                        `${metrics.transactionCount.toLocaleString('id-ID')} transaksi`
                    }
                />
                <StatCard
                    label="Pengeluaran"
                    value={formatReportCompact(metrics.expenses)}
                    description={
                        formatMonthChange(metrics.expensesChange) ??
                        'Bulan berjalan'
                    }
                />
                <StatCard
                    tone="highlight"
                    label="Selisih operasional"
                    value={formatReportCompact(metrics.surplus)}
                    description="Omzet dikurangi pengeluaran"
                />
                <StatCard
                    label="Belum dibayar"
                    value={formatReportCompact(metrics.receivable)}
                    description={`${metrics.receivableCount.toLocaleString('id-ID')} transaksi`}
                />
            </section>
            <div className="flex flex-col gap-3">
                <LinkAction
                    href={destinations.sales}
                    variant="primary"
                    className="w-full"
                >
                    Catat penjualan
                </LinkAction>
                <LinkAction
                    href={destinations.expenses}
                    variant="outline"
                    className="w-full"
                >
                    Catat pengeluaran
                </LinkAction>
            </div>
            <AdminCard aria-labelledby="mobile-unpaid-title">
                <div className="flex items-center justify-between gap-3">
                    <h2
                        id="mobile-unpaid-title"
                        className="text-h3 text-content"
                    >
                        Belum lunas
                    </h2>
                    {destinations.transactions ? (
                        <Link
                            href={destinations.transactions}
                            className="flex h-11 items-center text-label text-forest focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
                        >
                            Lihat semua
                        </Link>
                    ) : null}
                </div>
                {dashboard.unpaid.length > 0 ? (
                    <ul className="divide-y divide-line">
                        {dashboard.unpaid.slice(0, unpaidLimit).map((item) => (
                            <li key={item.id}>
                                <button
                                    type="button"
                                    onClick={() => onMarkPaid(item)}
                                    aria-haspopup="dialog"
                                    className="flex min-h-14 w-full cursor-pointer items-center justify-between gap-3 py-3 text-left focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-forest"
                                >
                                    <span className="min-w-0">
                                        <span className="block text-label text-content">
                                            <span className="sr-only">
                                                Tandai lunas:{' '}
                                            </span>
                                            {item.buyer}
                                        </span>
                                        <span className="block text-body text-content-muted">
                                            {item.paymentStatus === 'sebagian'
                                                ? 'Sisa '
                                                : ''}
                                            {formatRupiah(item.outstanding)}
                                        </span>
                                    </span>
                                    <StatusBadge
                                        domain="payment"
                                        status={paymentBadgeLabel(
                                            item.paymentStatus ?? 'belum',
                                        )}
                                        className="shrink-0"
                                    />
                                </button>
                            </li>
                        ))}
                    </ul>
                ) : (
                    <p className="py-4 text-body text-content-muted">
                        Semua transaksi sudah lunas.
                    </p>
                )}
            </AdminCard>
            <AdminCard aria-labelledby="mobile-stock-title">
                <div className="flex items-center justify-between gap-3">
                    <h2
                        id="mobile-stock-title"
                        className="text-h3 text-content"
                    >
                        Stok perlu dicek
                    </h2>
                    {destinations.catalog ? (
                        <Link
                            href={destinations.catalog}
                            className="flex h-11 items-center text-label text-forest focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
                        >
                            Katalog
                        </Link>
                    ) : null}
                </div>
                {dashboard.stockAttention.length > 0 ? (
                    <ul className="divide-y divide-line">
                        {dashboard.stockAttention.map((item) => (
                            <li
                                key={item.id}
                                className="flex items-center justify-between gap-3 py-3"
                            >
                                <div className="min-w-0">
                                    <p className="text-label text-content">
                                        {item.name}
                                    </p>
                                    {item.availability === 'terbatas' ||
                                    item.availability === 'habis' ? (
                                        <p className="text-body text-content-muted">
                                            {
                                                stockAttentionNotes[
                                                    item.availability
                                                ]
                                            }
                                        </p>
                                    ) : null}
                                </div>
                                <StatusBadge
                                    domain="availability"
                                    status={
                                        availabilityLabels[item.availability]
                                    }
                                    className="shrink-0"
                                />
                            </li>
                        ))}
                    </ul>
                ) : (
                    <p className="py-4 text-body text-content-muted">
                        Semua bibit aktif tersedia.
                    </p>
                )}
            </AdminCard>
            <AdminCard aria-labelledby="mobile-top-title">
                <div className="flex items-center justify-between gap-3">
                    <h2 id="mobile-top-title" className="text-h3 text-content">
                        Bibit terlaris
                    </h2>
                    <span className="text-label text-forest">
                        {dashboard.monthLabel}
                    </span>
                </div>
                {dashboard.topProducts.length > 0 ? (
                    <ul className="mt-2 divide-y divide-line">
                        {dashboard.topProducts.slice(0, topLimit).map((row) => (
                            <li
                                key={row.name}
                                className="flex items-center justify-between gap-3 py-3"
                            >
                                <p className="text-label text-content">
                                    {row.name}
                                </p>
                                <p className="text-body text-content-muted">
                                    {row.quantity.toLocaleString('id-ID')}{' '}
                                    terjual
                                </p>
                            </li>
                        ))}
                    </ul>
                ) : (
                    <p className="mt-2 py-4 text-body text-content-muted">
                        Belum ada penjualan bulan ini.
                    </p>
                )}
            </AdminCard>
        </div>
    );
}
