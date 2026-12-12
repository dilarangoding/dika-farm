import { ReportDateControl } from '@/components/admin/reports/report-toolbar';
import type { ReportFilterChange } from '@/components/admin/reports/report-toolbar';
import {
    formatReportCompact,
    notApplicableNote,
    paymentFilterOptions,
} from '@/components/admin/reports/report-types';
import type {
    ReportFilters,
    ReportPeriod,
    ReportProduct,
    ReportStats,
} from '@/components/admin/reports/report-types';
import { StatCard } from '@/components/admin/stat-card';
import {
    parseIsoDate,
    toIsoDate,
} from '@/components/admin/transactions/transaction-format';
import { buttonClassName } from '@/components/ui/button-styles';
import { DatePicker } from '@/components/ui/date-picker';
import { SegmentedControl } from '@/components/ui/segmented-control';
import { Select } from '@/components/ui/select';
import { formatCompactDate } from '@/lib/date';
import type { PaymentStatus } from '@/types/domain';

/** Segment labels of the mobile final ("Hari", "Minggu", "Bulan", "Tahun", "Kustom"). */
const mobilePeriodOptions: readonly { value: ReportPeriod; label: string }[] = [
    { value: 'daily', label: 'Hari' },
    { value: 'weekly', label: 'Minggu' },
    { value: 'monthly', label: 'Bulan' },
    { value: 'yearly', label: 'Tahun' },
    { value: 'custom', label: 'Kustom' },
];

/** Text-only Select look of the final's "Semua bibit" / "Semua status" controls. */
const textSelectClasses =
    'h-11 w-auto gap-1 border-0 bg-transparent px-0 text-caption font-semibold text-forest';

const allValue = 'all';

/** "3 bulan · 91 hari" (whole calendar months) or "12 hari": display arithmetic for the custom range. */
function describeRange(fromIso: string, toIso: string): string {
    const from = parseIsoDate(fromIso);
    const to = parseIsoDate(toIso);
    const days = Math.round((to.getTime() - from.getTime()) / 86_400_000) + 1;
    const endsMonth =
        new Date(to.getFullYear(), to.getMonth() + 1, 0).getDate() ===
        to.getDate();

    if (from.getDate() === 1 && endsMonth) {
        const months =
            (to.getFullYear() - from.getFullYear()) * 12 +
            to.getMonth() -
            from.getMonth() +
            1;

        return `${months} bulan · ${days} hari`;
    }

    return `${days} hari`;
}

/**
 * Mobile controls of Laporan keuangan (Admin Mobile · Laporan Keuangan · *):
 * five equal period segments, then the period's date control or, for
 * "Kustom", two date fields ("Dari", "Sampai") with the range summary, and the
 * two filters as text selectors at the right. Same filters and the same
 * `onChange` as the desktop toolbar.
 */
