import { AdminCard } from '@/components/admin/admin-card';
import { AdminTable, AdminTd, AdminTh } from '@/components/admin/admin-table';
import type { DashboardUnpaidRow } from '@/components/admin/dashboard/dashboard-types';
import {
    formatIsoShortDate,
    formatItemSummary,
    paymentBadgeLabel,
} from '@/components/admin/transactions/transaction-format';
import { LinkAction } from '@/components/public/link-action';
import { StatusBadge } from '@/components/shared/status-badge';
import { Button } from '@/components/ui/button';
import { formatRupiah } from '@/lib/currency';

/**
 * "Belum lunas": unpaid and DP transactions (oldest first, as sent by the
 * server) with the outstanding amount and a "Tandai lunas" action that opens
 * the payment dialog. The caption states the server's total receivable and
 * count, which can exceed the listed rows.
 */
export function UnpaidCard({
    transactions,
    receivable,
    receivableCount,
    transactionsHref,
    onMarkPaid,
}: {
    transactions: readonly DashboardUnpaidRow[];
    receivable: number;
    receivableCount: number;
    transactionsHref?: string;
    onMarkPaid: (transaction: DashboardUnpaidRow) => void;
}) {
    return (
        <AdminCard aria-labelledby="unpaid-title" className="min-w-0 flex-1">
            <div className="flex items-start justify-between gap-4">
                <div>
                    <h2 id="unpaid-title" className="text-h3 text-content">
                        Belum lunas
                    </h2>
                    <p className="mt-1 text-caption text-content-muted">
                        {receivableCount.toLocaleString('id-ID')} transaksi ·
                        sisa tagihan {formatRupiah(receivable)}
                    </p>
                </div>
                <LinkAction
                    href={transactionsHref}
                    variant="link"
                    className="h-auto"
                >
                    Lihat riwayat →
                </LinkAction>
            </div>
            <div className="mt-4 border-t border-line pt-4">
                {transactions.length > 0 ? (
                    <AdminTable>
                        <thead>
                            <tr>
                                <AdminTh>Pembeli</AdminTh>
                                <AdminTh>Tanggal</AdminTh>
                                <AdminTh align="right">Sisa tagihan</AdminTh>
                                <AdminTh>Status</AdminTh>
                                <AdminTh>
                                    <span className="sr-only">Aksi</span>
                                </AdminTh>
                            </tr>
                        </thead>
                        <tbody>
                            {transactions.map((item) => (
                                <tr key={item.id}>
                                    <AdminTd>
                                        <p className="text-label text-content">
                                            {item.buyer}
                                        </p>
                                        <p className="text-caption text-content-muted">
                                            {formatItemSummary(item.items)}
                                        </p>
                                    </AdminTd>
                                    <AdminTd>
                                        {formatIsoShortDate(item.date)}
                                    </AdminTd>
                                    <AdminTd
                                        align="right"
                                        className="text-label"
                                    >
                                        {formatRupiah(item.outstanding)}
                                    </AdminTd>
                                    <AdminTd>
                                        <StatusBadge
                                            domain="payment"
                                            status={paymentBadgeLabel(
                                                item.paymentStatus ?? 'belum',
                                            )}
                                        />
                                    </AdminTd>
                                    <AdminTd align="right" className="pr-0">
                                        <Button
                                            variant="link"
                                            className="h-auto"
                                            onClick={() => onMarkPaid(item)}
                                            aria-label={`Tandai lunas: ${item.buyer}`}
                                        >
                                            Tandai lunas
                                        </Button>
                                    </AdminTd>
                                </tr>
                            ))}
                        </tbody>
                    </AdminTable>
                ) : (
                    <p className="py-6 text-center text-body text-content-muted">
                        Semua transaksi sudah lunas.
                    </p>
                )}
            </div>
        </AdminCard>
    );
}
