import { Head, Link, useForm } from '@inertiajs/react';
import { useState } from 'react';
import type { ReactNode } from 'react';
import {
    edit,
    updateOrderStatus,
} from '@/actions/App/Http/Controllers/Admin/TransactionController';
import { orderOptions } from '@/components/admin/sales/sale-content';
import {
    voidMethod,
    voidRefund,
} from '@/actions/App/Http/Controllers/Admin/PaymentController';
import { AdminCard } from '@/components/admin/admin-card';
import { AdminMobileTaskHeader } from '@/components/admin/admin-mobile-header';
import { AdminPageHeader } from '@/components/admin/admin-page-header';
import { AdminTable, AdminTd, AdminTh } from '@/components/admin/admin-table';
import { PaymentDialog } from '@/components/admin/transactions/payment-dialog';
import {
    CancelTransactionDialog,
    ReasonDialog,
    RefundDialog,
} from '@/components/admin/transactions/transaction-dialogs';
import {
    businessToday,
    formatInstant,
    formatIsoMedium,
    paymentBadgeLabel,
    receivingLabels,
} from '@/components/admin/transactions/transaction-format';
import type {
    PaymentRecord,
    RefundRecord,
    SaleOrderChoice,
    TransactionDetail as TransactionDetailData,
} from '@/components/admin/transactions/transaction-types';
import { orderStatusLabels } from '@/components/public/store/order-presentation';
import { StatusBadge } from '@/components/shared/status-badge';
import { Button } from '@/components/ui/button';
import { buttonClassName } from '@/components/ui/button-styles';
import { Callout } from '@/components/ui/callout';
import { SegmentedControl } from '@/components/ui/segmented-control';
import { AdminLayout } from '@/layouts/admin-layout';
import { transactions as transactionsRoute } from '@/routes/admin';
import { formatRupiah } from '@/lib/currency';

type DialogState =
    | { type: 'pay' }
    | { type: 'cancel' }
    | { type: 'void'; payment: PaymentRecord }
    | { type: 'refund'; payment: PaymentRecord }
    | { type: 'voidRefund'; refund: RefundRecord };

function OrderStatusForm({
    transaction,
}: {
    transaction: TransactionDetailData;
}) {
    const form = useForm<{ order_status: SaleOrderChoice }>({
        order_status:
            transaction.orderStatus === 'selesai' ? 'selesai' : 'disiapkan',
    });

    return (
        <form
            className="mt-2 flex flex-col items-start gap-2"
            onSubmit={(event) => {
                event.preventDefault();
                form.patch(updateOrderStatus.url(transaction.id), {
                    preserveScroll: true,
                });
            }}
        >
            <SegmentedControl
                aria-label="Status pesanan"
                aria-invalid={Boolean(form.errors.order_status)}
                aria-describedby={
                    form.errors.order_status ? 'order-status-error' : undefined
                }
                options={orderOptions}
                value={form.data.order_status}
                disabled={form.processing}
                onChange={(value) =>
                    form.setData('order_status', value as SaleOrderChoice)
                }
            />
            {form.errors.order_status ? (
                <p
                    id="order-status-error"
                    role="alert"
                    className="text-caption text-error"
                >
                    {form.errors.order_status}
                </p>
            ) : null}
            <Button
                type="submit"
                variant="outline"
                disabled={
                    form.processing ||
                    form.data.order_status === transaction.orderStatus
                }
            >
                {form.processing ? 'Menyimpan...' : 'Simpan status pesanan'}
            </Button>
        </form>
    );
}

function Detail({ label, children }: { label: string; children: ReactNode }) {
    return (
        <div>
            <dt className="text-caption text-content-muted">{label}</dt>
            <dd className="mt-0.5 text-body text-content">{children}</dd>
        </div>
    );
}

function Row({
    label,
    value,
    strong = false,
}: {
    label: string;
    value: string;
    strong?: boolean;
}) {
    return (
        <div
            className={
                strong
                    ? 'flex justify-between gap-3 text-label text-content'
                    : 'flex justify-between gap-3 text-body text-content-muted'
            }
        >
            <dt>{label}</dt>
            <dd>{value}</dd>
        </div>
    );
}

