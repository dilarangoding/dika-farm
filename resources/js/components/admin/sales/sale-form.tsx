import { useForm } from '@inertiajs/react';
import { useState } from 'react';
import { store } from '@/actions/App/Http/Controllers/Admin/SaleController';
import {
    correct,
    update,
} from '@/actions/App/Http/Controllers/Admin/TransactionController';
import { AdminCard } from '@/components/admin/admin-card';
import { AdminField } from '@/components/admin/admin-field';
import {
    BuyerCard,
    ItemsCard,
    PaymentCard,
    ReceivingCard,
} from '@/components/admin/sales/sale-cards';
import type { SaleFieldsProps } from '@/components/admin/sales/sale-cards';
import { saleTotal } from '@/components/admin/sales/sale-content';
import {
    SaleMobileBar,
    SaleSummary,
} from '@/components/admin/sales/sale-summary';
import type { SaleSummaryFigures } from '@/components/admin/sales/sale-summary';
import type {
    SaleFormData,
    SaleFormMode,
    SaleProductOption,
    TransactionDetail,
} from '@/components/admin/transactions/transaction-types';
import { Callout } from '@/components/ui/callout';
import { Input } from '@/components/ui/input';

/** Fields that have their own place in the form; any other server message is listed at the top. */
const knownErrorKeys = new Set([
    'submission_token',
    'transaction_date',
    'buyer_name',
    'buyer_phone',
    'receiving_method',
    'delivery_address',
    'scheduled_date',
    'order_status',
    'payment_status',
    'deposit_amount',
    'paid_on',
    'note',
    'delivery_charge',
    'items',
    'reason',
]);

function initialData(
    mode: SaleFormMode,
    today: string,
    transaction: TransactionDetail | undefined,
): SaleFormData {
    return {
        submission_token: mode === 'create' ? crypto.randomUUID() : '',
        transaction_date: transaction?.date ?? today,
        buyer_name: transaction?.buyer ?? '',
        buyer_phone: transaction?.phone ?? '',
        receiving_method: transaction?.receiving ?? 'pickup',
        delivery_address: transaction?.address ?? '',
        scheduled_date: transaction?.scheduledDate ?? '',
        order_status:
            transaction?.orderStatus === 'selesai' ? 'selesai' : 'disiapkan',
        payment_status: 'belum',
        deposit_amount: 0,
        paid_on: today,
        note: transaction?.note ?? '',
        delivery_charge: transaction?.deliveryCharge ?? 0,
        items: transaction
            ? transaction.items.map((item) => ({
                  key: crypto.randomUUID(),
                  product_id: String(item.productId),
                  quantity: item.quantity,
                  unit_price: item.unitPrice,
              }))
            : [
                  {
                      key: crypto.randomUUID(),
                      product_id: '',
                      quantity: 1,
                      unit_price: 0,
                  },
              ],
        reason: '',
    };
}

/** Payload of each mode: the exact fields the Form Requests accept. Totals and statuses are never sent. */
function payloadOf(
    mode: SaleFormMode,
    data: SaleFormData,
): Record<string, unknown> {
    const items = data.items.map((item) => ({
        product_id: Number(item.product_id) || null,
        quantity: Number.isFinite(item.quantity) ? item.quantity : null,
        unit_price: item.unit_price,
    }));
    const lines = {
        transaction_date: data.transaction_date,
        delivery_charge: data.delivery_charge,
        items,
    };

    if (mode === 'correct') {
        return { reason: data.reason, ...lines };
    }

    const common = {
        ...lines,
        buyer_name: data.buyer_name,
        buyer_phone: data.buyer_phone === '' ? null : data.buyer_phone,
        receiving_method: data.receiving_method,
        delivery_address:
            data.receiving_method === 'delivery' ? data.delivery_address : null,
        scheduled_date: data.scheduled_date === '' ? null : data.scheduled_date,
        order_status: data.order_status,
        note: data.note === '' ? null : data.note,
    };

    if (mode === 'edit') {
        return common;
    }

    return {
        ...common,
        submission_token: data.submission_token,
        payment_status: data.payment_status,
        ...(data.payment_status === 'dp'
            ? { deposit_amount: data.deposit_amount }
            : {}),
        ...(data.payment_status !== 'belum' ? { paid_on: data.paid_on } : {}),
    };
}

