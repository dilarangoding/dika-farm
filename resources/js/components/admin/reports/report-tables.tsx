import { AdminCard } from '@/components/admin/admin-card';
import { AdminTable, AdminTd, AdminTh } from '@/components/admin/admin-table';
import { formatReportAmount } from '@/components/admin/reports/report-types';
import type {
    ReportBreakdownRow,
    ReportData,
    ReportPeriod,
    ReportQuarter,
} from '@/components/admin/reports/report-types';
import { formatRupiah } from '@/lib/currency';

const recapSubtitle = 'Jumlah polybag terjual dan omzetnya';
const breakdownSubtitle =
    'Angka yang sama dengan grafik, ikut terunduh di CSV dan PDF';

const breakdownTitles: Record<
    ReportPeriod,
    { title: string; firstColumn: string }
> = {
    daily: { title: 'Catatan hari ini', firstColumn: 'Catatan' },
    weekly: { title: 'Rincian per hari', firstColumn: 'Hari' },
    monthly: { title: 'Rincian per minggu', firstColumn: 'Minggu' },
    yearly: { title: 'Rincian per bulan', firstColumn: 'Bulan' },
    custom: { title: 'Rincian periode', firstColumn: 'Periode' },
};

/** "Rekap per jenis bibit" (380 px): sold quantity and revenue per seedling, shipping, and the total revenue. Mobile: a list (name, "n terjual" / "Dibayar pembeli", amount) instead of the table. */
export function ReportRecapCard({ recap }: { recap: ReportData['recap'] }) {
    return (
        <AdminCard
            aria-labelledby="report-recap-title"
            className="w-full shrink-0 lg:w-95"
        >
            <h2 id="report-recap-title" className="text-h3 text-content">
                Rekap per jenis bibit
            </h2>
            <p className="mt-1 text-caption text-content-muted max-lg:hidden">
                {recapSubtitle}
            </p>
            <ul className="mt-2 divide-y divide-line lg:hidden">
                {recap.rows.map((row) => (
                    <li
                        key={row.name}
                        className="flex items-center justify-between gap-3 py-3"
                    >
                        <div>
                            <p className="text-label text-content">
                                {row.name}
                            </p>
                            <p className="text-body text-content-muted">
                                {row.quantity.toLocaleString('id-ID')} terjual
                            </p>
                        </div>
                        <p className="text-label whitespace-nowrap text-content">
                            {formatRupiah(row.amount)}
                        </p>
                    </li>
                ))}
                <li className="flex items-center justify-between gap-3 py-3">
                    <div>
                        <p className="text-label text-content">Ongkos kirim</p>
                        <p className="text-body text-content-muted">
                            Dibayar pembeli
                        </p>
                    </div>
                    <p className="text-label whitespace-nowrap text-content">
                        {formatRupiah(recap.deliveryCharge)}
                    </p>
                </li>
            </ul>
            <div className="mt-4 border-t border-line pt-3 max-lg:hidden">
                <AdminTable>
                    <thead>
                        <tr>
                            <AdminTh>Bibit</AdminTh>
                            <AdminTh align="right">Terjual</AdminTh>
                            <AdminTh align="right" className="pr-0">
                                Omzet
                            </AdminTh>
                        </tr>
                    </thead>
                    <tbody>
                        {recap.rows.map((row) => (
                            <tr key={row.name}>
                                <AdminTd className="py-4">{row.name}</AdminTd>
                                <AdminTd
                                    align="right"
                                    className="py-4 text-content-muted"
                                >
                                    {row.quantity.toLocaleString('id-ID')}
                                </AdminTd>
                                <AdminTd
                                    align="right"
                                    className="py-4 pr-0 text-label"
                                >
                                    {formatRupiah(row.amount)}
                                </AdminTd>
                            </tr>
                        ))}
                        <tr>
                            <AdminTd className="py-4">Ongkos kirim</AdminTd>
                            <AdminTd
                                align="right"
                                className="py-4 text-content-muted"
                            >
                                –
                            </AdminTd>
                            <AdminTd
                                align="right"
                                className="py-4 pr-0 text-label"
                            >
                                {formatRupiah(recap.deliveryCharge)}
                            </AdminTd>
                        </tr>
                    </tbody>
                </AdminTable>
            </div>
            <p className="flex items-center justify-between gap-3 border-t border-content pt-4">
                <span className="text-label text-content">Total omzet</span>
                <span className="text-h3 text-content lg:text-h2">
                    {formatRupiah(recap.total)}
                </span>
            </p>
        </AdminCard>
    );
}

