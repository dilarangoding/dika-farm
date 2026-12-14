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

Order.layout = (page: ReactNode) => (
    <PublicLayout currentPath={catalog().url} showFloatingWhatsApp={false}>
        {page}
    </PublicLayout>
);