/**
 * One responsive form for "Catat penjualan baru" (`create`), "Ubah transaksi"
 * (`edit`, no active payments: everything editable) and the correction of a
 * transaction with payments (`correct`: reason, date, delivery charge and
 * lines only). The cards and the summary share this state, so a viewport
 * change never resets anything. The server computes every total and status;
 * the summary only previews arithmetic.
 */
export function SaleForm({
    mode,
    products,
    today,
    transaction,
    cancelHref,
}: {
    mode: SaleFormMode;
    products: readonly SaleProductOption[];
    today: string;
    transaction?: TransactionDetail;
    cancelHref?: string;
}) {
    const [initial] = useState(() => initialData(mode, today, transaction));
    const form = useForm<SaleFormData>(initial);
    const { data } = form;
    const errors: Record<string, string | undefined> = form.errors;

    const setField: SaleFieldsProps['setField'] = (key, value) =>
        form.setData((current) => ({ ...current, [key]: value }));
    const fields: SaleFieldsProps = { data, setField, errors, today };

    const total = saleTotal(data.items, data.delivery_charge);
    const figures: SaleSummaryFigures =
        mode === 'create'
            ? {
                  total,
                  paid:
                      data.payment_status === 'lunas'
                          ? total
                          : data.payment_status === 'dp'
                            ? Math.min(data.deposit_amount, total)
                            : 0,
                  paidLabel: 'Sudah dibayar (DP)',
              }
            : mode === 'correct'
              ? { total, paid: transaction?.effectivePaid ?? 0 }
              : { total };

    const otherErrors = Object.entries(errors).filter(
        ([key, message]) =>
            message && !knownErrorKeys.has(key) && !key.startsWith('items.'),
    );

    const submit = () => {
        form.transform((current) => payloadOf(mode, current));

        if (mode === 'create') {
            form.post(store().url, { preserveScroll: true });
        } else if (transaction && mode === 'edit') {
            form.put(update.url(transaction.id), { preserveScroll: true });
        } else if (transaction) {
            form.put(correct.url(transaction.id), { preserveScroll: true });
        }
    };

    return (
        <form
            noValidate
            onSubmit={(event) => {
                event.preventDefault();
                submit();
            }}
            className="mt-4 flex flex-col gap-4 lg:mt-6 lg:flex-row lg:items-start"
        >
            <div className="flex w-full min-w-0 flex-1 flex-col gap-4">
                {otherErrors.length > 0 ? (
                    <ul
                        role="alert"
                        className="flex flex-col gap-1 rounded-control bg-error-soft p-4 text-caption text-error"
                    >
                        {otherErrors.map(([key, message]) => (
                            <li key={key}>{message}</li>
                        ))}
                    </ul>
                ) : null}
                {mode === 'correct' ? (
                    <>
                        <Callout showIcon title="Koreksi transaksi">
                            Transaksi ini sudah punya pembayaran. Perubahan
                            tanggal, ongkos kirim dan bibit dicatat sebagai
                            koreksi dan wajib disertai alasan. Total baru tidak
                            boleh lebih rendah dari jumlah yang sudah dibayar.
                        </Callout>
                        <AdminCard aria-labelledby="sale-reason-title">
                            <h2
                                id="sale-reason-title"
                                className="text-h3 text-content"
                            >
                                Alasan koreksi
                            </h2>
                            <AdminField
                                id="sale-reason"
                                label="Alasan"
                                helper="Contoh: jumlah bibit salah catat"
                                error={errors.reason}
                                className="mt-4"
                            >
                                <Input
                                    id="sale-reason"
                                    maxLength={255}
                                    value={data.reason}
                                    onChange={(event) =>
                                        setField('reason', event.target.value)
                                    }
                                    aria-invalid={Boolean(errors.reason)}
                                />
                            </AdminField>
                        </AdminCard>
                    </>
                ) : null}
                <BuyerCard {...fields} mode={mode} />
                <ItemsCard {...fields} products={products} />
                {mode !== 'correct' ? <ReceivingCard {...fields} /> : null}
                {mode !== 'correct' ? (
                    <PaymentCard {...fields} mode={mode} />
                ) : null}
            </div>
            <SaleSummary
                items={data.items}
                products={products}
                deliveryCharge={data.delivery_charge}
                figures={figures}
                mode={mode}
                processing={form.processing}
                cancelHref={cancelHref}
            />
            <SaleMobileBar
                figures={figures}
                mode={mode}
                processing={form.processing}
            />
        </form>
    );
}
