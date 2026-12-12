import { Pencil } from 'lucide-react';
import { AdminTable, AdminTd, AdminTh } from '@/components/admin/admin-table';
import { formatItems, formatRupiah, formatShortDate } from '@/components/admin/sample-transactions';
import type { SampleTransaction } from '@/components/admin/sample-transactions';
import { StatusBadge } from '@/components/shared/status-badge';

/**
 * Transaction table of Riwayat Transaksi. Rows are not links: the finals draw
 * no detail view, only an edit (pencil) icon, which is unavailable here (no
 * edit screen exists), so it renders as a disabled icon button.
 */
export function HistoryTable({ transactions }: { transactions: readonly SampleTransaction[] }) {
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
                    <AdminTh><span className="sr-only">Aksi</span></AdminTh>
                </tr>
            </thead>
            <tbody>
                {transactions.map((item) => (
                    <tr key={item.id}>
                        <AdminTd className="whitespace-nowrap">{formatShortDate(item.date)}</AdminTd>
                        <AdminTd>
                            <p className="text-label text-content">{item.buyer}</p>
                            {item.contact ? <p className="text-caption text-content-muted">{item.contact}</p> : null}
                        </AdminTd>
                        <AdminTd className="max-w-52">{formatItems(item)}</AdminTd>
                        <AdminTd className="whitespace-nowrap text-content-muted">{item.receiving}</AdminTd>
                        <AdminTd align="right" className="text-label whitespace-nowrap">{formatRupiah(item.total)}</AdminTd>
                        <AdminTd>
                            <StatusBadge domain="payment" status={item.payment} />
                            {item.payment === 'DP' ? (
                                <p className="mt-1 text-caption whitespace-nowrap text-content-muted">Dibayar {formatRupiah(item.paid ?? 0)}</p>
                            ) : null}
                        </AdminTd>
                        <AdminTd><StatusBadge domain="order" status={item.order} /></AdminTd>
                        <AdminTd className="pr-0">
                            <button
                                type="button"
                                disabled
                                aria-label={`Ubah transaksi ${item.buyer} (belum tersedia)`}
                                className="grid size-10 cursor-not-allowed place-items-center rounded-full text-content"
                            >
                                <Pencil aria-hidden="true" className="size-5" />
                            </button>
                        </AdminTd>
                    </tr>
                ))}
            </tbody>
        </AdminTable>
    );
}
