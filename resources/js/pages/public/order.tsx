import { Head, usePage } from '@inertiajs/react';
import { useState } from 'react';
import type { ReactNode } from 'react';
import { OrderForm } from '@/components/public/order/order-form';
import { OrderIntro } from '@/components/public/order/order-intro';
import { findSampleProduct, sampleProducts } from '@/components/public/sample-products';
import { publicSite } from '@/config/public-site';
import { PublicLayout } from '@/layouts/public-layout';
import { catalog } from '@/routes';

/**
 * Formulir Pemesanan (route `order`, `/pemesanan`), desktop first, following
 * both "Formulir Pemesanan" finals (pickup / delivery are one page with a
 * conditional panel). Product handoff (PROVISIONAL, frontend only): the detail
 * page links to `/pemesanan?produk=<slug>`; the slug preselects the product
 * once, on first render. Without a valid `produk`, the first sample product is
 * used, as the finals show one preselected. Not stored anywhere.
 */
export default function Order() {
    const { url } = usePage();
    const slug = new URLSearchParams(url.split('?')[1] ?? '').get('produk') ?? undefined;
    const initialProduct = findSampleProduct(slug) ?? sampleProducts[0];
    const [product, setProduct] = useState(initialProduct);

    return (
        <>
            <Head title="Formulir Pemesanan" />
            <OrderIntro product={product} />
            <OrderForm initialProduct={initialProduct} contacts={publicSite.contacts} displayContacts={publicSite.displayContacts} onProductChange={setProduct} />
        </>
    );
}

/** The finals keep "Katalog Bibit" active and omit the floating button on this page. */
Order.layout = (page: ReactNode) => (
    <PublicLayout currentPath={catalog().url} showFloatingWhatsApp={false}>
        {page}
    </PublicLayout>
);
