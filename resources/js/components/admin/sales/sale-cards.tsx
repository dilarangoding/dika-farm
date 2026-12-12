import type { ReactNode } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { AdminCard } from '@/components/admin/admin-card';
import { ResponsiveText } from '@/components/admin/responsive-text';
import { MoneyInput } from '@/components/admin/sales/money-input';
import { mobilePaymentOptions, mobileReceivingOptions, orderOptions, paymentOptions, saleProductOptions, saleReceivingOptions, saleSubtotal } from '@/components/admin/sales/sale-content';
import type { SaleItem, SaleReceiving } from '@/components/admin/sales/sale-content';
import type { OrderStatus, PaymentStatus } from '@/components/admin/sample-transactions';
import { Button } from '@/components/ui/button';
import { DatePicker } from '@/components/ui/date-picker';
import { Input } from '@/components/ui/input';
import { RadioCard } from '@/components/ui/radio-card';
import { SegmentedControl } from '@/components/ui/segmented-control';
import { Select } from '@/components/ui/select';
import { formatRupiah } from '@/lib/currency';
import { formatMediumDate } from '@/lib/date';

const labelClass = 'text-label text-content';
const helperClass = 'mt-2 text-caption text-content-muted';
const fillSegments = 'flex w-full [&>label]:flex-1';

function Field({ id, label, helper, children }: { id: string; label: string; helper?: ReactNode; children: ReactNode }) {
    return (
        <div>
            <label htmlFor={id} className={labelClass}>{label}</label>
            <div className="mt-2">{children}</div>
            {helper ? <p className={helperClass}>{helper}</p> : null}
        </div>
    );
}

export function BuyerCard({
    date, onDateChange, buyer, onBuyerChange, whatsApp, onWhatsAppChange,
}: {
    date: Date; onDateChange: (value: Date) => void;
    buyer: string; onBuyerChange: (value: string) => void;
    whatsApp: string; onWhatsAppChange: (value: string) => void;
}) {
    return (
        <AdminCard aria-labelledby="sale-buyer-title">
            <h2 id="sale-buyer-title" className="text-h3 text-content"><span className="max-lg:hidden">1. </span>Pembeli</h2>
            <div className="mt-4 grid gap-4 md:grid-cols-3">
                <Field id="sale-date" label="Tanggal transaksi" helper="Tanggal harga disepakati">
                    <DatePicker id="sale-date" iconPosition="none" value={date} onChange={onDateChange} formatDate={formatMediumDate} />
                </Field>
                <Field id="sale-buyer" label="Nama pembeli" helper={<ResponsiveText mobile="Perorangan atau nama usaha" desktop="Nama orang atau kelompok tani" />}>
                    <Input id="sale-buyer" value={buyer} onChange={(event) => onBuyerChange(event.target.value)} />
                </Field>
                <Field id="sale-whatsapp" label="Nomor WhatsApp" helper={<ResponsiveText mobile="Untuk mengirim nota" desktop="Untuk pengingat pembayaran" />}>
                    <Input id="sale-whatsapp" inputMode="tel" placeholder="Contoh: 0812 3456 7890" value={whatsApp} onChange={(event) => onWhatsAppChange(event.target.value)} />
                </Field>
            </div>
        </AdminCard>
    );
}

