import { AdminCard } from '@/components/admin/admin-card';
import { AdminTable, AdminTd, AdminTh } from '@/components/admin/admin-table';
import { formatItems, formatRupiah, formatShortDate, outstandingAmount } from '@/components/admin/sample-transactions';
import type { SampleTransaction } from '@/components/admin/sample-transactions';
import { LinkAction } from '@/components/public/link-action';
import { StatusBadge } from '@/components/shared/status-badge';
import { Button } from '@/components/ui/button';

/**
 * "Belum lunas": unpaid and DP transactions (derived from the shared fixtures,
 * oldest first) with the outstanding amount and a "Tandai lunas" action that
 * opens the settlement overlay. The count and the sum in the caption are
 * computed from the listed rows (the final prints "4 transaksi · Rp9.250.000"
 * above six rows; that mismatch is a design-sample inconsistency).
 */
export function UnpaidCard({
    transactions,
    transactionsHref,
    onMarkPaid,
}: {
    transactions: readonly SampleTransaction[];
    transactionsHref?: string;
    onMarkPaid: (transaction: SampleTransaction) => void;
}) {
    const outstanding = transactions.reduce((sum, item) => sum + outstandingAmount(item), 0);

    return (
        <AdminCard aria-labelledby="unpaid-title" className="min-w-0 flex-1">
            <div className="flex items-start justify-between gap-4">
                <div>
                    <h2 id="unpaid-title" className="text-h3 text-content">Belum lunas</h2>
                    <p className="mt-1 text-caption text-content-muted">
                        {transactions.length} transaksi · sisa tagihan {formatRupiah(outstanding)}
                    </p>
                </div>
                <LinkAction href={transactionsHref} variant="link" className="h-auto">Lihat riwayat →</LinkAction>
            </div>
            <div className="mt-4 border-t border-line pt-4">
                <AdminTable>
                    <thead>
                        <tr>
                            <AdminTh>Pembeli</AdminTh>
                            <AdminTh>Tanggal</AdminTh>
                            <AdminTh align="right">Sisa tagihan</AdminTh>
                            <AdminTh>Status</AdminTh>
                            <AdminTh><span className="sr-only">Aksi</span></AdminTh>
                        </tr>
                    </thead>
                    <tbody>
                        {transactions.map((item) => (
                            <tr key={item.id}>
                                <AdminTd>
                                    <p className="text-label text-content">{item.buyer}</p>
                                    <p className="text-caption text-content-muted">{formatItems(item)}</p>
                                </AdminTd>
                                <AdminTd>{formatShortDate(item.date)}</AdminTd>
                                <AdminTd align="right" className="text-label">{formatRupiah(outstandingAmount(item))}</AdminTd>
                                <AdminTd><StatusBadge domain="payment" status={item.payment} /></AdminTd>
                                <AdminTd align="right" className="pr-0">
                                    <Button variant="link" className="h-auto" onClick={() => onMarkPaid(item)} aria-label={`Tandai lunas: ${item.buyer}`}>
                                        Tandai lunas
                                    </Button>
                                </AdminTd>
                            </tr>
                        ))}
                    </tbody>
                </AdminTable>
            </div>
        </AdminCard>
    );
}
