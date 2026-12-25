import { Head } from '@inertiajs/react';
import { useState } from 'react';
import type { ReactNode } from 'react';
import { receivingMethods } from '@/components/public/order/order-content';
import type { ReceivingMethod } from '@/components/public/order/order-content';
import {
    CourierCard,
    DeliveryAddressCard,
    PickupCard,
} from '@/components/public/store/checkout-fulfilment';
import { PageIntro } from '@/components/public/store/page-intro';
import { StoreCard } from '@/components/public/store/store-card';
import { SummaryCard } from '@/components/public/store/summary-card';
import { Button } from '@/components/ui/button';
import { FormField } from '@/components/ui/form-field';
import { RadioCard } from '@/components/ui/radio-card';
import { Textarea } from '@/components/ui/textarea';
import { storeLinks } from '@/config/store-links';
import { PublicLayout } from '@/layouts/public-layout';
import { formatRupiah } from '@/lib/currency';
import {
    sampleAreas,
    sampleCartItems,
    sampleCourierRates,
    sampleCustomer,
} from '@/mocks/store';
import { useSampleState } from '@/mocks/use-sample-state';

export default function Checkout() {
    const state = useSampleState();
    const isDeliveryOff = state === 'tanpa-kirim';
    const hasRateFailed = state === 'ongkir-gagal';
    const [method, setMethod] = useState<ReceivingMethod>(
        state === 'kirim' || hasRateFailed ? 'delivery' : 'pickup',
    );
    const [courier, setCourier] = useState(sampleCourierRates[0].value);
    const rate = sampleCourierRates.find((entry) => entry.value === courier);
    const shipping =
        method === 'pickup'
            ? 0
            : hasRateFailed || rate === undefined
              ? null
              : rate.price;
    const subtotal = sampleCartItems.reduce(
        (sum, item) => sum + item.price * item.quantity,
        0,
    );
    const areaLabel =
        sampleAreas.find((area) => area.value === sampleCustomer.areaId)
            ?.label ?? '';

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
            <div className="layout-container grid items-start gap-6 pt-6 pb-10 lg:grid-cols-[minmax(0,1fr)_22rem]">
                <div className="flex min-w-0 flex-col gap-4">
                    <fieldset>
                        <legend className="mb-2 text-label text-content">
                            Metode penerimaan
                        </legend>
                        <div className="grid grid-cols-2 gap-3">
                            {receivingMethods.map((option) => {
                                const isOff =
                                    option.value === 'delivery' &&
                                    isDeliveryOff;

                                return (
                                    <RadioCard
                                        key={option.value}
                                        name="receiving-method"
                                        value={option.value}
                                        title={option.title}
                                        description={
                                            isOff
                                                ? 'Belum tersedia'
                                                : option.description
                                        }
                                        checked={method === option.value}
                                        onChange={() => setMethod(option.value)}
                                        disabled={isOff}
                                    />
                                );
                            })}
                        </div>
                    </fieldset>
                    {method === 'pickup' ? (
                        <PickupCard />
                    ) : (
                        <>
                            <DeliveryAddressCard
                                customer={sampleCustomer}
                                areaLabel={areaLabel}
                            />
                            <CourierCard
                                rates={sampleCourierRates}
                                value={courier}
                                onChange={setCourier}
                                hasFailed={hasRateFailed}
                            />
                        </>
                    )}
                    <StoreCard>
                        <FormField
                            id="checkout-note"
                            label="Catatan (opsional)"
                        >
                            <Textarea
                                id="checkout-note"
                                rows={3}
                                placeholder="Mis. ukuran bibit yang diinginkan"
                            />
                        </FormField>
                    </StoreCard>
                </div>
                <SummaryCard
                    title="Ringkasan"
                    rows={[
                        ...sampleCartItems.map((item) => ({
                            label: `${item.name.replace(/^Bibit /, '')} × ${item.quantity}`,
                            value: formatRupiah(item.price * item.quantity),
                        })),
                        {
                            label: 'Ongkos kirim',
                            value:
                                shipping === null
                                    ? '—'
                                    : formatRupiah(shipping),
                        },
                    ]}
                    total={shipping === null ? null : subtotal + shipping}
                >
                    <Button disabled>Buat pesanan &amp; bayar</Button>
                    <p className="text-center text-caption text-content-muted">
                        Bayar lewat virtual account atau QRIS, maksimal 24 jam.
                    </p>
                </SummaryCard>
            </div>
        </>
    );
}

Checkout.layout = (page: ReactNode) => (
    <PublicLayout
        customer={sampleCustomer}
        cartCount={sampleCartItems.length}
        showFloatingWhatsApp={false}
    >
        {page}
    </PublicLayout>
);
