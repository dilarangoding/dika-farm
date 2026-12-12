import { Calendar, Sprout } from 'lucide-react';
import { DateRangePopover } from '@/components/ui/date-range-popover';
import type { DateRangePreset } from '@/components/ui/date-range-popover';
import { SegmentedControl } from '@/components/ui/segmented-control';
import { Select } from '@/components/ui/select';
import { sampleProducts } from '@/components/public/sample-products';
import type { DateRangeValue } from '@/lib/date';
import type { ReportPeriod } from '@/components/admin/reports/report-fixtures';

const periodOptions: readonly { value: ReportPeriod; label: string; disabled?: boolean }[] = [
    { value: 'daily', label: 'Harian' },
    { value: 'weekly', label: 'Mingguan', disabled: true },
    { value: 'monthly', label: 'Bulanan' },
    { value: 'yearly', label: 'Tahunan' },
    { value: 'custom', label: 'Kustom' },
];

const seedlingOptions = [{ value: 'all', label: 'Semua bibit' }, ...sampleProducts.map((item) => ({ value: item.slug, label: item.name.replace(/^Bibit /, '') }))];
const paymentOptions = [
    { value: 'all', label: 'Semua status bayar' },
    { value: 'Lunas', label: 'Lunas' },
    { value: 'DP', label: 'DP' },
    { value: 'Belum Dibayar', label: 'Belum Dibayar' },
];

/**
 * Period segments, the period's date control (a Select showing the fixture's
 * period, or the DateRangePopover for "Kustom"), and the two filters on the
 * right. "Mingguan" is disabled: no approved final exists. The date options
 * hold only the period of the fixture, and the seedling/payment filters are
 * presentation-only (the fixtures have no per-seedling or per-status data).
 */
export function ReportToolbar({
    period,
    onPeriodChange,
    dateLabel,
    range,
    onRangeApply,
    presets,
    seedling,
    onSeedlingChange,
    payment,
    onPaymentChange,
}: {
    period: ReportPeriod;
    onPeriodChange: (period: ReportPeriod) => void;
    dateLabel: string;
    range: DateRangeValue;
    onRangeApply: (range: DateRangeValue) => void;
    presets: readonly DateRangePreset[];
    seedling: string;
    onSeedlingChange: (value: string) => void;
    payment: string;
    onPaymentChange: (value: string) => void;
}) {
    return (
        <div className="mt-5 flex flex-wrap items-center gap-3">
            <SegmentedControl aria-label="Periode laporan" options={periodOptions} value={period} onChange={(value) => onPeriodChange(value as ReportPeriod)} />
            {period === 'custom' ? (
                <DateRangePopover aria-label="Rentang tanggal" className="h-11 w-auto" value={range} onApply={onRangeApply} presets={presets} />
            ) : (
                <Select
                    key={period}
                    aria-label="Tanggal laporan"
                    className="h-11 w-auto"
                    icon={<Calendar aria-hidden="true" className="text-content" />}
                    options={[{ value: 'fixture', label: dateLabel }]}
                    value="fixture"
                />
            )}
            <div className="ml-auto flex flex-wrap gap-3">
                <Select aria-label="Jenis bibit" className="h-11 w-auto" icon={<Sprout aria-hidden="true" className="text-content" />} options={seedlingOptions} value={seedling} onValueChange={onSeedlingChange} />
                <Select aria-label="Status bayar" className="h-11 w-auto" options={paymentOptions} value={payment} onValueChange={onPaymentChange} />
            </div>
        </div>
    );
}
