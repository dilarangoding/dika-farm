import { Link } from '@inertiajs/react';
import { AdminCard } from '@/components/admin/admin-card';
import { dashboardMobile } from '@/components/admin/dashboard/dashboard-content';
import { reportData } from '@/components/admin/reports/report-fixtures';
import { formatRupiah, outstandingAmount } from '@/components/admin/sample-transactions';
import type { SampleTransaction } from '@/components/admin/sample-transactions';
import { StatCard } from '@/components/admin/stat-card';
import { LinkAction } from '@/components/public/link-action';
import { StatusBadge } from '@/components/shared/status-badge';
import { formatRupiahCompact } from '@/lib/currency';

type Destinations = { sales?: string; transactions?: string; expenses?: string; catalog?: string };

/**
 * The mobile composition of the Dashboard (Admin Mobile · Ringkasan.png):
 * a 2 × 2 StatCard grid, the two full-width actions and three cards ("Belum
 * lunas", "Stok perlu dicek", "Bibit terlaris"). It differs from the desktop
 * (other fourth stat, list instead of table, different card titles), so it is a
 * separate markup shown below `lg`; the data and the settlement overlay state
 * are the Dashboard page's. "Belum lunas" rows come from the same transaction
 * fixtures as the desktop (oldest first, the first four): two of their
 * amounts differ from the final's sample (Pak Darto, Kelompok Tani Makmur),
 * which is a fixture inconsistency, not reconciled. "Bibit terlaris" reuses the
 * monthly report fixture, which reproduces the final's three rows exactly.
 */
export function DashboardMobileSections({
    unpaid,
    destinations,
    onMarkPaid,
}: {
    unpaid: readonly SampleTransaction[];
    destinations: Destinations;
    onMarkPaid: (transaction: SampleTransaction) => void;
}) {
    const topSeedlings = reportData.monthly.recap.rows.filter((row) => row.sold !== undefined).slice(0, 3);

    return (
        <div className="mt-4 flex flex-col gap-4 lg:hidden">
            <section aria-label="Ringkasan angka" className="grid grid-cols-2 gap-3">
                {dashboardMobile.stats.map((stat) => (
                    <StatCard
                        key={stat.label}
                        label={stat.label}
                        value={formatRupiahCompact(stat.amount)}
                        description={stat.note}
                        tone={'tone' in stat ? stat.tone : 'default'}
                    />
                ))}
            </section>
            <div className="flex flex-col gap-3">
                <LinkAction href={destinations.sales} variant="primary" className="w-full">Catat penjualan</LinkAction>
                <LinkAction href={destinations.expenses} variant="outline" className="w-full">Catat pengeluaran</LinkAction>
            </div>
            <AdminCard aria-labelledby="mobile-unpaid-title">
                <div className="flex items-center justify-between gap-3">
                    <h2 id="mobile-unpaid-title" className="text-h3 text-content">Belum lunas</h2>
                    {destinations.transactions ? <Link href={destinations.transactions} className="flex h-11 items-center text-label text-forest focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest">Lihat semua</Link> : null}
                </div>
                <ul className="divide-y divide-line">
                    {unpaid.slice(0, dashboardMobile.unpaidLimit).map((item) => (
                        <li key={item.id}>
                            <button
                                type="button"
                                onClick={() => onMarkPaid(item)}
                                aria-haspopup="dialog"
                                className="flex min-h-14 w-full cursor-pointer items-center justify-between gap-3 py-3 text-left focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-forest"
                            >
                                <span className="min-w-0">
                                    <span className="block text-label text-content"><span className="sr-only">Tandai lunas: </span>{item.buyer}</span>
                                    <span className="block text-body text-content-muted">
                                        {item.payment === 'DP' ? 'Sisa ' : ''}{formatRupiah(outstandingAmount(item))}
                                    </span>
                                </span>
                                <StatusBadge domain="payment" status={item.payment} className="shrink-0" />
                            </button>
                        </li>
                    ))}
                </ul>
            </AdminCard>
            <AdminCard aria-labelledby="mobile-stock-title">
                <div className="flex items-center justify-between gap-3">
                    <h2 id="mobile-stock-title" className="text-h3 text-content">Stok perlu dicek</h2>
                    {destinations.catalog ? <Link href={destinations.catalog} className="flex h-11 items-center text-label text-forest focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest">Katalog</Link> : null}
                </div>
                <ul className="divide-y divide-line">
                    {dashboardMobile.stockCheck.map((item) => (
                        <li key={item.name} className="flex items-center justify-between gap-3 py-3">
                            <div className="min-w-0">
                                <p className="text-label text-content">{item.name}</p>
                                <p className="text-body text-content-muted">{item.note}</p>
                            </div>
                            <StatusBadge domain="availability" status={item.status} className="shrink-0" />
                        </li>
                    ))}
                </ul>
            </AdminCard>
            <AdminCard aria-labelledby="mobile-top-title">
                <div className="flex items-center justify-between gap-3">
                    <h2 id="mobile-top-title" className="text-h3 text-content">Bibit terlaris</h2>
                    <span className="text-label text-forest">{dashboardMobile.topSeedlingsMonth}</span>
                </div>
                <ul className="mt-2 divide-y divide-line">
                    {topSeedlings.map((row) => (
                        <li key={row.name} className="flex items-center justify-between gap-3 py-3">
                            <div>
                                <p className="text-label text-content">{row.name}</p>
                                <p className="text-body text-content-muted">{row.sold?.toLocaleString('id-ID')} polybag terjual</p>
                            </div>
                            <p className="text-label text-content">{formatRupiahCompact(row.amount)}</p>
                        </li>
                    ))}
                </ul>
            </AdminCard>
        </div>
    );
}
