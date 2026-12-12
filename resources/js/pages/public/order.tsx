import { Head } from '@inertiajs/react';
import { useState } from 'react';
import type { ReactNode } from 'react';
import { OrderForm } from '@/components/public/order/order-form';
import { OrderIntro } from '@/components/public/order/order-intro';
import { useSharedSite } from '@/config/public-site';
import { PublicLayout } from '@/layouts/public-layout';
import { catalog } from '@/routes';
import type { OrderProductOption, OrderQuantityRules } from '@/types/domain';

type OrderProps = {
    products: OrderProductOption[];
    selectedSlug: string | null;
    rules: OrderQuantityRules;
    orderMessageTemplate: string | null;
    openingMessageTemplate: string | null;
};

/**
 * Formulir Pemesanan (route `order`, `/pemesanan`), desktop first, following
 * both "Formulir Pemesanan" finals (pickup / delivery are one page with a
 * conditional panel). The server resolves `?produk=<slug>` into `selectedSlug`,
 * which preselects the product once, on first render; without one the first
 * product is used, as the finals show one preselected. Nothing is stored or
 * submitted: the form hands off to WhatsApp.
 */
export default function Order({
    products,
    selectedSlug,
    rules,
    orderMessageTemplate,
    openingMessageTemplate,
}: OrderProps) {
    const site = useSharedSite();
    const initialProduct =
        products.find((item) => item.slug === selectedSlug) ?? products[0];
    const [product, setProduct] = useState<OrderProductOption | undefined>(
        initialProduct,
    );

    return (
        <>
            <Head title="Formulir Pemesanan" />
            <OrderIntro product={product} />
            <OrderForm
                products={products}
                initialProduct={initialProduct}
                rules={rules}
                templates={{ orderMessageTemplate, openingMessageTemplate }}
                contacts={site?.contacts ?? []}
                onProductChange={setProduct}
            />
        </>
    );
}

/** The finals keep "Katalog Bibit" active and omit the floating button on this page. */
Order.layout = (page: ReactNode) => (
    <PublicLayout currentPath={catalog().url} showFloatingWhatsApp={false}>
        {page}
    </PublicLayout>
);
