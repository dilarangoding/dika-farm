import { AdminCard } from '@/components/admin/admin-card';
import { expenseSummary } from '@/components/admin/sample-expenses';
import { formatRupiah } from '@/lib/currency';

/**
 * "Total pengeluaran Desember": amount, note, a proportional stacked bar and
 * the legend (static sample aggregates; see sample-expenses.ts). On mobile the
 * legend is a full-width list (dot, name, amount at the right). The mobile
 * final orders the legend Polybag, Pupuk, Media tanam, … and names the last
 * entry "Lainnya"; the shared sample keeps the desktop order and name.
 */
export function ExpenseSummaryCard() {
    return (
        <AdminCard aria-labelledby="expense-total-title">
            <p id="expense-total-title" className="text-body text-content-muted">Total pengeluaran {expenseSummary.monthLabel}</p>
            <div className="mt-1 flex flex-wrap items-end justify-between gap-2">
                <p className="text-h1 text-content">{formatRupiah(expenseSummary.total)}</p>
                <p className="text-caption text-content-muted">{expenseSummary.note}</p>
            </div>
            <div aria-hidden="true" className="mt-3 flex h-3 overflow-hidden rounded-full">
                {expenseSummary.breakdown.map((item) => (
                    <div key={item.label} className={item.tone} style={{ width: `${(item.amount / expenseSummary.total) * 100}%` }} />
                ))}
            </div>
            <ul className="mt-4 flex flex-col gap-3 lg:flex-row lg:flex-wrap lg:gap-x-6">
                {expenseSummary.breakdown.map((item) => (
                    <li key={item.label} className="flex items-center gap-2 text-caption text-content-muted max-lg:text-body">
                        <span aria-hidden="true" className={`size-2 rounded-full ${item.tone}`} />
                        {item.label}
                        <span className="text-label text-content max-lg:ml-auto max-lg:font-normal">{formatRupiah(item.amount)}</span>
                    </li>
                ))}
            </ul>
        </AdminCard>
    );
}