/** A label column and three right-aligned amount columns; the optional total row is separated by a dark rule and its last amount is Forest. */
function BreakdownTable({
    firstColumn,
    rows,
    total,
}: {
    firstColumn: string;
    rows: readonly (ReportBreakdownRow | ReportQuarter)[];
    total?: { income: number; expense: number; balance: number };
}) {
    return (
        <div className="mt-4 border-t border-line pt-3">
            <AdminTable>
                <thead>
                    <tr>
                        <AdminTh>{firstColumn}</AdminTh>
                        <AdminTh align="right">Pemasukan</AdminTh>
                        <AdminTh align="right">Pengeluaran</AdminTh>
                        <AdminTh align="right" className="pr-0">
                            Selisih
                        </AdminTh>
                    </tr>
                </thead>
                <tbody>
                    {rows.map((row, index) => (
                        <tr key={`${index}-${row.label}`}>
                            <AdminTd className="py-3.5">{row.label}</AdminTd>
                            <AdminTd
                                align="right"
                                className="py-3.5 text-content-muted"
                            >
                                {formatReportAmount(row.income)}
                            </AdminTd>
                            <AdminTd
                                align="right"
                                className="py-3.5 text-content-muted"
                            >
                                {formatReportAmount(row.expense)}
                            </AdminTd>
                            <AdminTd
                                align="right"
                                className="py-3.5 pr-0 text-label"
                            >
                                {formatReportAmount(row.balance)}
                            </AdminTd>
                        </tr>
                    ))}
                    {total ? (
                        <tr className="border-t-content!">
                            <AdminTd className="py-3.5 text-label">
                                Total
                            </AdminTd>
                            <AdminTd
                                align="right"
                                className="py-3.5 text-label"
                            >
                                {formatReportAmount(total.income)}
                            </AdminTd>
                            <AdminTd
                                align="right"
                                className="py-3.5 text-label"
                            >
                                {formatReportAmount(total.expense)}
                            </AdminTd>
                            <AdminTd
                                align="right"
                                className="py-3.5 pr-0 text-label text-forest"
                            >
                                {formatReportAmount(total.balance)}
                            </AdminTd>
                        </tr>
                    ) : null}
                </tbody>
            </AdminTable>
        </div>
    );
}

/** Desktop only: the mobile finals draw no breakdown table. Title and first column follow the period. */
export function ReportBreakdownCard({
    period,
    breakdown,
}: {
    period: ReportPeriod;
    breakdown: ReportData['breakdown'];
}) {
    const { title, firstColumn } = breakdownTitles[period];

    return (
        <AdminCard
            aria-labelledby="report-breakdown-title"
            className="max-lg:hidden"
        >
            <h2 id="report-breakdown-title" className="text-h3 text-content">
                {title}
            </h2>
            <p className="mt-1 text-caption text-content-muted">
                {breakdownSubtitle}
            </p>
            {breakdown.rows.length > 0 ? (
                <BreakdownTable
                    firstColumn={firstColumn}
                    rows={breakdown.rows}
                    total={breakdown.total}
                />
            ) : (
                <p className="mt-4 border-t border-line pt-4 text-body text-content-muted">
                    Belum ada catatan pada periode ini.
                </p>
            )}
        </AdminCard>
    );
}

/** Yearly only: the four quarters, computed by the server from the monthly series. */
export function ReportQuartersCard({
    quarters,
}: {
    quarters: readonly ReportQuarter[];
}) {
    return (
        <AdminCard
            aria-labelledby="report-quarters-title"
            className="mt-5 max-lg:hidden"
        >
            <h2 id="report-quarters-title" className="text-h3 text-content">
                Rincian per kuartal
            </h2>
            <p className="mt-1 text-caption text-content-muted">
                {breakdownSubtitle}
            </p>
            <BreakdownTable firstColumn="Kuartal" rows={quarters} />
        </AdminCard>
    );
}