export function ItemsCard({
    items, onItemChange, onAddItem, onRemoveItem, shipping, onShippingChange,
}: {
    items: readonly SaleItem[];
    onItemChange: (id: number, patch: Partial<Omit<SaleItem, 'id'>>) => void;
    onAddItem: () => void;
    onRemoveItem: (id: number) => void;
    shipping: number;
    onShippingChange: (value: number) => void;
}) {
    return (
        <AdminCard aria-labelledby="sale-items-title">
            <h2 id="sale-items-title" className="text-h3 text-content"><span className="max-lg:hidden">2. </span><ResponsiveText mobile="Bibit" desktop="Bibit yang dibeli" /></h2>
            <div className="mt-4 overflow-x-auto max-lg:hidden">
                <div className="min-w-168">
                    <div className="flex gap-3 text-label text-content" aria-hidden="true">
                        <span className="flex-1">Jenis bibit</span>
                        <span className="w-35">Jumlah (polybag)</span>
                        <span className="w-35">Harga satuan</span>
                        <span className="w-33 text-right">Subtotal</span>
                        <span className="w-6" />
                    </div>
                    <ul className="mt-2 flex flex-col gap-2">
                        {items.map((item, index) => (
                            <li key={item.id} className="flex items-center gap-3">
                                <Select
                                    aria-label={`Jenis bibit baris ${index + 1}`}
                                    className="h-11 min-w-0 flex-1"
                                    options={saleProductOptions}
                                    value={item.slug}
                                    onValueChange={(slug) => onItemChange(item.id, { slug })}
                                />
                                <Input
                                    aria-label={`Jumlah baris ${index + 1}`}
                                    inputMode="numeric"
                                    className="h-11 w-35"
                                    value={item.quantity > 0 ? String(item.quantity) : ''}
                                    placeholder="0"
                                    onChange={(event) => onItemChange(item.id, { quantity: Number(event.target.value.replace(/\D/g, '')) || 0 })}
                                />
                                <MoneyInput
                                    aria-label={`Harga satuan baris ${index + 1}`}
                                    className="h-11 w-35"
                                    value={item.unitPrice}
                                    onValueChange={(unitPrice) => onItemChange(item.id, { unitPrice })}
                                />
                                <span className="w-33 text-right text-label text-content">{formatRupiah(saleSubtotal(item))}</span>
                                <button
                                    type="button"
                                    aria-label={`Hapus baris ${index + 1}`}
                                    disabled={items.length === 1}
                                    onClick={() => onRemoveItem(item.id)}
                                    className="grid size-6 shrink-0 cursor-pointer place-items-center text-content focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                    <Trash2 aria-hidden="true" className="size-5" />
                                </button>
                            </li>
                        ))}
                    </ul>
                    <div className="mt-3 flex items-center gap-3 border-t border-line pt-3">
                        <Button variant="link" className="gap-2" onClick={onAddItem}>
                            <Plus aria-hidden="true" className="size-5" />
                            Tambah bibit lain
                        </Button>
                        <div className="mr-42 ml-auto flex items-center gap-3">
                            <label htmlFor="sale-shipping" className={labelClass}>Ongkos kirim (disepakati)</label>
                            <MoneyInput id="sale-shipping" className="h-11 w-35" value={shipping} onValueChange={onShippingChange} />
                        </div>
                    </div>
                </div>
            </div>
            <div className="mt-4 lg:hidden">
                <ul className="flex flex-col gap-3">
                    {items.map((item, index) => (
                        <li key={item.id} className="rounded-control border border-line p-3">
                            <Select
                                aria-label={`Jenis bibit baris ${index + 1}`}
                                options={saleProductOptions}
                                value={item.slug}
                                onValueChange={(slug) => onItemChange(item.id, { slug })}
                            />
                            <div className="mt-3 grid grid-cols-2 gap-3">
                                <div>
                                    <label htmlFor={`sale-quantity-m-${item.id}`} className="text-caption text-content-muted">Jumlah (polybag)</label>
                                    <Input
                                        id={`sale-quantity-m-${item.id}`}
                                        inputMode="numeric"
                                        className="mt-1"
                                        value={item.quantity > 0 ? String(item.quantity) : ''}
                                        placeholder="0"
                                        onChange={(event) => onItemChange(item.id, { quantity: Number(event.target.value.replace(/\D/g, '')) || 0 })}
                                    />
                                </div>
                                <div>
                                    <label htmlFor={`sale-price-m-${item.id}`} className="text-caption text-content-muted">Harga satuan</label>
                                    <MoneyInput id={`sale-price-m-${item.id}`} className="mt-1" value={item.unitPrice} onValueChange={(unitPrice) => onItemChange(item.id, { unitPrice })} />
                                </div>
                            </div>
                            <div className="mt-3 flex items-center justify-between gap-3">
                                <p className="text-body text-content-muted">
                                    {item.quantity.toLocaleString('id-ID')} × {formatRupiah(item.unitPrice)}
                                    <span className="mt-0.5 block text-label text-content">{formatRupiah(saleSubtotal(item))}</span>
                                </p>
                                <button
                                    type="button"
                                    aria-label={`Hapus baris ${index + 1}`}
                                    disabled={items.length === 1}
                                    onClick={() => onRemoveItem(item.id)}
                                    className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-full text-content focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                    <Trash2 aria-hidden="true" className="size-5" />
                                </button>
                            </div>
                        </li>
                    ))}
                </ul>
                <button
                    type="button"
                    onClick={onAddItem}
                    className="mt-3 flex h-12 w-full cursor-pointer items-center justify-center rounded-control border border-dashed border-line text-label text-forest focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
                >
                    + Tambah bibit
                </button>
                <div className="mt-4">
                    <label htmlFor="sale-shipping-m" className={labelClass}>Ongkos kirim (disepakati)</label>
                    <MoneyInput id="sale-shipping-m" className="mt-2" value={shipping} onValueChange={onShippingChange} />
                </div>
            </div>
        </AdminCard>
    );
}

