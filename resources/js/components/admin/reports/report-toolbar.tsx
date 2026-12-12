import { Calendar, Sprout } from 'lucide-react';
import {
    formatMonthLabel,
    monthChoices,
} from '@/components/admin/expenses/expense-types';
import {
    paymentFilterOptions,
    periodOptions,
} from '@/components/admin/reports/report-types';
import type {
    ReportFilters,
    ReportPeriod,
    ReportProduct,
} from '@/components/admin/reports/report-types';
import {
    businessToday,
    parseIsoDate,
    toIsoDate,
} from '@/components/admin/transactions/transaction-format';
import { DatePicker } from '@/components/ui/date-picker';
import { DateRangePopover } from '@/components/ui/date-range-popover';
import type { DateRangePreset } from '@/components/ui/date-range-popover';
import { SegmentedControl } from '@/components/ui/segmented-control';
import { Select } from '@/components/ui/select';
import { formatMediumDate } from '@/lib/date';
import type { DateRangeValue } from '@/lib/date';
import type { PaymentStatus } from '@/types/domain';

/** A change of the filters; the page turns the merged result into one `router.get`. */
export type ReportFilterChange = Partial<ReportFilters>;

const allValue = 'all';

const addDays = (date: Date, days: number): Date =>
    new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);

/** Quick ranges of the custom popover, relative to the business "today". */
function rangePresets(): DateRangePreset[] {
    const today = parseIsoDate(businessToday());

    return [
        {
            label: '7 hari terakhir',
            range: { from: addDays(today, -6), to: today },
        },
        {
            label: '30 hari terakhir',
            range: { from: addDays(today, -29), to: today },
        },
        {
            label: 'Bulan ini',
            range: {
                from: new Date(today.getFullYear(), today.getMonth(), 1),
                to: today,
            },
        },
        {
            label: 'Tahun ini',
            range: { from: new Date(today.getFullYear(), 0, 1), to: today },
        },
    ];
}

/** Options of the month Select: the last 24 months plus the active one. */
function monthOptions(active: string): { value: string; label: string }[] {
    return monthChoices(businessToday().slice(0, 7), active, 24).map(
        (month) => ({ value: month, label: formatMonthLabel(month) }),
    );
}

/** Options of the year Select: this year and the five before, plus the active one. */
function yearOptions(active: string): { value: string; label: string }[] {
    const current = Number(businessToday().slice(0, 4));
    const years = Array.from({ length: 6 }, (_, offset) =>
        String(current - offset),
    );

    return (
        years.includes(active) ? years : [...years, active].sort().reverse()
    ).map((year) => ({ value: year, label: year }));
}

function productOptions(
    products: readonly ReportProduct[],
): { value: string; label: string }[] {
    return [
        { value: allValue, label: 'Semua bibit' },
        ...products.map((product) => ({
            value: String(product.id),
            label: product.name,
        })),
    ];
}

/**
 * The control that picks the period's date: a DatePicker for daily and weekly
 * (any day of the week), a month Select, a year Select, or the
 * DateRangePopover for "Kustom". It only reports the change.
 */
export function ReportDateControl({
    filters,
    onChange,
    className,
}: {
    filters: ReportFilters;
    onChange: (change: ReportFilterChange) => void;
    className?: string;
}) {
    if (filters.period === 'custom') {
        return (
            <DateRangePopover
                aria-label="Rentang tanggal"
                className={className}
                value={{
                    from: parseIsoDate(filters.from),
                    to: parseIsoDate(filters.to),
                }}
                onApply={(range: DateRangeValue) =>
                    onChange({
                        from: toIsoDate(range.from),
                        to: toIsoDate(range.to),
                    })
                }
                presets={rangePresets()}
            />
        );
    }

    if (filters.period === 'monthly') {
        return (
            <Select
                aria-label="Bulan laporan"
                className={className}
                icon={<Calendar aria-hidden="true" className="text-content" />}
                options={monthOptions(filters.month)}
                value={filters.month}
                onValueChange={(month) => onChange({ month })}
            />
        );
    }

    if (filters.period === 'yearly') {
        return (
            <Select
                aria-label="Tahun laporan"
                className={className}
                icon={<Calendar aria-hidden="true" className="text-content" />}
                options={yearOptions(filters.year)}
                value={filters.year}
                onValueChange={(year) => onChange({ year })}
            />
        );
    }

    return (
        <DatePicker
            aria-label={
                filters.period === 'weekly'
                    ? 'Tanggal dalam minggu laporan'
                    : 'Tanggal laporan'
            }
            iconPosition="start"
            className={className}
            value={parseIsoDate(filters.date)}
            formatDate={formatMediumDate}
            onChange={(date) => onChange({ date: toIsoDate(date) })}
        />
    );
}

function selectedProduct(filters: ReportFilters): string {
    return filters.product === null ? allValue : String(filters.product);
}

function parseProduct(value: string): number | null {
    return value === allValue ? null : Number(value);
}

function parsePayment(value: string): PaymentStatus | null {
    return value === allValue ? null : (value as PaymentStatus);
}

/**
 * Period segments, the period's date control, and the two filters on the
 * right. Every change is reported to the page, which asks the server for the
 * new report.
 */
export function ReportToolbar({
    filters,
    products,
    onChange,
}: {
    filters: ReportFilters;
    products: readonly ReportProduct[];
    onChange: (change: ReportFilterChange) => void;
}) {
    return (
        <div className="mt-5 flex flex-wrap items-center gap-3 max-lg:hidden">
            <SegmentedControl
                aria-label="Periode laporan"
                options={periodOptions}
                value={filters.period}
                onChange={(value) =>
                    onChange({ period: value as ReportPeriod })
                }
            />
            <ReportDateControl
                filters={filters}
                onChange={onChange}
                className="h-11 w-auto"
            />
            <div className="ml-auto flex flex-wrap gap-3">
                <Select
                    aria-label="Jenis bibit"
                    className="h-11 w-auto"
                    icon={
                        <Sprout aria-hidden="true" className="text-content" />
                    }
                    options={productOptions(products)}
                    value={selectedProduct(filters)}
                    onValueChange={(value) =>
                        onChange({ product: parseProduct(value) })
                    }
                />
                <Select
                    aria-label="Status bayar"
                    className="h-11 w-auto"
                    options={paymentFilterOptions}
                    value={filters.payment ?? allValue}
                    onValueChange={(value) =>
                        onChange({ payment: parsePayment(value) })
                    }
                />
            </div>
        </div>
    );
}
