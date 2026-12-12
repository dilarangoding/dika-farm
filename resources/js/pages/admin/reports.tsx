import { Head } from '@inertiajs/react';
import { Clock, ChartNoAxesColumn, Download, Wallet } from 'lucide-react';
import { useState } from 'react';
import type { ReactNode } from 'react';
import { AdminPageHeader } from '@/components/admin/admin-page-header';
import { BukuKasMobileHeader, BukuKasTabs } from '@/components/admin/buku-kas-tabs';
import { ReportChart } from '@/components/admin/reports/report-chart';
import { reportData } from '@/components/admin/reports/report-fixtures';
import type { ReportPeriod } from '@/components/admin/reports/report-fixtures';
import { ReportBreakdownCard, ReportRecapCard } from '@/components/admin/reports/report-tables';
import { ReportMobileActions, ReportMobileStats, ReportMobileToolbar } from '@/components/admin/reports/report-mobile';
import { ReportToolbar } from '@/components/admin/reports/report-toolbar';
import { sampleToday } from '@/components/admin/sample-transactions';
import { StatCard } from '@/components/admin/stat-card';
import { Button } from '@/components/ui/button';
import { AdminLayout } from '@/layouts/admin-layout';
import { formatDateRange } from '@/lib/date';
import type { DateRangeValue } from '@/lib/date';
import { formatRupiah } from '@/lib/currency';

const addDays = (date: Date, days: number): Date => new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);

/** Quick ranges relative to the sample "today" of the finals (6 Desember 2026). */
const presets = [
    { label: '7 hari terakhir', range: { from: addDays(sampleToday, -6), to: sampleToday } },
    { label: '30 hari terakhir', range: { from: addDays(sampleToday, -29), to: sampleToday } },
    { label: '3 bulan terakhir', range: { from: new Date(2026, 8, 1), to: new Date(2026, 10, 30) } },
    { label: 'Tahun ini', range: { from: new Date(2026, 0, 1), to: sampleToday } },
];

/**
 * Laporan keuangan (route `admin.reports`, `/admin/laporan-keuangan`, local
 * development preview only), following the four Laporan Keuangan finals
 * (Harian, Bulanan, Tahunan, Kustom). The period segments switch between
 * separate temporary report fixtures; the date range of "Kustom" and the
 * seedling/payment filters do NOT recalculate anything. Below `lg` the page
 * follows the five mobile finals (segments, StatCards, chart, recap list,
 * CSV/PDF buttons; no breakdown table is drawn there) from the same fixtures. "Mingguan" uses the
 * fixture of Utama.png (identified by content). Unduh CSV/PDF are unavailable.
 */
export default function Reports() {
    const [period, setPeriod] = useState<ReportPeriod>('monthly');
    const [range, setRange] = useState<DateRangeValue>(presets[2].range);
    const [seedling, setSeedling] = useState('all');
    const [payment, setPayment] = useState('all');
    const data = reportData[period];
    const dateLabel = period === 'custom' ? formatDateRange(range) : data.dateLabel;

    return (
        <>
            <Head title="Laporan keuangan" />
            <BukuKasMobileHeader active="reports" />
            <AdminPageHeader
                eyebrow="Buku kas usaha"
                title="Laporan keuangan"
                description="Omzet, biaya, dan laba bersih dihitung otomatis dari catatan penjualan dan pengeluaran."
                actions={
                    <>
                        <Button variant="outline" disabled className="disabled:opacity-80">Unduh CSV</Button>
                        <Button disabled className="disabled:opacity-80">Unduh PDF</Button>
                    </>
                }
            />
            <div className="mt-5 max-lg:hidden"><BukuKasTabs active="reports" /></div>
            <ReportToolbar
                period={period}
                onPeriodChange={setPeriod}
                dateLabel={dateLabel}
                range={range}
                onRangeApply={setRange}
                presets={presets}
                seedling={seedling}
                onSeedlingChange={setSeedling}
                payment={payment}
                onPaymentChange={setPayment}
            />
            <ReportMobileToolbar
                period={period}
                onPeriodChange={setPeriod}
                dateLabel={dateLabel}
                range={range}
                onRangeChange={setRange}
                seedling={seedling}
                onSeedlingChange={setSeedling}
                payment={payment}
                onPaymentChange={setPayment}
            />
            <ReportMobileStats data={data} />
            <section aria-label="Ringkasan angka" className="mt-5 hidden grid-cols-2 gap-4 lg:grid lg:grid-cols-4">
                <StatCard label="Total omzet" value={formatRupiah(data.stats.revenue.value)} description={data.stats.revenue.note} icon={<Wallet className="size-5" />} />
                <StatCard label="Total pengeluaran" value={formatRupiah(data.stats.expenses.value)} description={data.stats.expenses.note} icon={<Download className="size-5" />} />
                <StatCard tone="highlight" label="Laba bersih" value={formatRupiah(data.stats.profit.value)} description={data.stats.profit.note} icon={<ChartNoAxesColumn className="size-5" />} />
                <StatCard label="Belum dibayar pembeli" value={formatRupiah(data.stats.receivable.value)} description={data.stats.receivable.note} icon={<Clock className="size-5" />} />
            </section>
            <div className="mt-4 flex flex-col gap-4 lg:mt-5 lg:flex-row lg:items-start">
                <ReportChart key={period} chart={data.chart} mobile={data.mobile} />
                <ReportRecapCard recap={data.recap} />
            </div>
            <ReportMobileActions />
            <div className="mt-5 max-lg:hidden"><ReportBreakdownCard breakdown={data.breakdown} /></div>
        </>
    );
}

Reports.layout = (page: ReactNode) => <AdminLayout>{page}</AdminLayout>;
