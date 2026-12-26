import { Plus, Trash2 } from 'lucide-react';
import { AdminCard } from '@/components/admin/admin-card';
import { AdminField } from '@/components/admin/admin-field';
import { ResponsiveText } from '@/components/admin/responsive-text';
import { MoneyInput } from '@/components/admin/sales/money-input';
import { StockWarning } from '@/components/admin/sales/stock-warning';
import {
    orderOptions,
    paymentOptions,
    saleReceivingOptions,
    saleSubtotal,
} from '@/components/admin/sales/sale-content';
import {
    parseIsoDate,
    toIsoDate,
} from '@/components/admin/transactions/transaction-format';
import type {
    ReceivingMethod,
    SaleFormData,
    SaleFormItem,
    SaleFormMode,
    SaleOrderChoice,
    SalePaymentChoice,
    SaleProductOption,
} from '@/components/admin/transactions/transaction-types';
import { Button } from '@/components/ui/button';
import { DatePicker } from '@/components/ui/date-picker';
import { Input } from '@/components/ui/input';
import { QuantityStepper } from '@/components/ui/quantity-stepper';
import { RadioCard } from '@/components/ui/radio-card';
import { SegmentedControl } from '@/components/ui/segmented-control';
import { Select } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { formatRupiah } from '@/lib/currency';
import { formatMediumDate } from '@/lib/date';

const fillSegments = 'flex w-full [&>label]:flex-1';

export type SaleFieldsProps = {
    data: SaleFormData;
    setField: <K extends keyof SaleFormData>(
        key: K,
        value: SaleFormData[K],
    ) => void;
    errors: Record<string, string | undefined>;

    today: string;
};

export function productOptionLabel(product: SaleProductOption): string {
    return product.archived ? `${product.name} (diarsipkan)` : product.name;
}

export function BuyerCard({
    data,
    setField,
    errors,
    today,
    mode,
}: SaleFieldsProps & { mode: SaleFormMode }) {
    const showBuyer = mode !== 'correct';

    return (
        <AdminCard aria-labelledby="sale-buyer-title">
            <h2 id="sale-buyer-title" className="text-h3 text-content">
                <span className="max-lg:hidden">1. </span>
                {showBuyer ? 'Pembeli' : 'Tanggal transaksi'}
            </h2>
            <div className="mt-4 grid gap-4 md:grid-cols-3">
                <AdminField
                    id="sale-date"
                    label="Tanggal transaksi"
                    helper="Tanggal harga disepakati"
                    error={errors.transaction_date}
                >
                    <DatePicker
                        id="sale-date"
                        iconPosition="none"
                        value={parseIsoDate(data.transaction_date)}
                        onChange={(date) => {
                            const iso = toIsoDate(date);

                            if (data.paid_on === data.transaction_date) {
                                setField('paid_on', iso);
                            }

                            setField('transaction_date', iso);
                        }}
                        formatDate={formatMediumDate}
                        calendarProps={{
                            disabled: { after: parseIsoDate(today) },
                        }}
                    />
                </AdminField>
                {showBuyer ? (
                    <>
                        <AdminField
                            id="sale-buyer"
                            label="Nama pembeli"
                            helper={
                                <ResponsiveText
                                    mobile="Perorangan atau nama usaha"
                                    desktop="Nama orang atau kelompok tani"
                                />
                            }
                            error={errors.buyer_name}
                        >
                            <Input
                                id="sale-buyer"
                                value={data.buyer_name}
                                onChange={(event) =>
                                    setField('buyer_name', event.target.value)
                                }
                                aria-invalid={Boolean(errors.buyer_name)}
                            />
                        </AdminField>
                        <AdminField
                            id="sale-whatsapp"
                            label="Nomor WhatsApp (opsional)"
                            helper={
                                <ResponsiveText
                                    mobile="Untuk mengirim nota"
                                    desktop="Untuk pengingat pembayaran"
                                />
                            }
                            error={errors.buyer_phone}
                        >
                            <Input
                                id="sale-whatsapp"
                                inputMode="tel"
                                placeholder="Contoh: 0812 3456 7890"
                                value={data.buyer_phone}
                                onChange={(event) =>
                                    setField('buyer_phone', event.target.value)
                                }
                                aria-invalid={Boolean(errors.buyer_phone)}
                            />
                        </AdminField>
                    </>
                ) : null}
            </div>
        </AdminCard>
    );
}

