import { Pencil, Trash2 } from 'lucide-react';
import { AdminCard } from '@/components/admin/admin-card';
import { AdminTable, AdminTd, AdminTh } from '@/components/admin/admin-table';
import {
    expenseCategoryTone,
    formatMonthLabel,
    monthChoices,
    parseIsoDate,
} from '@/components/admin/expenses/expense-types';
import type {
    ExpensePaginated,
    ExpenseRow,
} from '@/components/admin/expenses/expense-types';
import { HistoryPagination } from '@/components/admin/transactions/history-pagination';
import { Select } from '@/components/ui/select';
import { formatRupiah } from '@/lib/currency';
import { formatCompactDate } from '@/lib/date';
import { cn } from '@/lib/utils';

const iconButtonClassName =
    'grid size-10 cursor-pointer place-items-center rounded-full text-content focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest';

/**
 * Expense rows of the selected month (Tanggal, Kategori with its color dot,
 * Keterangan, Nominal right-aligned, edit and delete icons) with the month
 * select and server pagination. Below `lg` the rows become the "Catatan
 * terbaru" list. `onEdit` starts editing in the entry panel (desktop);
 * `onEditMobile` does the same and opens the entry sheet.
 */
export function ExpenseTableCard({
    expenses,
    month,
    today,
    onMonthChange,
    onPageChange,
    onEdit,
    onEditMobile,
    onDelete,
}: {
    expenses: ExpensePaginated;
    month: string;
    today: string;
    onMonthChange: (month: string) => void;
    onPageChange: (page: number) => void;
    onEdit: (expense: ExpenseRow) => void;
    onEditMobile: (expense: ExpenseRow) => void;
    onDelete: (expense: ExpenseRow) => void;
}) {
    const { data, page } = expenses;
    const monthOptions = monthChoices(today.slice(0, 7), month).map(
        (value) => ({ value, label: formatMonthLabel(value) }),
    );
    const dateLabel = (iso: string) => formatCompactDate(parseIsoDate(iso));

    return (
        <>
            <AdminCard
                aria-label="Catatan pengeluaran"
                className="max-lg:hidden"
            >
                <div className="mb-4 flex justify-end">
                    <Select
                        aria-label="Bulan"
                        className="w-52"
                        options={monthOptions}
                        value={month}
                        onValueChange={onMonthChange}
                    />
                </div>
                <AdminTable aria-label="Catatan pengeluaran">
                    <thead>
                        <tr>
                            <AdminTh>Tanggal</AdminTh>
                            <AdminTh>Kategori</AdminTh>
                            <AdminTh>Keterangan</AdminTh>
                            <AdminTh align="right">Nominal</AdminTh>
                            <AdminTh>
                                <span className="sr-only">Aksi</span>
                            </AdminTh>
                        </tr>
                    </thead>
                    <tbody>
                        {data.length === 0 ? (
                            <tr>
                                <AdminTd
                                    colSpan={5}
                                    className="text-center text-content-muted"
                                >
                                    Belum ada pengeluaran di bulan ini.
                                </AdminTd>
                            </tr>
                        ) : (
                            data.map((item) => (
                                <tr key={item.id}>
                                    <AdminTd className="whitespace-nowrap">
                                        {dateLabel(item.date)}
                                    </AdminTd>
                                    <AdminTd className="whitespace-nowrap">
                                        <span className="flex items-center gap-3 text-label text-content">
                                            <span
                                                aria-hidden="true"
                                                className={cn(
                                                    'size-2 rounded-full',
                                                    expenseCategoryTone(
                                                        item.category,
                                                    ),
                                                )}
                                            />
                                            {item.category}
                                        </span>
                                    </AdminTd>
                                    <AdminTd className="text-content-muted">
                                        {item.description}
                                    </AdminTd>
                                    <AdminTd
                                        align="right"
                                        className="text-label whitespace-nowrap"
                                    >
                                        {formatRupiah(item.amount)}
                                    </AdminTd>
                                    <AdminTd className="pr-0">
                                        <span className="flex justify-end">
                                            <button
                                                type="button"
                                                onClick={() => onEdit(item)}
                                                aria-label={`Ubah pengeluaran ${item.description}`}
                                                className={iconButtonClassName}
                                            >
                                                <Pencil
                                                    aria-hidden="true"
                                                    className="size-5"
                                                />
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => onDelete(item)}
                                                aria-label={`Hapus pengeluaran ${item.description}`}
                                                className={iconButtonClassName}
                                            >
                                                <Trash2
                                                    aria-hidden="true"
                                                    className="size-5"
                                                />
                                            </button>
                                        </span>
                                    </AdminTd>
                                </tr>
                            ))
                        )}
                    </tbody>
                </AdminTable>
                <HistoryPagination
                    shown={data.length}
                    total={page.total}
                    page={page.current}
                    pageCount={page.last}
                    onPageChange={onPageChange}
                    unit="catatan"
                    navLabel="Halaman pengeluaran"
                />
            </AdminCard>
            <AdminCard
                aria-labelledby="expense-recent-title"
                className="lg:hidden"
            >
                <div className="flex items-center justify-between gap-3">
                    <h2
                        id="expense-recent-title"
                        className="text-h3 text-content"
                    >
                        Catatan terbaru
                    </h2>
                    <Select
                        aria-label="Bulan"
                        className="w-44"
                        options={monthOptions}
                        value={month}
                        onValueChange={onMonthChange}
                    />
                </div>
                {data.length === 0 ? (
                    <p className="mt-4 text-body text-content-muted">
                        Belum ada pengeluaran di bulan ini.
                    </p>
                ) : (
                    <ul className="mt-2 divide-y divide-line">
                        {data.map((item) => (
                            <li
                                key={item.id}
                                className="flex items-center justify-between gap-3 py-4"
                            >
                                <div className="min-w-0">
                                    <p className="text-label text-content">
                                        {item.description}
                                    </p>
                                    <p className="mt-0.5 text-body text-content-muted">
                                        {item.category} · {dateLabel(item.date)}
                                    </p>
                                    <p className="mt-0.5 text-label text-content">
                                        {formatRupiah(item.amount)}
                                    </p>
                                </div>
                                <span className="flex shrink-0">
                                    <button
                                        type="button"
                                        onClick={() => onEditMobile(item)}
                                        aria-label={`Ubah pengeluaran ${item.description}`}
                                        className={iconButtonClassName}
                                    >
                                        <Pencil
                                            aria-hidden="true"
                                            className="size-5"
                                        />
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => onDelete(item)}
                                        aria-label={`Hapus pengeluaran ${item.description}`}
                                        className={iconButtonClassName}
                                    >
                                        <Trash2
                                            aria-hidden="true"
                                            className="size-5"
                                        />
                                    </button>
                                </span>
                            </li>
                        ))}
                    </ul>
                )}
                <HistoryPagination
                    shown={data.length}
                    total={page.total}
                    page={page.current}
                    pageCount={page.last}
                    onPageChange={onPageChange}
                    unit="catatan"
                    navLabel="Halaman pengeluaran"
                />
            </AdminCard>
        </>
    );
}
