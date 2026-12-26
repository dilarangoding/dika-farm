import { Head, router } from '@inertiajs/react';
import { useState } from 'react';
import type { ReactNode } from 'react';
import { LinkAction } from '@/components/public/link-action';
import { CartItemRow } from '@/components/public/store/cart-item-row';
import { PageIntro } from '@/components/public/store/page-intro';
import { StoreCard } from '@/components/public/store/store-card';
import { SummaryCard } from '@/components/public/store/summary-card';
import { useCartQuantities } from '@/components/public/store/use-cart-quantities';
import { Callout } from '@/components/ui/callout';
import { storeLinks } from '@/config/store-links';
import { PublicLayout } from '@/layouts/public-layout';
import { formatRupiah } from '@/lib/currency';
import { catalog } from '@/routes';
import { destroy } from '@/routes/cart';
import type { OrderQuantityRules } from '@/types/domain';
import type { CartItem } from '@/types/store';

export default function Cart({
    items,
    rules,
    hasProblem,
}: {
    items: CartItem[];
    rules: OrderQuantityRules;
    hasProblem: boolean;
}) {
    const { quantityOf, pending, error, change, restoreInvalid } =
        useCartQuantities(items);
    const [removing, setRemoving] = useState<string>();

    const count = items.reduce((sum, item) => sum + (quantityOf(item) || 0), 0);
    const subtotal = items.reduce(
        (sum, item) => sum + item.price * (quantityOf(item) || 0),
        0,
    );
    const units = new Set(items.map((item) => item.unit));
    const counted =
        units.size === 1
            ? ` (${count.toLocaleString('id-ID')} ${items[0].unit})`
            : '';

    const remove = (slug: string) =>
        router.delete(destroy(slug).url, {
            preserveScroll: true,
            onStart: () => setRemoving(slug),
            onFinish: () => setRemoving(undefined),
        });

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
                        {hasProblem ? (
                            <Callout tone="warning" showIcon role="alert">
                                Ada barang yang perlu diperbaiki sebelum
                                checkout.
                            </Callout>
                        ) : null}
                        {error ? (
                            <Callout tone="warning" showIcon role="alert">
                                {error}
                            </Callout>
                        ) : null}
                        <StoreCard>
                            <ul>
                                {items.map((item) => (
                                    <CartItemRow
                                        key={item.slug}
                                        item={item}
                                        quantity={quantityOf(item)}
                                        rules={rules}
                                        removing={removing === item.slug}
                                        onQuantityChange={(quantity) =>
                                            change(item.slug, quantity)
                                        }
                                        onQuantityBlur={() =>
                                            restoreInvalid(item.slug)
                                        }
                                        onRemove={() => remove(item.slug)}
                                    />
                                ))}
                            </ul>
                        </StoreCard>
                    </div>
                    <SummaryCard
                        title="Ringkasan"
                        rows={[
                            {
                                label: `Subtotal${counted}`,
                                value: formatRupiah(subtotal),
                            },
                            {
                                label: 'Ongkir',
                                value: 'Dihitung saat checkout',
                            },
                        ]}
                    >
                        <LinkAction
                            href={
                                hasProblem || pending
                                    ? undefined
                                    : storeLinks.checkout
                            }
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

Cart.layout = (page: ReactNode) => (
    <PublicLayout showFloatingWhatsApp={false}>{page}</PublicLayout>
);