export function ItemsCard({
    data,
    setField,
    errors,
    products,
}: SaleFieldsProps & { products: readonly SaleProductOption[] }) {
    const options = products.map((product) => ({
        value: String(product.id),
        label: productOptionLabel(product),
    }));
    const items = data.items;

    const changeItem = (
        key: string,
        patch: Partial<Omit<SaleFormItem, 'key'>>,
    ) => {
        setField(
            'items',
            items.map((item) =>
                item.key === key ? { ...item, ...patch } : item,
            ),
        );
    };
    const chooseProduct = (key: string, productId: string) => {
        const product = products.find(
            (candidate) => String(candidate.id) === productId,
        );

        changeItem(key, {
            product_id: productId,
            ...(product ? { unit_price: product.price } : {}),
        });
    };
    const addItem = () => {
        setField('items', [
            ...items,
            {
                key: crypto.randomUUID(),
                product_id: '',
                quantity: 1,
                unit_price: 0,
            },
        ]);
    };
    const removeItem = (key: string) => {
        if (items.length > 1) {
            setField(
                'items',
                items.filter((item) => item.key !== key),
            );
        }
    };

    return (
        <AdminCard aria-labelledby="sale-items-title">
            <h2 id="sale-items-title" className="text-h3 text-content">
                <span className="max-lg:hidden">2. </span>
                <ResponsiveText mobile="Bibit" desktop="Bibit yang dibeli" />
            </h2>
            <ul className="mt-4 flex flex-col gap-3">
                {items.map((item, index) => {
                    const productError = errors[`items.${index}.product_id`];
                    const quantityError = errors[`items.${index}.quantity`];
                    const priceError = errors[`items.${index}.unit_price`];
                    const chosen = products.find(
                        (product) => String(product.id) === item.product_id,
                    );
                    const unit = chosen?.unit ?? 'polybag';
                    const totalQuantity = items
                        .filter((row) => row.product_id === item.product_id)
                        .reduce((sum, row) => sum + (row.quantity || 0), 0);

                    return (
                        <li
                            key={item.key}
                            className="rounded-control border border-line p-3"
                        >
                            <AdminField
                                id={`sale-product-${item.key}`}
                                label={`Jenis bibit baris ${index + 1}`}
                                error={productError}
                            >
                                <Select
                                    id={`sale-product-${item.key}`}
                                    options={options}
                                    placeholder="Pilih bibit"
                                    value={item.product_id}
                                    onValueChange={(productId) =>
                                        chooseProduct(item.key, productId)
                                    }
                                    aria-invalid={Boolean(productError)}
                                />
                            </AdminField>
                            <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-2">
                                <AdminField
                                    id={`sale-quantity-${item.key}`}
                                    label={`Jumlah (${unit})`}
                                    error={quantityError}
                                >
                                    <QuantityStepper
                                        id={`sale-quantity-${item.key}`}
                                        min={1}
                                        value={item.quantity}
                                        onChange={(quantity) =>
                                            changeItem(item.key, { quantity })
                                        }
                                        aria-invalid={Boolean(quantityError)}
                                        decrementLabel={`Kurangi jumlah baris ${index + 1}`}
                                        incrementLabel={`Tambah jumlah baris ${index + 1}`}
                                    />
                                </AdminField>
                                <AdminField
                                    id={`sale-price-${item.key}`}
                                    label="Harga satuan"
                                    error={priceError}
                                >
                                    <MoneyInput
                                        id={`sale-price-${item.key}`}
                                        value={item.unit_price}
                                        onValueChange={(unitPrice) =>
                                            changeItem(item.key, {
                                                unit_price: unitPrice,
                                            })
                                        }
                                        aria-invalid={Boolean(priceError)}
                                    />
                                </AdminField>
                            </div>
                            {chosen?.stock === undefined ? null : (
                                <StockWarning
                                    name={chosen.name}
                                    stock={chosen.stock}
                                    quantity={totalQuantity}
                                />
                            )}
                            <div className="mt-3 flex items-center justify-between gap-3">
                                <p className="text-body text-content-muted">
                                    {Number.isFinite(item.quantity)
                                        ? item.quantity.toLocaleString('id-ID')
                                        : 0}{' '}
                                    × {formatRupiah(item.unit_price)}
                                    <span className="mt-0.5 block text-label text-content">
                                        {formatRupiah(saleSubtotal(item))}
                                    </span>
                                </p>
                                <button
                                    type="button"
                                    aria-label={`Hapus baris ${index + 1}`}
                                    disabled={items.length === 1}
                                    onClick={() => removeItem(item.key)}
                                    className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-full text-content focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                    <Trash2
                                        aria-hidden="true"
                                        className="size-5"
                                    />
                                </button>
                            </div>
                        </li>
                    );
                })}
            </ul>
            {errors.items ? (
                <p role="alert" className="mt-2 text-caption text-error">
                    {errors.items}
                </p>
            ) : null}
            <Button variant="link" className="mt-3 gap-2" onClick={addItem}>
                <Plus aria-hidden="true" className="size-5" />
                Tambah bibit lain
            </Button>
            <AdminField
                id="sale-shipping"
                label="Ongkos kirim (disepakati)"
                helper="Kosongkan bila tidak ada ongkos kirim"
                error={errors.delivery_charge}
                className="mt-4 border-t border-line pt-4 md:max-w-xs"
            >
                <MoneyInput
                    id="sale-shipping"
                    value={data.delivery_charge}
                    onValueChange={(value) =>
                        setField('delivery_charge', value)
                    }
                    aria-invalid={Boolean(errors.delivery_charge)}
                />
            </AdminField>
        </AdminCard>
    );
}

