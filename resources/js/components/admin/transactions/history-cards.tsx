import { formatItems, formatRupiah, formatShortDate } from '@/components/admin/sample-transactions';
import type { SampleTransaction } from '@/components/admin/sample-transactions';
import { StatusBadge } from '@/components/shared/status-badge';

/**
 * Mobile composition of Riwayat transaksi (Admin Mobile · Riwayat
 * Transaksi.png): a month line with the count, then one card per transaction
 * (buyer and total, items, "date · receiving", payment and order badges).
 * Shown below `lg` instead of the table. The month text is the select's
 * label: the final prints "Desember 2026" while listing November rows, so its
 * semantics stay unresolved (it does not filter). Cards of unpaid and DP
 * transactions open the "Tandai lunas" sheet (the final shows that sheet over
 * this list but draws no trigger: making the whole card the trigger is
 * provisional); paid cards are static. No detail view is drawn.
 */
export function HistoryCards({
    transactions,
    total,
    monthLabel,
    onMarkPaid,
}: {
    transactions: readonly SampleTransaction[];
    total: number;
    monthLabel: string;
    onMarkPaid: (transaction: SampleTransaction) => void;
}) {
    return (
        <section aria-label="Daftar transaksi" className="mt-4 lg:hidden">
            <div className="flex items-baseline justify-between gap-3">
                <h2 className="text-label text-content">{monthLabel}</h2>
                <p className="text-caption text-content-muted">{total} transaksi</p>
            </div>
            {transactions.length > 0 ? (
                <ul className="mt-3 flex flex-col gap-3">
                    {transactions.map((item) => {
                        const details = [
                            formatShortDate(item.date),
                            item.receiving,
                            ...(item.payment === 'DP' ? [`Dibayar ${formatRupiah(item.paid ?? 0)}`] : []),
                        ].join(' · ');
                        const content = (
                            <>
                                <span className="flex items-baseline justify-between gap-3">
                                    <span className="text-label text-content">{item.buyer}</span>
                                    <span className="text-label whitespace-nowrap text-content">{formatRupiah(item.total)}</span>
                                </span>
                                <span className="mt-1 block text-body text-content">{formatItems(item)}</span>
                                <span className="mt-1 block text-body text-content-muted">{details}</span>
                                <span className="mt-2 flex flex-wrap gap-2">
                                    <StatusBadge domain="payment" status={item.payment} />
                                    <StatusBadge domain="order" status={item.order} />
                                </span>
                            </>
                        );
                        const cardClasses = 'block w-full rounded-card border border-line bg-surface p-4 text-left';

                        return (
                            <li key={item.id}>
                                {item.payment === 'Lunas' ? (
                                    <div className={cardClasses}>{content}</div>
                                ) : (
                                    <button
                                        type="button"
                                        aria-haspopup="dialog"
                                        onClick={() => onMarkPaid(item)}
                                        className={`${cardClasses} cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest`}
                                    >
                                        <span className="sr-only">Tandai lunas. </span>
                                        {content}
                                    </button>
                                )}
                            </li>
                        );
                    })}
                </ul>
            ) : (
                <p className="mt-6 text-center text-body text-content-muted">Tidak ada transaksi yang cocok dengan pencarian atau filter ini.</p>
            )}
        </section>
    );
}
