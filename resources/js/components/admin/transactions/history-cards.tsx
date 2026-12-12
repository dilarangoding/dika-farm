import { Link } from '@inertiajs/react';
import { show } from '@/actions/App/Http/Controllers/Admin/TransactionController';
import { RowPaymentBadge } from '@/components/admin/transactions/history-table';
import {
    formatIsoShortDate,
    formatItemSummary,
    receivingLabels,
} from '@/components/admin/transactions/transaction-format';
import type { TransactionRow } from '@/components/admin/transactions/transaction-types';
import { StatusBadge } from '@/components/shared/status-badge';
import { Button } from '@/components/ui/button';
import { formatRupiah } from '@/lib/currency';

/**
 * Mobile composition of Riwayat transaksi (Admin Mobile · Riwayat
 * Transaksi.png): a month line with the count, then one card per transaction
 * (buyer and total, items, "date · receiving", payment and order badges).
 * Shown below `lg` instead of the table. The card opens the transaction
 * detail; a separate "Tandai lunas" button (the Tandai lunas sheet) appears
 * while something is outstanding.
 */
export function HistoryCards({
    transactions,
    total,
    monthLabel,
    onMarkPaid,
}: {
    transactions: readonly TransactionRow[];
    total: number;
    monthLabel: string;
    onMarkPaid: (transaction: TransactionRow) => void;
}) {
    return (
        <section aria-label="Daftar transaksi" className="mt-4 lg:hidden">
            <div className="flex items-baseline justify-between gap-3">
                <h2 className="text-label text-content">{monthLabel}</h2>
                <p className="text-caption text-content-muted">
                    {total} transaksi
                </p>
            </div>
            {transactions.length > 0 ? (
                <ul className="mt-3 flex flex-col gap-3">
                    {transactions.map((item) => {
                        const details = [
                            formatIsoShortDate(item.date),
                            receivingLabels[item.receiving],
                            ...(item.paymentStatus === 'sebagian'
                                ? [`Dibayar ${formatRupiah(item.paid)}`]
                                : []),
                            ...(item.outstanding > 0
                                ? [`Sisa ${formatRupiah(item.outstanding)}`]
                                : []),
                        ].join(' · ');

                        return (
                            <li
                                key={item.id}
                                className="rounded-card border border-line bg-surface p-4"
                            >
                                <Link
                                    href={show.url(item.id)}
                                    className="block rounded-thumb focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
                                >
                                    <span className="flex items-baseline justify-between gap-3">
                                        <span className="text-label text-content">
                                            {item.buyer}
                                        </span>
                                        <span className="text-label whitespace-nowrap text-content">
                                            {formatRupiah(item.total)}
                                        </span>
                                    </span>
                                    {item.phone ? (
                                        <span className="mt-1 block text-caption text-content-muted">
                                            {item.phone}
                                        </span>
                                    ) : null}
                                    <span className="mt-1 block text-body text-content">
                                        {formatItemSummary(item.items)}
                                    </span>
                                    <span className="mt-1 block text-body text-content-muted">
                                        {details}
                                    </span>
                                    <span className="mt-2 flex flex-wrap gap-2">
                                        <RowPaymentBadge row={item} />
                                        {item.orderStatus !== 'dibatalkan' ? (
                                            <StatusBadge
                                                domain="order"
                                                status={
                                                    item.orderStatus ===
                                                    'selesai'
                                                        ? 'Selesai'
                                                        : 'Disiapkan'
                                                }
                                            />
                                        ) : null}
                                    </span>
                                </Link>
                                {item.outstanding > 0 ? (
                                    <Button
                                        variant="outline"
                                        className="mt-3 w-full"
                                        aria-haspopup="dialog"
                                        onClick={() => onMarkPaid(item)}
                                    >
                                        Tandai lunas
                                        <span className="sr-only">
                                            {' '}
                                            {item.buyer}
                                        </span>
                                    </Button>
                                ) : null}
                            </li>
                        );
                    })}
                </ul>
            ) : (
                <p className="mt-6 text-center text-body text-content-muted">
                    Tidak ada transaksi yang cocok dengan pencarian atau filter
                    ini.
                </p>
            )}
        </section>
    );
}