export function ReportMobileToolbar({
    filters,
    products,
    onChange,
}: {
    filters: ReportFilters;
    products: readonly ReportProduct[];
    onChange: (change: ReportFilterChange) => void;
}) {
    const productChoices = [
        { value: allValue, label: 'Semua bibit' },
        ...products.map((product) => ({
            value: String(product.id),
            label: product.name,
        })),
    ];

    return (
        <div className="mt-4 lg:hidden">
            <SegmentedControl
                aria-label="Periode laporan"
                className="flex w-full [&>label]:min-w-0 [&>label]:flex-1 [&>label]:px-0"
                options={mobilePeriodOptions}
                value={filters.period}
                onChange={(value) =>
                    onChange({ period: value as ReportPeriod })
                }
            />
            {filters.period === 'custom' ? (
                <div className="mt-4 grid grid-cols-2 gap-3">
                    <div>
                        <p
                            id="report-from-label"
                            className="text-label text-content"
                        >
                            Dari
                        </p>
                        <DatePicker
                            aria-labelledby="report-from-label"
                            iconPosition="none"
                            className="mt-2"
                            value={parseIsoDate(filters.from)}
                            formatDate={formatCompactDate}
                            calendarProps={{ showNavigation: true }}
                            onChange={(from) => {
                                const fromIso = toIsoDate(from);

                                onChange({
                                    from: fromIso,
                                    to:
                                        fromIso > filters.to
                                            ? fromIso
                                            : filters.to,
                                });
                            }}
                        />
                        <p className="mt-2 text-caption text-content-muted">
                            Tanggal mulai
                        </p>
                    </div>
                    <div>
                        <p
                            id="report-to-label"
                            className="text-label text-content"
                        >
                            Sampai
                        </p>
                        <DatePicker
                            aria-labelledby="report-to-label"
                            iconPosition="none"
                            className="mt-2"
                            value={parseIsoDate(filters.to)}
                            formatDate={formatCompactDate}
                            calendarProps={{
                                showNavigation: true,
                                disabled: {
                                    before: parseIsoDate(filters.from),
                                },
                            }}
                            onChange={(to) => onChange({ to: toIsoDate(to) })}
                        />
                        <p className="mt-2 text-caption text-content-muted">
                            Tanggal akhir
                        </p>
                    </div>
                </div>
            ) : (
                <ReportDateControl
                    filters={filters}
                    onChange={onChange}
                    className="mt-4 h-11 w-full"
                />
            )}
            <div className="mt-2 flex items-center justify-between gap-3">
                <p className="text-label text-content">
                    {filters.period === 'custom'
                        ? describeRange(filters.from, filters.to)
                        : ''}
                </p>
                <div className="ml-auto flex gap-3">
                    <Select
                        aria-label="Jenis bibit"
                        className={textSelectClasses}
                        options={productChoices}
                        value={
                            filters.product === null
                                ? allValue
                                : String(filters.product)
                        }
                        onValueChange={(value) =>
                            onChange({
                                product:
                                    value === allValue ? null : Number(value),
                            })
                        }
                        showChevron={false}
                    />
                    <Select
                        aria-label="Status bayar"
                        className={textSelectClasses}
                        options={paymentFilterOptions.map((item) =>
                            item.value === allValue
                                ? { ...item, label: 'Semua status' }
                                : item,
                        )}
                        value={filters.payment ?? allValue}
                        onValueChange={(value) =>
                            onChange({
                                payment:
                                    value === allValue
                                        ? null
                                        : (value as PaymentStatus),
                            })
                        }
                        showChevron={false}
                    />
                </div>
            </div>
        </div>
    );
}

/** The four mobile StatCards (2 × 2, compact amounts; "Selisih operasional" highlighted). A figure the filter does not apply to shows "–". */
export function ReportMobileStats({ stats }: { stats: ReportStats }) {
    return (
        <section
            aria-label="Ringkasan angka"
            className="mt-2 grid grid-cols-2 gap-3 lg:hidden"
        >
            <StatCard
                label="Total omzet"
                value={formatReportCompact(stats.omzet)}
                description={`${stats.transactionCount.toLocaleString('id-ID')} transaksi`}
            />
            <StatCard
                label="Pengeluaran"
                value={formatReportCompact(stats.expenses)}
                description={
                    stats.expenses === null ? notApplicableNote : undefined
                }
            />
            <StatCard
                tone="highlight"
                label="Selisih operasional"
                value={formatReportCompact(stats.surplus)}
                description={
                    stats.surplus === null
                        ? notApplicableNote
                        : 'Omzet dikurangi pengeluaran'
                }
            />
            <StatCard
                label="Piutang"
                value={formatReportCompact(stats.receivable)}
                description={
                    stats.receivable === null
                        ? notApplicableNote
                        : `${(stats.receivableCount ?? 0).toLocaleString('id-ID')} transaksi belum lunas`
                }
            />
        </section>
    );
}

/** "Unduh CSV" / "Unduh PDF" side by side: plain links (downloads, not Inertia visits) with the current filters. */
export function ReportMobileActions({
    csvHref,
    pdfHref,
}: {
    csvHref: string;
    pdfHref: string;
}) {
    return (
        <div className="mt-4 grid grid-cols-2 gap-3 lg:hidden">
            <a href={csvHref} download className={buttonClassName('outline')}>
                Unduh CSV
            </a>
            <a href={pdfHref} download className={buttonClassName('primary')}>
                Unduh PDF
            </a>
        </div>
    );
}
