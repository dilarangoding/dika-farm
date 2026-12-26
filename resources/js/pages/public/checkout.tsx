import { Head, useForm } from '@inertiajs/react';
import { useState } from 'react';
import type { FormEvent, ReactNode } from 'react';
import { receivingMethods } from '@/components/public/order/order-content';
import { PickupCard } from '@/components/public/store/checkout-fulfilment';
import { PageIntro } from '@/components/public/store/page-intro';
import { StoreCard } from '@/components/public/store/store-card';
import { SummaryCard } from '@/components/public/store/summary-card';
import { Button } from '@/components/ui/button';
import { Callout } from '@/components/ui/callout';
import { FormField } from '@/components/ui/form-field';
import { RadioCard } from '@/components/ui/radio-card';
import { Textarea } from '@/components/ui/textarea';
import { storeLinks } from '@/config/store-links';
import { PublicLayout } from '@/layouts/public-layout';
import { formatRupiah } from '@/lib/currency';
import { store } from '@/routes/checkout';
import type { CartItem } from '@/types/store';

export default function Checkout({ items }: { items: CartItem[] }) {
    // One token per visit: pressing the button twice makes one order.
    const [token] = useState(() => crypto.randomUUID());
    const form = useForm({
        submission_token: token,
        receiving_method: 'pickup',
        note: '',
    });
    const subtotal = items.reduce(
        (sum, item) => sum + item.price * item.quantity,
        0,
    );
    const errors = form.errors as Record<string, string | undefined>;
    const orderError =
        errors.cart ?? errors.receiving_method ?? errors.submission_token;

    const submit = (event: FormEvent) => {
        event.preventDefault();
        form.post(store().url);
    };

    return (
        <>
            <Head title="Checkout" />
            <PageIntro
                breadcrumb={[
                    { label: 'Keranjang', href: storeLinks.cart },
                    { label: 'Checkout' },
                ]}
                title="Checkout"
            />
            <form
                onSubmit={submit}
                className="layout-container grid items-start gap-6 pt-6 pb-10 lg:grid-cols-[minmax(0,1fr)_22rem]"
            >
                <div className="flex min-w-0 flex-col gap-4">
                    <fieldset>
                        <legend className="mb-2 text-label text-content">
                            Metode penerimaan
                        </legend>
                        <div className="grid grid-cols-2 gap-3">
                            {receivingMethods.map((option) => {
                                // Delivery opens once shipping rates exist.
                                const isOff = option.value === 'delivery';

                                return (
                                    <RadioCard
                                        key={option.value}
                                        name="receiving_method"
                                        value={option.value}
                                        title={option.title}
                                        description={
                                            isOff
                                                ? 'Belum tersedia'
                                                : option.description
                                        }
                                        checked={!isOff}
                                        onChange={() => {}}
                                        disabled={isOff}
                                    />
                                );
                            })}
                        </div>
                    </fieldset>
                    <PickupCard />
                    <StoreCard>
                        <FormField
                            id="checkout-note"
                            label="Catatan (opsional)"
                            error={errors.note}
                        >
                            <Textarea
                                id="checkout-note"
                                rows={3}
                                maxLength={500}
                                placeholder="Mis. ukuran bibit yang diinginkan"
                                value={form.data.note}
                                onChange={(event) =>
                                    form.setData('note', event.target.value)
                                }
                                aria-invalid={Boolean(errors.note)}
                                aria-describedby={
                                    errors.note
                                        ? 'checkout-note-error'
                                        : undefined
                                }
                            />
                        </FormField>
                    </StoreCard>
                </div>
                <SummaryCard
                    title="Ringkasan"
                    rows={[
                        ...items.map((item) => ({
                            label: `${item.name.replace(/^Bibit /, '')} × ${item.quantity.toLocaleString('id-ID')}`,
                            value: formatRupiah(item.price * item.quantity),
                        })),
                        { label: 'Ongkos kirim', value: formatRupiah(0) },
                    ]}
                    total={subtotal}
                >
                    {orderError ? (
                        <Callout tone="warning" showIcon role="alert">
                            {orderError}
                        </Callout>
                    ) : null}
                    <Button type="submit" disabled={form.processing}>
                        {form.processing
                            ? 'Membuat pesanan...'
                            : 'Buat pesanan & bayar'}
                    </Button>
                    <p className="text-center text-caption text-content-muted">
                        Bayar lewat virtual account atau QRIS, maksimal 24 jam.
                    </p>
                </SummaryCard>
            </form>
        </>
    );
}

Checkout.layout = (page: ReactNode) => (
    <PublicLayout showFloatingWhatsApp={false}>{page}</PublicLayout>
);
