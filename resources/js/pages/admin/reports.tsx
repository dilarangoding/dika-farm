import { Deferred, Head, router, usePage } from '@inertiajs/react';
import { Clock, ChartNoAxesColumn, Download, Wallet } from 'lucide-react';
import type { ReactNode } from 'react';
import { AdminPageHeader } from '@/components/admin/admin-page-header';
import {
    BukuKasMobileHeader,
    BukuKasTabs,
} from '@/components/admin/buku-kas-tabs';
import { ReportChart } from '@/components/admin/reports/report-chart';
import {
    ReportMobileActions,
    ReportMobileStats,
    ReportMobileToolbar,
} from '@/components/admin/reports/report-mobile';
import { ReportSkeleton } from '@/components/admin/reports/report-skeleton';
import {
    ReportBreakdownCard,
    ReportQuartersCard,
    ReportRecapCard,
} from '@/components/admin/reports/report-tables';
import { ReportToolbar } from '@/components/admin/reports/report-toolbar';
import type { ReportFilterChange } from '@/components/admin/reports/report-toolbar';
import {
    formatGeneratedAt,
    formatReportAmount,
    notApplicableNote,
    reportQuery,
} from '@/components/admin/reports/report-types';
import type {
    ReportData,
    ReportFilters,
    ReportProduct,
    ReportStats,
} from '@/components/admin/reports/report-types';
import { StatCard } from '@/components/admin/stat-card';
import { buttonClassName } from '@/components/ui/button-styles';
import { AdminLayout } from '@/layouts/admin-layout';
import { reports } from '@/routes/admin';
import { exportMethod } from '@/routes/admin/reports';

/** Desktop and secondary figures of the report; a figure the active filter does not apply to shows "–" with a short note. */
function ReportStatCards({ stats }: { stats: ReportStats }) {
    return (
        <>
            <section
                aria-label="Ringkasan angka"
                className="mt-5 hidden grid-cols-2 gap-4 lg:grid lg:grid-cols-4"
            >
                <StatCard
                    label="Total omzet"
                    value={formatReportAmount(stats.omzet)}
                    description={`${stats.transactionCount.toLocaleString('id-ID')} transaksi`}
                    icon={<Wallet className="size-5" />}
                />
                <StatCard
                    label="Total pengeluaran"
                    value={formatReportAmount(stats.expenses)}
                    description={
                        stats.expenses === null ? notApplicableNote : undefined
                    }
                    icon={<Download className="size-5" />}
                />
                <StatCard
                    tone="highlight"
                    label="Selisih operasional"
                    value={formatReportAmount(stats.surplus)}
                    description={
                        stats.surplus === null
                            ? notApplicableNote
                            : 'Omzet dikurangi pengeluaran'
                    }
                    icon={<ChartNoAxesColumn className="size-5" />}
                />
                <StatCard
                    label="Piutang (belum lunas)"
                    value={formatReportAmount(stats.receivable)}
                    description={
                        stats.receivable === null
                            ? notApplicableNote
                            : `${(stats.receivableCount ?? 0).toLocaleString('id-ID')} transaksi`
                    }
                    icon={<Clock className="size-5" />}
                />
            </section>
            <section
                aria-label="Arus kas"
                className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3 lg:mt-4 lg:gap-4"
            >
                <StatCard
                    label="Kas diterima"
                    value={formatReportAmount(stats.cashReceived)}
                    description={
                        stats.cashReceived === null
                            ? notApplicableNote
                            : 'Pembayaran yang masuk pada periode ini'
                    }
                />
                <StatCard
                    label="Pengembalian"
                    value={formatReportAmount(stats.refunds)}
                    description={
                        stats.refunds === null
                            ? notApplicableNote
                            : 'Dana yang dikembalikan pada periode ini'
                    }
                />
                <StatCard
                    label="Kas bersih"
                    value={formatReportAmount(stats.netCash)}
                    description={
                        stats.netCash === null
                            ? notApplicableNote
                            : 'Kas diterima dikurangi pengembalian'
                    }
                />
            </section>
        </>
    );
}

/**
 * Laporan keuangan (route `admin.reports`, `/admin/laporan-keuangan`),
 * following the four Laporan Keuangan finals (Harian, Bulanan, Tahunan,
 * Kustom). The filters (`filters`, `products`) arrive immediately and every
 * change is applied by the server through query parameters (`router.get`,
 * state and scroll preserved, history replaced); the aggregates (`report`) are
 * a deferred prop with a pulsing skeleton. Unduh CSV/PDF are plain links to
 * the export routes with the current filters (downloads, not Inertia visits).
 * Below `lg` the page follows the mobile finals from the same data.
 */
export default function Reports({
    filters,
    products,
    report,
}: {
    filters: ReportFilters;
    products: ReportProduct[];
    report?: ReportData;
}) {
    const errors: Record<string, string | undefined> = usePage().props.errors;
    const rangeError = errors.to ?? errors.from;
    const query = reportQuery(filters);
    const csvHref = exportMethod.url({ format: 'csv' }, { query });
    const pdfHref = exportMethod.url({ format: 'pdf' }, { query });

    const change = (patch: ReportFilterChange) => {
        router.get(reports().url, reportQuery({ ...filters, ...patch }), {
            preserveState: true,
            preserveScroll: true,
            replace: true,
        });
    };

    return (
        <>
            <Head title="Laporan keuangan" />
            <BukuKasMobileHeader active="reports" />
            <AdminPageHeader
                eyebrow="Buku kas usaha"
                title="Laporan keuangan"
                description="Omzet, pengeluaran, dan selisih operasional dihitung otomatis dari catatan penjualan dan pengeluaran."
                actions={
                    <>
                        <a
                            href={csvHref}
                            download
                            className={buttonClassName('outline')}
                        >
                            Unduh CSV
                        </a>
                        <a
                            href={pdfHref}
                            download
                            className={buttonClassName('primary')}
                        >
                            Unduh PDF
                        </a>
                    </>
                }
            />
            <div className="mt-5 max-lg:hidden">
                <BukuKasTabs active="reports" />
            </div>
            <ReportToolbar
                filters={filters}
                products={products}
                onChange={change}
            />
            <ReportMobileToolbar
                filters={filters}
                products={products}
                onChange={change}
            />
            {rangeError ? (
                <p role="alert" className="mt-3 text-caption text-error">
                    {rangeError}
                </p>
            ) : null}
            <Deferred data="report" fallback={<ReportSkeleton />}>
                {report ? (
                    <>
                        <p className="mt-4 text-caption text-content-muted">
                            {report.label} · Dihitung pada{' '}
                            {formatGeneratedAt(report.generatedAt)}
                        </p>
                        <ReportMobileStats stats={report.stats} />
                        <ReportStatCards stats={report.stats} />
                        <div className="mt-4 flex flex-col gap-4 lg:mt-5 lg:flex-row lg:items-start">
                            <ReportChart
                                key={`${report.range.from}:${report.range.to}`}
                                series={report.series}
                            />
                            <ReportRecapCard recap={report.recap} />
                        </div>
                        <ReportMobileActions
                            csvHref={csvHref}
                            pdfHref={pdfHref}
                        />
                        <div className="mt-5 max-lg:hidden">
                            <ReportBreakdownCard
                                period={report.period}
                                breakdown={report.breakdown}
                            />
                        </div>
                        {report.quarters ? (
                            <ReportQuartersCard quarters={report.quarters} />
                        ) : null}
                    </>
                ) : null}
            </Deferred>
        </>
    );
}

Reports.layout = (page: ReactNode) => <AdminLayout>{page}</AdminLayout>;
