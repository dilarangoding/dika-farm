import { Link, router } from '@inertiajs/react';
import { AdminTable, AdminTd, AdminTh } from '@/components/admin/admin-table';
import {
    OnlineMarker,
    RowOrderBadge,
} from '@/components/admin/transactions/history-badges';
import { transactionHref } from '@/components/admin/transactions/history-links';
import { HistoryRowActions } from '@/components/admin/transactions/history-row-actions';
import {
    formatIsoShortDate,
    formatItemSummary,
    paymentBadgeLabel,
    receivingLabels,
} from '@/components/admin/transactions/transaction-format';
import type { TransactionRow } from '@/components/admin/transactions/transaction-types';
import { StatusBadge } from '@/components/shared/status-badge';
import { formatRupiah } from '@/lib/currency';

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
                        onClick={() => router.visit(transactionHref(item))}
                    >
                        <AdminTd className="whitespace-nowrap">
                            {formatIsoShortDate(item.date)}
                        </AdminTd>
                        <AdminTd>
                            <Link
                                href={transactionHref(item)}
                                onClick={(event) => event.stopPropagation()}
                                className="rounded-thumb text-label text-content focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
                            >
                                {item.buyer}
                            </Link>
                            {item.online ? (
                                <span className="ml-2">
                                    <OnlineMarker />
                                </span>
                            ) : null}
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
                                <RowOrderBadge row={item} />
                            )}
                        </AdminTd>
                        <AdminTd className="pr-0">
                            <HistoryRowActions
                                transaction={item}
                                onMarkPaid={onMarkPaid}
                            />
                        </AdminTd>
                    </tr>
                ))}
            </tbody>
        </AdminTable>
    );
}
