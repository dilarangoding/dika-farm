import { Pencil } from 'lucide-react';
import { AdminCard } from '@/components/admin/admin-card';
import { AdminTable, AdminTd, AdminTh } from '@/components/admin/admin-table';
import { expenseCategoryTone, sampleExpenses } from '@/components/admin/sample-expenses';
import { formatRupiah, formatShortDate } from '@/components/admin/sample-transactions';
import { cn } from '@/lib/utils';

/**
 * Expense rows of the final (Tanggal, Kategori with its color dot, Keterangan,
 * Nominal right-aligned, edit icon). The final shows no search, filter or
 * pagination, so none exist. Edit is unavailable (no edit screen is drawn), so
 * the icon is a disabled button. Below `lg` the rows become the "Catatan
 * terbaru" list of the mobile final (description, "category · date", amount;
 * no edit icon is drawn there).
 */
export function ExpenseTableCard() {
    return (
        <>
        <AdminCard aria-label="Catatan pengeluaran" className="max-lg:hidden">
            <AdminTable aria-label="Catatan pengeluaran">
                <thead>
                    <tr>
                        <AdminTh>Tanggal</AdminTh>
                        <AdminTh>Kategori</AdminTh>
                        <AdminTh>Keterangan</AdminTh>
                        <AdminTh align="right">Nominal</AdminTh>
                        <AdminTh><span className="sr-only">Aksi</span></AdminTh>
                    </tr>
                </thead>
                <tbody>
                    {sampleExpenses.map((item) => (
                        <tr key={item.id}>
                            <AdminTd className="whitespace-nowrap">{formatShortDate(item.date)}</AdminTd>
                            <AdminTd className="whitespace-nowrap">
                                <span className="flex items-center gap-3 text-label text-content">
                                    <span aria-hidden="true" className={cn('size-2 rounded-full', expenseCategoryTone[item.category])} />
                                    {item.category}
                                </span>
                            </AdminTd>
                            <AdminTd className="text-content-muted">{item.description}</AdminTd>
                            <AdminTd align="right" className="text-label whitespace-nowrap">{formatRupiah(item.amount)}</AdminTd>
                            <AdminTd className="pr-0">
                                <button type="button" disabled aria-label={`Ubah pengeluaran ${item.description} (belum tersedia)`} className="grid size-10 cursor-not-allowed place-items-center rounded-full text-content">
                                    <Pencil aria-hidden="true" className="size-5" />
                                </button>
                            </AdminTd>
                        </tr>
                    ))}
                </tbody>
            </AdminTable>
        </AdminCard>
        <AdminCard aria-labelledby="expense-recent-title" className="lg:hidden">
            <h2 id="expense-recent-title" className="text-h3 text-content">Catatan terbaru</h2>
            <ul className="mt-2 divide-y divide-line">
                {sampleExpenses.map((item) => (
                    <li key={item.id} className="flex items-center justify-between gap-3 py-4">
                        <div className="min-w-0">
                            <p className="text-label text-content">{item.description}</p>
                            <p className="mt-0.5 text-body text-content-muted">{item.category} · {formatShortDate(item.date)}</p>
                        </div>
                        <p className="text-label whitespace-nowrap text-content">{formatRupiah(item.amount)}</p>
                    </li>
                ))}
            </ul>
        </AdminCard>
        </>
    );
}
