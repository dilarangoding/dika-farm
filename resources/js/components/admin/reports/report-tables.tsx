import { AdminCard } from '@/components/admin/admin-card';
import { AdminTable, AdminTd, AdminTh } from '@/components/admin/admin-table';
import { formatReportAmount, recapSubtitle } from '@/components/admin/reports/report-fixtures';
import type { ReportData } from '@/components/admin/reports/report-fixtures';
import { formatRupiah } from '@/lib/currency';
import { cn } from '@/lib/utils';

/** "Rekap per jenis bibit" (380 px): sold quantity and revenue per seedling, shipping, and the total revenue. Mobile: a list (name, "n terjual" / "Dibayar pembeli", amount) instead of the table. */
export function ReportRecapCard({ recap }: { recap: ReportData['recap'] }) {
    return (
        <AdminCard aria-labelledby="report-recap-title" className="w-full shrink-0 lg:w-95">
            <h2 id="report-recap-title" className="text-h3 text-content">Rekap per jenis bibit</h2>
            <p className="mt-1 text-caption text-content-muted max-lg:hidden">{recapSubtitle}</p>
            <ul className="mt-2 divide-y divide-line lg:hidden">
                {recap.rows.map((row) => (
                    <li key={row.name} className="flex items-center justify-between gap-3 py-3">
                        <div>
                            <p className="text-label text-content">{row.name}</p>
                            <p className="text-body text-content-muted">{row.sold === undefined ? 'Dibayar pembeli' : `${row.sold.toLocaleString('id-ID')} terjual`}</p>
                        </div>
                        <p className="text-label whitespace-nowrap text-content">{formatRupiah(row.amount)}</p>
                    </li>
                ))}
            </ul>
            <div className="mt-4 border-t border-line pt-3 max-lg:hidden">
                <AdminTable>
                    <thead>
                        <tr>
                            <AdminTh>Bibit</AdminTh>
                            <AdminTh align="right">Terjual</AdminTh>
                            <AdminTh align="right" className="pr-0">Omzet</AdminTh>
                        </tr>
                    </thead>
                    <tbody>
                        {recap.rows.map((row) => (
                            <tr key={row.name}>
                                <AdminTd className="py-4">{row.name}</AdminTd>
                                <AdminTd align="right" className="py-4 text-content-muted">{row.sold === undefined ? '–' : row.sold.toLocaleString('id-ID')}</AdminTd>
                                <AdminTd align="right" className="py-4 pr-0 text-label">{formatRupiah(row.amount)}</AdminTd>
                            </tr>
                        ))}
                    </tbody>
                </AdminTable>
            </div>
            <p className="flex items-center justify-between gap-3 border-t border-content pt-4">
                <span className="text-label text-content">Total omzet</span>
                <span className="text-h3 text-content lg:text-h2">{formatRupiah(recap.total)}</span>
            </p>
        </AdminCard>
    );
}

/** Desktop only: the mobile finals draw no breakdown table. Breakdown table ("Rincian per minggu" / "Catatan hari ini" …): a label column and three right-aligned amount columns; the total row is separated by a dark rule and its last amount is Forest. */
export function ReportBreakdownCard({ breakdown }: { breakdown: ReportData['breakdown'] }) {
    return (
        <AdminCard aria-labelledby="report-breakdown-title" className="max-lg:hidden">
            <h2 id="report-breakdown-title" className="text-h3 text-content">{breakdown.title}</h2>
            <p className="mt-1 text-caption text-content-muted">{breakdown.subtitle}</p>
            <div className="mt-4 border-t border-line pt-3">
                <AdminTable>
                    <thead>
                        <tr>
                            <AdminTh>{breakdown.firstColumn}</AdminTh>
                            {breakdown.columns.map((column) => (
                                <AdminTh key={column} align="right" className="last:pr-0">{column}</AdminTh>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                        {breakdown.rows.map((row) => (
                            <tr key={row.label}>
                                <AdminTd className="py-3.5">{row.label}</AdminTd>
                                {row.values.map((value, index) => (
                                    <AdminTd key={index} align="right" className={cn('py-3.5', index === 2 ? 'pr-0 text-label' : 'text-content-muted')}>
                                        {formatReportAmount(value)}
                                    </AdminTd>
                                ))}
                            </tr>
                        ))}
                        <tr className="border-t-content!">
                            <AdminTd className="py-3.5 text-label">{breakdown.total.label}</AdminTd>
                            {breakdown.total.values.map((value, index) => (
                                <AdminTd key={index} align="right" className={cn('py-3.5 text-label', index === 2 && 'pr-0 text-forest')}>
                                    {formatReportAmount(value)}
                                </AdminTd>
                            ))}
                        </tr>
                    </tbody>
                </AdminTable>
            </div>
        </AdminCard>
    );
}
