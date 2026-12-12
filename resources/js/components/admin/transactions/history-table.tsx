import { Link, router } from '@inertiajs/react';
import { show } from '@/actions/App/Http/Controllers/Admin/TransactionController';
import { AdminTable, AdminTd, AdminTh } from '@/components/admin/admin-table';
import {
    formatIsoShortDate,
    formatItemSummary,
    paymentBadgeLabel,
    receivingLabels,
} from '@/components/admin/transactions/transaction-format';
import type { TransactionRow } from '@/components/admin/transactions/transaction-types';
import { StatusBadge } from '@/components/shared/status-badge';
import { Button } from '@/components/ui/button';
import { buttonClassName } from '@/components/ui/button-styles';
import { formatRupiah } from '@/lib/currency';

/** Payment badge of a row: the derived status, or "Dibatalkan" for a cancelled transaction. */
export function RowPaymentBadge({ row }: { row: TransactionRow }) {
    return row.paymentStatus === null || row.orderStatus === 'dibatalkan' ? (
        <StatusBadge domain="payment" status="Dibatalkan" />
    ) : (
        <StatusBadge
            domain="payment"
            status={paymentBadgeLabel(row.paymentStatus)}
        />
    );
}

/**
 * Transaction table of Riwayat transaksi. A row opens the transaction detail
 * (the buyer name is the real link; clicking elsewhere on the row does the
 * same). "Tandai lunas" appears while something is outstanding.
 */
export function HistoryTable({
    transactions,
    onMarkPaid,
}: {
    transactions: readonly TransactionRow[];
    onMarkPaid: (transaction: TransactionRow) => void;
}) {
    return (
        <AdminTable aria-label="Riwayat transaksi" className="max-lg:hidden">
            <thead>
                <tr>
                    <AdminTh>Tanggal</AdminTh>
                    <AdminTh>Pembeli</AdminTh>
                    <AdminTh>Bibit</AdminTh>
                    <AdminTh>Penerimaan</AdminTh>
                    <AdminTh align="right">Total</AdminTh>
                    <AdminTh>Pembayaran</AdminTh>
                    <AdminTh>Pesanan</AdminTh>
                    <AdminTh>
                        <span className="sr-only">Aksi</span>
                    </AdminTh>
                </tr>
            </thead>
            <tbody>
                {transactions.map((item) => (
                    <tr
                        key={item.id}
                        className="cursor-pointer hover:bg-surface-alt"
                        onClick={() => router.visit(show.url(item.id))}
                    >
                        <AdminTd className="whitespace-nowrap">
                            {formatIsoShortDate(item.date)}
                        </AdminTd>
                        <AdminTd>
                            <Link
                                href={show.url(item.id)}
                                onClick={(event) => event.stopPropagation()}
                                className="rounded-thumb text-label text-content focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
                            >
                                {item.buyer}
                            </Link>
                            {item.phone ? (
                                <p className="text-caption text-content-muted">
                                    {item.phone}
                                </p>
                            ) : null}
                        </AdminTd>
                        <AdminTd className="max-w-52">
                            {formatItemSummary(item.items)}
                        </AdminTd>
                        <AdminTd className="whitespace-nowrap text-content-muted">
                            {receivingLabels[item.receiving]}
                        </AdminTd>
                        <AdminTd
                            align="right"
                            className="text-label whitespace-nowrap"
                        >
                            {formatRupiah(item.total)}
                        </AdminTd>
                        <AdminTd>
                            <RowPaymentBadge row={item} />
                            {item.orderStatus !== 'dibatalkan' &&
                            item.paymentStatus === 'sebagian' ? (
                                <p className="mt-1 text-caption whitespace-nowrap text-content-muted">
                                    Dibayar {formatRupiah(item.paid)}
                                </p>
                            ) : null}
                            {item.outstanding > 0 ? (
                                <p className="mt-1 text-caption whitespace-nowrap text-content-muted">
                                    Sisa {formatRupiah(item.outstanding)}
                                </p>
                            ) : null}
                        </AdminTd>
                        <AdminTd>
                            {item.orderStatus === 'dibatalkan' ? (
                                <span aria-hidden="true">-</span>
                            ) : (
                                <StatusBadge
                                    domain="order"
                                    status={
                                        item.orderStatus === 'selesai'
                                            ? 'Selesai'
                                            : 'Disiapkan'
                                    }
                                />
                            )}
                        </AdminTd>
                        <AdminTd className="pr-0">
                            <div
                                className="flex items-center justify-end gap-2"
                                onClick={(event) => event.stopPropagation()}
                            >
                                {item.outstanding > 0 ? (
                                    <Button
                                        variant="outline"
                                        className="h-10 px-4"
                                        onClick={() => onMarkPaid(item)}
                                        aria-haspopup="dialog"
                                    >
                                        Tandai lunas
                                        <span className="sr-only">
                                            {' '}
                                            {item.buyer}
                                        </span>
                                    </Button>
                                ) : null}
                                <Link
                                    href={show.url(item.id)}
                                    className={buttonClassName('link', 'h-10')}
                                >
                                    Detail
                                    <span className="sr-only">
                                        {' '}
                                        transaksi {item.buyer}
                                    </span>
                                </Link>
                            </div>
                        </AdminTd>
                    </tr>
                ))}
            </tbody>
        </AdminTable>
    );
}
