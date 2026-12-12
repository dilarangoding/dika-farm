import { AdminCard } from '@/components/admin/admin-card';
import { expenseCategoryTone } from '@/components/admin/expenses/expense-types';
import type { ExpenseSummary } from '@/components/admin/expenses/expense-types';
import { formatRupiah } from '@/lib/currency';

/**
 * "Total pengeluaran <bulan>": amount, record count, a proportional stacked bar
 * and the per-category legend, all from the server summary (the same query as
 * the table). On mobile the legend is a full-width list (dot, name, amount at
 * the right).
 */
export function ExpenseSummaryCard({ summary }: { summary: ExpenseSummary }) {
    return (
        <AdminCard aria-labelledby="expense-total-title">
            <p
                id="expense-total-title"
                className="text-body text-content-muted"
            >
                Total pengeluaran {summary.monthLabel}
            </p>
            <div className="mt-1 flex flex-wrap items-end justify-between gap-2">
                <p className="text-h1 text-content">
                    {formatRupiah(summary.total)}
                </p>
                <p className="text-caption text-content-muted">
                    {summary.count} catatan
                </p>
            </div>
            <div
                aria-hidden="true"
                className="mt-3 flex h-3 overflow-hidden rounded-full bg-line"
            >
                {summary.total > 0
                    ? summary.breakdown.map((item) => (
                          <div
                              key={item.category}
                              className={expenseCategoryTone(item.category)}
                              style={{
                                  width: `${(item.amount / summary.total) * 100}%`,
                              }}
                          />
                      ))
                    : null}
            </div>
            {summary.breakdown.length > 0 ? (
                <ul className="mt-4 flex flex-col gap-3 lg:flex-row lg:flex-wrap lg:gap-x-6">
                    {summary.breakdown.map((item) => (
                        <li
                            key={item.category}
                            className="flex items-center gap-2 text-caption text-content-muted max-lg:text-body"
                        >
                            <span
                                aria-hidden="true"
                                className={`size-2 rounded-full ${expenseCategoryTone(item.category)}`}
                            />
                            {item.category}
                            <span className="text-label text-content max-lg:ml-auto max-lg:font-normal">
                                {formatRupiah(item.amount)}
                            </span>
                        </li>
                    ))}
                </ul>
            ) : (
                <p className="mt-4 text-caption text-content-muted">
                    Belum ada pengeluaran di bulan ini.
                </p>
            )}
        </AdminCard>
    );
}