export function ReceivingCard({
    receiving, onReceivingChange, address, onAddressChange, deliveryDate, onDeliveryDateChange,
}: {
    receiving: SaleReceiving; onReceivingChange: (value: SaleReceiving) => void;
    address: string; onAddressChange: (value: string) => void;
    deliveryDate?: Date; onDeliveryDateChange: (value: Date) => void;
}) {
    return (
        <AdminCard aria-labelledby="sale-receiving-title" className="max-lg:hidden">
            <h2 id="sale-receiving-title" className="text-h3 text-content">3. Penerimaan</h2>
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
                            checked={receiving === option.value}
                            onChange={() => onReceivingChange(option.value)}
                        />
                    ))}
                </div>
            </fieldset>
            {receiving === 'delivery' ? (
                <div className="mt-4 grid gap-4 md:grid-cols-2">
                    <Field id="sale-address" label="Alamat kirim" helper="Sesuai yang dikirim pembeli di WhatsApp">
                        <Input id="sale-address" value={address} onChange={(event) => onAddressChange(event.target.value)} />
                    </Field>
                    <Field id="sale-delivery-date" label="Estimasi jadwal kirim" helper="Bisa diubah kalau jadwal bergeser">
                        <DatePicker id="sale-delivery-date" iconPosition="none" value={deliveryDate} onChange={onDeliveryDateChange} />
                    </Field>
                </div>
            ) : null}
        </AdminCard>
    );
}

export function PaymentCard({
    payment, onPaymentChange, order, onOrderChange, deposit, onDepositChange, note, onNoteChange,
}: {
    payment: PaymentStatus; onPaymentChange: (value: PaymentStatus) => void;
    order: OrderStatus; onOrderChange: (value: OrderStatus) => void;
    deposit: number; onDepositChange: (value: number) => void;
    note: string; onNoteChange: (value: string) => void;
}) {
    return (
        <AdminCard aria-labelledby="sale-payment-title" className="max-lg:hidden">
            <h2 id="sale-payment-title" className="text-h3 text-content">4. Pembayaran &amp; status pesanan</h2>
            <div className="mt-4 grid gap-4 md:grid-cols-7">
                <div className="md:col-span-4">
                    <p id="sale-payment-label" className={labelClass}>Status pembayaran</p>
                    <SegmentedControl
                        aria-labelledby="sale-payment-label"
                        className={`mt-2 ${fillSegments}`}
                        options={paymentOptions}
                        value={payment}
                        onChange={(value) => onPaymentChange(value as PaymentStatus)}
                    />
                </div>
                <div className="md:col-span-3">
                    <p id="sale-order-label" className={labelClass}>Status pesanan</p>
                    <SegmentedControl
                        aria-labelledby="sale-order-label"
                        className={`mt-2 ${fillSegments}`}
                        options={orderOptions}
                        value={order}
                        onChange={(value) => onOrderChange(value as OrderStatus)}
                    />
                </div>
            </div>
            <div className="mt-4 grid gap-4 md:grid-cols-2">
                {payment === 'DP' ? (
                    <Field id="sale-deposit" label="Nominal DP" helper="Uang yang sudah diterima">
                        <MoneyInput id="sale-deposit" value={deposit} onValueChange={onDepositChange} />
                    </Field>
                ) : null}
                <Field id="sale-note" label="Catatan / bukti transfer (opsional)" helper="Tulis singkat saja">
                    <Input id="sale-note" value={note} onChange={(event) => onNoteChange(event.target.value)} />
                </Field>
            </div>
        </AdminCard>
    );
}