export function ReceivingCard({ data, setField, errors }: SaleFieldsProps) {
    const delivery = data.receiving_method === 'delivery';

    return (
        <AdminCard aria-labelledby="sale-receiving-title">
            <h2 id="sale-receiving-title" className="text-h3 text-content">
                <span className="max-lg:hidden">3. </span>Penerimaan
            </h2>
            <fieldset className="mt-4">
                <legend className="sr-only">Cara penerimaan</legend>
                <div className="grid gap-3 md:grid-cols-2">
                    {saleReceivingOptions.map((option) => (
                        <RadioCard
                            key={option.value}
                            name="sale-receiving"
                            value={option.value}
                            title={option.title}
                            description={option.description}
                            checked={data.receiving_method === option.value}
                            onChange={() =>
                                setField(
                                    'receiving_method',
                                    option.value as ReceivingMethod,
                                )
                            }
                        />
                    ))}
                </div>
            </fieldset>
            {errors.receiving_method ? (
                <p role="alert" className="mt-2 text-caption text-error">
                    {errors.receiving_method}
                </p>
            ) : null}
            <div className="mt-4 grid gap-4 md:grid-cols-2">
                {delivery ? (
                    <AdminField
                        id="sale-address"
                        label="Alamat kirim"
                        helper="Sesuai yang dikirim pembeli di WhatsApp"
                        error={errors.delivery_address}
                    >
                        <Textarea
                            id="sale-address"
                            rows={2}
                            value={data.delivery_address}
                            onChange={(event) =>
                                setField('delivery_address', event.target.value)
                            }
                            aria-invalid={Boolean(errors.delivery_address)}
                        />
                    </AdminField>
                ) : null}
                <AdminField
                    id="sale-schedule"
                    label={
                        delivery
                            ? 'Estimasi jadwal kirim (opsional)'
                            : 'Estimasi jadwal ambil (opsional)'
                    }
                    helper="Bisa diubah kalau jadwal bergeser"
                    error={errors.scheduled_date}
                >
                    <DatePicker
                        id="sale-schedule"
                        iconPosition="none"
                        value={
                            data.scheduled_date === ''
                                ? undefined
                                : parseIsoDate(data.scheduled_date)
                        }
                        onChange={(date) =>
                            setField('scheduled_date', toIsoDate(date))
                        }
                        formatDate={formatMediumDate}
                    />
                    {data.scheduled_date !== '' ? (
                        <Button
                            variant="link"
                            className="mt-1 h-11"
                            onClick={() => setField('scheduled_date', '')}
                        >
                            Kosongkan tanggal
                        </Button>
                    ) : null}
                </AdminField>
            </div>
        </AdminCard>
    );
}

