import { Head } from '@inertiajs/react';
import { useState } from 'react';
import type { ReactNode } from 'react';
import { LinkAction } from '@/components/public/link-action';
import { CartItemRow } from '@/components/public/store/cart-item-row';
import { PageIntro } from '@/components/public/store/page-intro';
import { StoreCard } from '@/components/public/store/store-card';
import { SummaryCard } from '@/components/public/store/summary-card';
import { Callout } from '@/components/ui/callout';
import { storeLinks } from '@/config/store-links';
import { PublicLayout } from '@/layouts/public-layout';
import { formatRupiah } from '@/lib/currency';
import { sampleCartItems, sampleCustomer } from '@/mocks/store';
import { useSampleState } from '@/mocks/use-sample-state';
import { catalog } from '@/routes';
import type { CartItem } from '@/types/store';

function initialItems(state: string | null): CartItem[] {
    if (state === 'kosong') {
        return [];
    }

    return state === 'stok-kurang'
        ? sampleCartItems.map((item) =>
              item.slug === 'bibit-aren' ? { ...item, stock: 12 } : item,
          )
        : sampleCartItems;
}

export default function Cart() {
    const state = useSampleState();
    const [items, setItems] = useState(() => initialItems(state));
    const count = items.reduce((sum, item) => sum + (item.quantity || 0), 0);
    const subtotal = items.reduce(
        (sum, item) => sum + item.price * (item.quantity || 0),
        0,
    );
    const hasShortage = items.some((item) => item.quantity > item.stock);
    const canCheckout =
        !hasShortage && items.every((item) => item.quantity >= 1);

    return (
        <>
            <Head title="Keranjang" />
            <PageIntro
                breadcrumb={[
                    { label: 'Katalog', href: catalog().url },
                    { label: 'Keranjang' },
                ]}
                title="Keranjang"
            />
            {items.length === 0 ? (
                <div className="layout-container pt-6 pb-10">
                    <StoreCard className="mx-auto max-w-xl items-center text-center">
                        <p className="text-h3 text-content">
                            Keranjang masih kosong
                        </p>
                        <p className="text-body text-content-muted">
                            Pilih bibit dari katalog dulu.
                        </p>
                        <LinkAction href={catalog().url} variant="primary">
                            Lihat katalog
                        </LinkAction>
                    </StoreCard>
                </div>
            ) : (
                <div className="layout-container grid items-start gap-6 pt-6 pb-10 lg:grid-cols-[minmax(0,1fr)_22rem]">
                    <div className="flex min-w-0 flex-col gap-4">
                        {hasShortage ? (
                            <Callout tone="warning" showIcon role="alert">
                                Ada barang yang perlu diperbaiki sebelum
                                checkout.
                            </Callout>
                        ) : null}
                        <StoreCard>
                            <ul>
                                {items.map((item) => (
                                    <CartItemRow
                                        key={item.slug}
                                        item={item}
                                        onQuantityChange={(quantity) =>
                                            setItems((current) =>
                                                current.map((entry) =>
                                                    entry.slug === item.slug
                                                        ? { ...entry, quantity }
                                                        : entry,
                                                ),
                                            )
                                        }
                                    />
                                ))}
                            </ul>
                        </StoreCard>
                    </div>
                    <SummaryCard
                        title="Ringkasan"
                        rows={[
                            {
                                label: `Subtotal (${count.toLocaleString('id-ID')} polybag)`,
                                value: formatRupiah(subtotal),
                            },
                            {
                                label: 'Ongkir',
                                value: 'Dihitung saat checkout',
                            },
                        ]}
                    >
                        <LinkAction
                            href={canCheckout ? storeLinks.checkout : undefined}
                            variant="primary"
                        >
                            Lanjut ke checkout
                        </LinkAction>
                    </SummaryCard>
                </div>
            )}
        </>
    );
}

function CartLayout({ children }: { children: ReactNode }) {
    const isEmpty = useSampleState() === 'kosong';

    return (
        <PublicLayout
            customer={sampleCustomer}
            cartCount={isEmpty ? 0 : sampleCartItems.length}
            showFloatingWhatsApp={false}
        >
            {children}
        </PublicLayout>
    );
}

Cart.layout = (page: ReactNode) => <CartLayout>{page}</CartLayout>;