/**
 * Mobile composition of cards 3 and 4 (Admin Mobile · Catat Penjualan.png):
 * one card with Penerimaan (Ambil / Kirim), the schedule date, Pembayaran
 * (Lunas / DP / Belum), the deposit, Status pesanan and the note. It shares
 * every value with the desktop cards (the form state is the parent's), only
 * the presentation differs. Unlike the desktop, the pickup state is drawn: an
 * "Estimasi jadwal ambil" date (same state as the delivery date). The desktop
 * keeps its pickup state without extra fields, as before.
 */
export function ReceivingPaymentMobileCard({
    receiving, onReceivingChange, address, onAddressChange, deliveryDate, onDeliveryDateChange,
    payment, onPaymentChange, order, onOrderChange, deposit, onDepositChange, note, onNoteChange,
}: {
    receiving: SaleReceiving; onReceivingChange: (value: SaleReceiving) => void;
    address: string; onAddressChange: (value: string) => void;
    deliveryDate?: Date; onDeliveryDateChange: (value: Date) => void;
    payment: PaymentStatus; onPaymentChange: (value: PaymentStatus) => void;
    order: OrderStatus; onOrderChange: (value: OrderStatus) => void;
    deposit: number; onDepositChange: (value: number) => void;
    note: string; onNoteChange: (value: string) => void;
}) {
    return (
        <AdminCard aria-label="Penerimaan dan pembayaran" className="flex flex-col gap-4 lg:hidden">
            <div>
                <p id="sale-receiving-label-m" className={labelClass}>Penerimaan</p>
                <SegmentedControl
                    aria-labelledby="sale-receiving-label-m"
                    className={`mt-2 ${fillSegments}`}
                    options={mobileReceivingOptions}
                    value={receiving}
                    onChange={(value) => onReceivingChange(value as SaleReceiving)}
                />
            </div>
            {receiving === 'delivery' ? (
                <Field id="sale-address-m" label="Alamat kirim" helper="Sesuai yang dikirim pembeli di WhatsApp">
                    <Input id="sale-address-m" value={address} onChange={(event) => onAddressChange(event.target.value)} />
                </Field>
            ) : null}
            <Field id="sale-schedule-m" label={receiving === 'delivery' ? 'Estimasi jadwal kirim' : 'Estimasi jadwal ambil'} helper="Bisa diubah kalau jadwal bergeser">
                <DatePicker id="sale-schedule-m" iconPosition="none" value={deliveryDate} onChange={onDeliveryDateChange} />
            </Field>
            <div>
                <p id="sale-payment-label-m" className={labelClass}>Pembayaran</p>
                <SegmentedControl
                    aria-labelledby="sale-payment-label-m"
                    className={`mt-2 ${fillSegments}`}
                    options={mobilePaymentOptions}
                    value={payment}
                    onChange={(value) => onPaymentChange(value as PaymentStatus)}
                />
            </div>
            {payment === 'DP' ? (
                <Field id="sale-deposit-m" label="Uang muka (DP)" helper="Sisa dicatat sebagai tagihan">
                    <MoneyInput id="sale-deposit-m" value={deposit} onValueChange={onDepositChange} />
                </Field>
            ) : null}
            <div>
                <p id="sale-order-label-m" className={labelClass}>Status pesanan</p>
                <SegmentedControl
                    aria-labelledby="sale-order-label-m"
                    className={`mt-2 ${fillSegments}`}
                    options={orderOptions}
                    value={order}
                    onChange={(value) => onOrderChange(value as OrderStatus)}
                />
            </div>
            <Field id="sale-note-m" label="Catatan / bukti transfer" helper="Opsional, tulis singkat">
                <Input id="sale-note-m" value={note} onChange={(event) => onNoteChange(event.target.value)} />
            </Field>
        </AdminCard>
    );
}