/** Card 4. Payment inputs exist only when creating: later payments go through "Catat pembayaran" on the detail page. */
export function PaymentCard({
    data,
    setField,
    errors,
    today,
    mode,
}: SaleFieldsProps & { mode: SaleFormMode }) {
    const creating = mode === 'create';

    return (
        <AdminCard aria-labelledby="sale-payment-title">
            <h2 id="sale-payment-title" className="text-h3 text-content">
                <span className="max-lg:hidden">4. </span>
                {creating ? (
                    <>Pembayaran &amp; status pesanan</>
                ) : (
                    'Status pesanan & catatan'
                )}
            </h2>
            <div className="mt-4 grid gap-4 md:grid-cols-7">
                {creating ? (
                    <div className="md:col-span-4">
                        <p
                            id="sale-payment-label"
                            className="text-label text-content"
                        >
                            Status pembayaran
                        </p>
                        <SegmentedControl
                            aria-labelledby="sale-payment-label"
                            className={`mt-2 ${fillSegments}`}
                            options={paymentOptions}
                            value={data.payment_status}
                            onChange={(value) =>
                                setField(
                                    'payment_status',
                                    value as SalePaymentChoice,
                                )
                            }
                        />
                        {errors.payment_status ? (
                            <p
                                role="alert"
                                className="mt-2 text-caption text-error"
                            >
                                {errors.payment_status}
                            </p>
                        ) : null}
                    </div>
                ) : null}
                <div className={creating ? 'md:col-span-3' : 'md:col-span-4'}>
                    <p
                        id="sale-order-label"
                        className="text-label text-content"
                    >
                        Status pesanan
                    </p>
                    <SegmentedControl
                        aria-labelledby="sale-order-label"
                        className={`mt-2 ${fillSegments}`}
                        options={orderOptions}
                        value={data.order_status}
                        onChange={(value) =>
                            setField('order_status', value as SaleOrderChoice)
                        }
                    />
                    {errors.order_status ? (
                        <p
                            role="alert"
                            className="mt-2 text-caption text-error"
                        >
                            {errors.order_status}
                        </p>
                    ) : null}
                </div>
            </div>
            <div className="mt-4 grid gap-4 md:grid-cols-2">
                {creating && data.payment_status === 'dp' ? (
                    <AdminField
                        id="sale-deposit"
                        label="Nominal DP"
                        helper="Uang yang sudah diterima"
                        error={errors.deposit_amount}
                    >
                        <MoneyInput
                            id="sale-deposit"
                            value={data.deposit_amount}
                            onValueChange={(value) =>
                                setField('deposit_amount', value)
                            }
                            aria-invalid={Boolean(errors.deposit_amount)}
                        />
                    </AdminField>
                ) : null}
                {creating && data.payment_status !== 'belum' ? (
                    <AdminField
                        id="sale-paid-on"
                        label="Tanggal diterima"
                        helper="Hari uang diterima"
                        error={errors.paid_on}
                    >
                        <DatePicker
                            id="sale-paid-on"
                            iconPosition="none"
                            value={parseIsoDate(data.paid_on)}
                            onChange={(date) =>
                                setField('paid_on', toIsoDate(date))
                            }
                            formatDate={formatMediumDate}
                            calendarProps={{
                                disabled: { after: parseIsoDate(today) },
                            }}
                        />
                    </AdminField>
                ) : null}
                <AdminField
                    id="sale-note"
                    label="Catatan / bukti transfer (opsional)"
                    helper="Tulis singkat saja"
                    error={errors.note}
                >
                    <Input
                        id="sale-note"
                        value={data.note}
                        onChange={(event) =>
                            setField('note', event.target.value)
                        }
                        aria-invalid={Boolean(errors.note)}
                    />
                </AdminField>
            </div>
        </AdminCard>
    );
}
