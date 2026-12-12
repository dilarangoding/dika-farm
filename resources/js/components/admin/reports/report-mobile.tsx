import { Button } from '@/components/ui/button';
import { DatePicker } from '@/components/ui/date-picker';
import { SegmentedControl } from '@/components/ui/segmented-control';
import { Select } from '@/components/ui/select';
import { StatCard } from '@/components/admin/stat-card';
import { paymentOptions, seedlingOptions } from '@/components/admin/reports/report-toolbar';
import type { ReportData, ReportPeriod } from '@/components/admin/reports/report-fixtures';
import { formatCompactDate } from '@/lib/date';
import type { DateRangeValue } from '@/lib/date';
import { formatRupiahCompact } from '@/lib/currency';

/** Segment labels of the mobile final ("Hari", "Minggu", "Bulan", "Tahun", "Kustom"). */
const mobilePeriodOptions: readonly { value: ReportPeriod; label: string }[] = [
    { value: 'daily', label: 'Hari' },
    { value: 'weekly', label: 'Minggu' },
    { value: 'monthly', label: 'Bulan' },
    { value: 'yearly', label: 'Tahun' },
    { value: 'custom', label: 'Kustom' },
];

/** Text-only Select look of the final's "Semua bibit" / "Semua status" controls. */
const textSelectClasses = 'h-11 w-auto gap-1 border-0 bg-transparent px-0 text-caption font-semibold text-forest';

/** "3 bulan · 91 hari" (whole calendar months) or "12 hari": provisional display arithmetic for the custom range. */
function describeRange({ from, to }: DateRangeValue): string {
    const days = Math.round((new Date(to.getFullYear(), to.getMonth(), to.getDate()).getTime() - new Date(from.getFullYear(), from.getMonth(), from.getDate()).getTime()) / 86_400_000) + 1;
    const endsMonth = new Date(to.getFullYear(), to.getMonth() + 1, 0).getDate() === to.getDate();

    if (from.getDate() === 1 && endsMonth) {
        const months = (to.getFullYear() - from.getFullYear()) * 12 + to.getMonth() - from.getMonth() + 1;

        return `${months} bulan · ${days} hari`;
    }

    return `${days} hari`;
}

/**
 * Mobile controls of Laporan keuangan (Admin Mobile · Laporan Keuangan · *):
 * five equal period segments, then either the period's date as plain text or,
 * for "Kustom", two date fields ("Dari", "Sampai") with the range summary,
 * and the two filters as text selectors at the right. Like the desktop
 * toolbar, the filters and the range do not recalculate the fixtures. The
 * custom fields edit the same `range` as the desktop popover.
 */
export function ReportMobileToolbar({
    period,
    onPeriodChange,
    dateLabel,
    range,
    onRangeChange,
    seedling,
    onSeedlingChange,
    payment,
    onPaymentChange,
}: {
    period: ReportPeriod;
    onPeriodChange: (period: ReportPeriod) => void;
    dateLabel: string;
    range: DateRangeValue;
    onRangeChange: (range: DateRangeValue) => void;
    seedling: string;
    onSeedlingChange: (value: string) => void;
    payment: string;
    onPaymentChange: (value: string) => void;
}) {
    return (
        <div className="mt-4 lg:hidden">
            <SegmentedControl
                aria-label="Periode laporan"
                className="flex w-full [&>label]:min-w-0 [&>label]:flex-1 [&>label]:px-0"
                options={mobilePeriodOptions}
                value={period}
                onChange={(value) => onPeriodChange(value as ReportPeriod)}
            />
            {period === 'custom' ? (
                <div className="mt-4 grid grid-cols-2 gap-3">
                    <div>
                        <p id="report-from-label" className="text-label text-content">Dari</p>
                        <DatePicker
                            aria-labelledby="report-from-label"
                            iconPosition="none"
                            className="mt-2"
                            value={range.from}
                            formatDate={formatCompactDate}
                            calendarProps={{ showNavigation: true }}
                            onChange={(from) => onRangeChange({ from, to: from > range.to ? from : range.to })}
                        />
                        <p className="mt-2 text-caption text-content-muted">Tanggal mulai</p>
                    </div>
                    <div>
                        <p id="report-to-label" className="text-label text-content">Sampai</p>
                        <DatePicker
                            aria-labelledby="report-to-label"
                            iconPosition="none"
                            className="mt-2"
                            value={range.to}
                            formatDate={formatCompactDate}
                            calendarProps={{ showNavigation: true, disabled: { before: range.from } }}
                            onChange={(to) => onRangeChange({ from: range.from, to })}
                        />
                        <p className="mt-2 text-caption text-content-muted">Tanggal akhir</p>
                    </div>
                </div>
            ) : null}
            <div className="mt-2 flex items-center justify-between gap-3">
                <p className="text-label text-content">{period === 'custom' ? describeRange(range) : dateLabel}</p>
                <div className="flex gap-3">
                    <Select aria-label="Jenis bibit" className={textSelectClasses} options={seedlingOptions} value={seedling} onValueChange={onSeedlingChange} showChevron={false} />
                    <Select aria-label="Status bayar" className={textSelectClasses} options={paymentOptions.map((item) => (item.value === 'all' ? { ...item, label: 'Semua status' } : item))} value={payment} onValueChange={onPaymentChange} showChevron={false} />
                </div>
            </div>
        </div>
    );
}

/** The four mobile StatCards (2 × 2, compact amounts, the final's short notes; "Laba bersih" highlighted). */
export function ReportMobileStats({ data }: { data: ReportData }) {
    return (
        <section aria-label="Ringkasan angka" className="mt-2 grid grid-cols-2 gap-3 lg:hidden">
            <StatCard label="Total omzet" value={formatRupiahCompact(data.stats.revenue.value)} description={data.mobile.revenueNote} />
            <StatCard label="Pengeluaran" value={formatRupiahCompact(data.stats.expenses.value)} description={data.mobile.expensesNote} />
            <StatCard tone="highlight" label="Laba bersih" value={formatRupiahCompact(data.stats.profit.value)} description="Omzet – pengeluaran" />
            <StatCard label="Belum dibayar" value={formatRupiahCompact(data.stats.receivable.value)} description={data.mobile.receivableNote} />
        </section>
    );
}

/** "Unduh CSV" / "Unduh PDF" side by side. Both stay unavailable: no export exists. */
export function ReportMobileActions() {
    return (
        <div className="mt-4 grid grid-cols-2 gap-3 lg:hidden">
            <Button variant="outline" disabled className="disabled:opacity-80">Unduh CSV</Button>
            <Button disabled className="disabled:opacity-80">Unduh PDF</Button>
        </div>
    );
}