function ActionButton({
    allowed,
    onClick,
    children,
    variant = 'outline',
    className,
}: {
    allowed: boolean;
    onClick: () => void;
    children: ReactNode;
    variant?: 'outline' | 'primary';
    className?: string;
}) {
    return (
        <Button
            variant={variant}
            className={className}
            disabled={!allowed}
            aria-disabled={!allowed}
            aria-haspopup="dialog"
            onClick={onClick}
        >
            {children}
        </Button>
    );
}

export default function TransactionDetail({
    transaction,
}: {
    transaction: TransactionDetailData;
}) {
    const [dialog, setDialog] = useState<DialogState>();
    const today = businessToday();
    const cancelled = transaction.cancellation !== null;
    const activePayments = transaction.payments.filter(
        (payment) => !payment.voided,
    );
    const close = () => setDialog(undefined);
    const backHref = transactionsRoute().url;

    const actions = (
        <>
            <ActionButton
                allowed={transaction.can.recordPayment}
                onClick={() => setDialog({ type: 'pay' })}
                variant="primary"
            >
                Catat pembayaran
            </ActionButton>
            {transaction.can.edit ? (
                <Link
                    href={edit.url(transaction.id)}
                    className={buttonClassName('outline')}
                >
                    {transaction.can.correct ? 'Koreksi' : 'Ubah'}
                </Link>
            ) : (
                <Button variant="outline" disabled aria-disabled="true">
                    Ubah
                </Button>
            )}
            <ActionButton
                allowed={transaction.can.cancel}
                onClick={() => setDialog({ type: 'cancel' })}
            >
                Batalkan transaksi
            </ActionButton>
        </>
    );

    return (
        <>
            <Head title={`Transaksi ${transaction.buyer}`} />
            <AdminMobileTaskHeader
                title="Detail transaksi"
                backHref={backHref}
                backLabel="Kembali ke Riwayat transaksi"
            />
            <AdminPageHeader
                eyebrow={
                    <nav aria-label="Breadcrumb">
                        Buku kas usaha /{' '}
                        <Link
                            href={backHref}
                            className="rounded-thumb focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
                        >
                            Riwayat transaksi
                        </Link>
                    </nav>
                }
                title={transaction.buyer}
                description={`Transaksi ${formatIsoMedium(transaction.date)}`}
            />
            <div className="mt-4 flex flex-wrap gap-2 lg:mt-6">{actions}</div>

            {transaction.attentionNote ? (
                <Callout
                    tone="warning"
                    role="alert"
                    showIcon
                    title="Perlu perhatian"
                    className="mt-4"
                >
                    {transaction.attentionNote}
                </Callout>
            ) : null}

            {cancelled ? (
                <Callout
                    role="status"
                    showIcon
                    title="Transaksi dibatalkan"
                    className="mt-4"
                >
                    {[
                        transaction.cancellation?.reason,
                        transaction.cancellation?.at
                            ? `Dibatalkan ${formatInstant(transaction.cancellation.at)}`
                            : null,
                        transaction.cancellation?.by
                            ? `oleh ${transaction.cancellation.by}`
                            : null,
                    ]
                        .filter(Boolean)
                        .join(' · ')}
                </Callout>
            ) : null}

            <div className="mt-4 flex flex-col gap-4 lg:flex-row lg:items-start">
                <div className="flex min-w-0 flex-1 flex-col gap-4">
                    <AdminCard aria-labelledby="detail-info-title">
                        <h2
                            id="detail-info-title"
                            className="text-h3 text-content"
                        >
                            Pembeli &amp; penerimaan
                        </h2>
                        <dl className="mt-4 grid gap-4 md:grid-cols-2">
                            <Detail label="Pembeli">{transaction.buyer}</Detail>
                            <Detail label="Nomor WhatsApp">
                                {transaction.phoneDisplay ?? '-'}
                            </Detail>
                            <Detail label="Tanggal transaksi">
                                {formatIsoMedium(transaction.date)}
                            </Detail>
                            <Detail label="Penerimaan">
                                {receivingLabels[transaction.receiving]}
                            </Detail>
                            <Detail
                                label={
                                    transaction.receiving === 'delivery'
                                        ? 'Estimasi jadwal kirim'
                                        : 'Estimasi jadwal ambil'
                                }
                            >
                                {transaction.scheduledDate
                                    ? formatIsoMedium(transaction.scheduledDate)
                                    : '-'}
                            </Detail>
                            {transaction.receiving === 'delivery' ? (
                                <Detail label="Alamat kirim">
                                    {transaction.address ?? '-'}
                                </Detail>
                            ) : null}
                        </dl>
                        <dl className="mt-4 grid gap-4 md:grid-cols-2">
                            <Detail label="Status pesanan">
                                {cancelled ? (
                                    <StatusBadge
                                        domain="payment"
                                        status="Dibatalkan"
                                    />
                                ) : (
                                    <StatusBadge
                                        domain="order"
                                        status={
                                            orderStatusLabels[
                                                transaction.orderStatus
                                            ]
                                        }
                                    />
                                )}
                                {transaction.can.edit ? (
                                    <OrderStatusForm
                                        key={`${transaction.id}-${transaction.orderStatus}`}
                                        transaction={transaction}
                                    />
                                ) : null}
                            </Detail>
                            <Detail label="Catatan">
                                {transaction.note ?? '-'}
                            </Detail>
                        </dl>
                    </AdminCard>

                    <AdminCard aria-labelledby="detail-items-title">
                        <h2
                            id="detail-items-title"
                            className="text-h3 text-content"
                        >
                            Bibit yang dibeli
                        </h2>
                        <div className="mt-4">
                            <AdminTable aria-label="Bibit yang dibeli">
                                <thead>
                                    <tr>
                                        <AdminTh>Bibit</AdminTh>
                                        <AdminTh align="right">Jumlah</AdminTh>
                                        <AdminTh align="right">
                                            Harga satuan
                                        </AdminTh>
                                        <AdminTh align="right">
                                            Subtotal
                                        </AdminTh>
                                    </tr>
                                </thead>
                                <tbody>
                                    {transaction.items.map((item) => (
                                        <tr key={item.id}>
                                            <AdminTd>
                                                {item.productName}
                                            </AdminTd>
                                            <AdminTd
                                                align="right"
                                                className="whitespace-nowrap"
                                            >
                                                {item.quantity.toLocaleString(
                                                    'id-ID',
                                                )}{' '}
                                                {item.unit}
                                            </AdminTd>
                                            <AdminTd
                                                align="right"
                                                className="whitespace-nowrap"
                                            >
                                                {formatRupiah(item.unitPrice)}
                                            </AdminTd>
                                            <AdminTd
                                                align="right"
                                                className="text-label whitespace-nowrap"
                                            >
                                                {formatRupiah(item.lineTotal)}
                                            </AdminTd>
                                        </tr>
                                    ))}
                                </tbody>
                            </AdminTable>
                        </div>
                    </AdminCard>

                    <AdminCard aria-labelledby="detail-payments-title">
                        <h2
                            id="detail-payments-title"
                            className="text-h3 text-content"
                        >
                            Pembayaran
                        </h2>
                        {transaction.payments.length === 0 ? (
                            <p className="mt-4 text-body text-content-muted">
                                Belum ada pembayaran tercatat.
                            </p>
                        ) : (
                            <ul className="mt-4 flex flex-col gap-3">
                                {transaction.payments.map((payment) => (
                                    <li
                                        key={payment.id}
                                        className="rounded-control border border-line p-3"
                                    >
                                        <div className="flex flex-wrap items-start justify-between gap-3">
                                            <div
                                                className={
                                                    payment.voided
                                                        ? 'text-content-muted line-through'
                                                        : 'text-content'
                                                }
                                            >
                                                <p className="text-label">
                                                    {formatRupiah(
                                                        payment.amount,
                                                    )}
                                                </p>
                                                <p className="text-caption">
                                                    {formatIsoMedium(
                                                        payment.paidOn,
                                                    )}
                                                    {payment.note
                                                        ? ` · ${payment.note}`
                                                        : ''}
                                                </p>
                                            </div>
                                            {payment.voided ? (
                                                <StatusBadge
                                                    domain="payment"
                                                    status="Dibatalkan"
                                                />
                                            ) : null}
                                        </div>
                                        {payment.voided &&
                                        payment.voidReason ? (
                                            <p className="mt-1 text-caption text-content-muted">
                                                Alasan: {payment.voidReason}
                                            </p>
                                        ) : null}
                                        {payment.refunds.length > 0 ? (
                                            <ul className="mt-3 flex flex-col gap-2 border-t border-line pt-3">
                                                {payment.refunds.map(
                                                    (refund) => (
                                                        <li
                                                            key={refund.id}
                                                            className="flex flex-wrap items-center justify-between gap-2 text-caption"
                                                        >
                                                            <span
                                                                className={
                                                                    refund.voided
                                                                        ? 'text-content-muted line-through'
                                                                        : 'text-content'
                                                                }
                                                            >
                                                                Pengembalian{' '}
                                                                {formatRupiah(
                                                                    refund.amount,
                                                                )}{' '}
                                                                ·{' '}
                                                                {formatIsoMedium(
                                                                    refund.refundedOn,
                                                                )}{' '}
                                                                ·{' '}
                                                                {refund.reason}
                                                            </span>
                                                            <span className="flex items-center gap-2">
                                                                {refund.voided ? (
                                                                    <StatusBadge
                                                                        domain="payment"
                                                                        status="Dibatalkan"
                                                                    />
                                                                ) : (
                                                                    <Button
                                                                        variant="link"
                                                                        className="h-11"
                                                                        disabled={
                                                                            cancelled
                                                                        }
                                                                        aria-haspopup="dialog"
                                                                        onClick={() =>
                                                                            setDialog(
                                                                                {
                                                                                    type: 'voidRefund',
                                                                                    refund,
                                                                                },
                                                                            )
                                                                        }
                                                                    >
                                                                        Batalkan
                                                                        pengembalian
                                                                    </Button>
                                                                )}
                                                            </span>
                                                        </li>
                                                    ),
                                                )}
                                            </ul>
                                        ) : null}
                                        {!payment.voided ? (
                                            <div className="mt-3 flex flex-wrap gap-2">
                                                <Button
                                                    variant="outline"
                                                    className="h-10 px-4"
                                                    disabled={
                                                        cancelled ||
                                                        payment.fromGateway
                                                    }
                                                    aria-haspopup="dialog"
                                                    onClick={() =>
                                                        setDialog({
                                                            type: 'void',
                                                            payment,
                                                        })
                                                    }
                                                >
                                                    Batalkan catatan
                                                </Button>
                                                <Button
                                                    variant="outline"
                                                    className="h-10 px-4"
                                                    disabled={
                                                        cancelled ||
                                                        payment.fromGateway
                                                    }
                                                    aria-haspopup="dialog"
                                                    onClick={() =>
                                                        setDialog({
                                                            type: 'refund',
                                                            payment,
                                                        })
                                                    }
                                                >
                                                    Kembalikan dana
                                                </Button>
                                            </div>
                                        ) : null}
                                    </li>
                                ))}
                            </ul>
                        )}
                        <p className="mt-3 text-caption text-content-muted">
                            {transaction.payments.some(
                                (payment) => payment.fromGateway,
                            )
                                ? 'Pembayaran online hanya dikembalikan dengan membatalkan pesanan.'
                                : 'Batalkan catatan dipakai bila pembayaran salah dicatat. Kembalikan dana dipakai bila uang benar-benar dikembalikan ke pembeli.'}
                        </p>
                    </AdminCard>

                    {transaction.corrections.length > 0 ? (
                        <AdminCard aria-labelledby="detail-corrections-title">
                            <h2
                                id="detail-corrections-title"
                                className="text-h3 text-content"
                            >
                                Riwayat koreksi
                            </h2>
                            <ul className="mt-4 flex flex-col gap-3">
                                {transaction.corrections.map((correction) => (
                                    <li
                                        key={correction.id}
                                        className="rounded-control border border-line p-3 text-body text-content"
                                    >
                                        <p className="text-label">
                                            {correction.reason}
                                        </p>
                                        <p className="text-content-muted">
                                            Total{' '}
                                            {formatRupiah(
                                                correction.beforeTotal,
                                            )}{' '}
                                            menjadi{' '}
                                            {formatRupiah(
                                                correction.afterTotal,
                                            )}
                                        </p>
                                        <p className="text-caption text-content-muted">
                                            {formatInstant(correction.at)}
                                            {correction.by
                                                ? ` · ${correction.by}`
                                                : ''}
                                        </p>
                                    </li>
                                ))}
                            </ul>
                        </AdminCard>
                    ) : null}
                </div>

                <AdminCard
                    aria-labelledby="detail-summary-title"
                    className="w-full shrink-0 lg:w-90"
                >
                    <h2
                        id="detail-summary-title"
                        className="text-h3 text-content"
                    >
                        Ringkasan
                    </h2>
                    <dl className="mt-3 flex flex-col gap-2 border-b border-line pb-4">
                        <Row
                            label="Total bibit"
                            value={formatRupiah(transaction.itemsTotal)}
                        />
                        <Row
                            label="Ongkos kirim"
                            value={formatRupiah(transaction.deliveryCharge)}
                        />
                    </dl>
                    <p className="mt-4 flex items-center justify-between gap-3">
                        <span className="text-label text-content">Total</span>
                        <span className="text-h1 text-forest">
                            {formatRupiah(transaction.total)}
                        </span>
                    </p>
                    <dl className="mt-4 flex flex-col gap-1 rounded-control bg-harvest-light p-4 text-body text-harvest-ink">
                        <Row
                            label="Sudah dibayar"
                            value={formatRupiah(transaction.effectivePaid)}
                        />
                        <Row
                            label="Sisa tagihan"
                            value={formatRupiah(transaction.outstanding)}
                            strong
                        />
                    </dl>
                    <p className="mt-4">
                        {cancelled || transaction.paymentStatus === null ? (
                            <StatusBadge domain="payment" status="Dibatalkan" />
                        ) : (
                            <StatusBadge
                                domain="payment"
                                status={paymentBadgeLabel(
                                    transaction.paymentStatus,
                                )}
                            />
                        )}
                    </p>
                </AdminCard>
            </div>

            {dialog?.type === 'pay' ? (
                <PaymentDialog
                    transactionId={transaction.id}
                    buyer={transaction.buyer}
                    outstanding={transaction.outstanding}
                    today={today}
                    onClose={close}
                />
            ) : null}
            {dialog?.type === 'void' ? (
                <ReasonDialog
                    title="Batalkan catatan pembayaran"
                    description={`Pembayaran ${formatRupiah(dialog.payment.amount)} tanggal ${formatIsoMedium(dialog.payment.paidOn)} dianggap salah dicatat dan tidak dihitung lagi. Bila uangnya dikembalikan ke pembeli, gunakan Kembalikan dana.`}
                    confirmLabel="Batalkan catatan"
                    url={voidMethod.url(dialog.payment.id)}
                    onClose={close}
                />
            ) : null}
            {dialog?.type === 'refund' ? (
                <RefundDialog
                    payment={dialog.payment}
                    today={today}
                    onClose={close}
                />
            ) : null}
            {dialog?.type === 'voidRefund' ? (
                <ReasonDialog
                    title="Batalkan pengembalian"
                    description={`Catatan pengembalian ${formatRupiah(dialog.refund.amount)} dianggap salah dan tidak dihitung lagi.`}
                    confirmLabel="Batalkan pengembalian"
                    url={voidRefund.url(dialog.refund.id)}
                    onClose={close}
                />
            ) : null}
            {dialog?.type === 'cancel' ? (
                <CancelTransactionDialog
                    transactionId={transaction.id}
                    activePayments={activePayments}
                    today={today}
                    onClose={close}
                />
            ) : null}
        </>
    );
}

TransactionDetail.layout = (page: ReactNode) => (
    <AdminLayout>{page}</AdminLayout>
);
