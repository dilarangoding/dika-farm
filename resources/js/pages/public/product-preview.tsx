import { Head } from '@inertiajs/react';
import type { ReactNode } from 'react';
import { ProductSummary } from '@/components/public/product-detail/product-summary';
import { primaryWhatsAppPhone, useSite } from '@/config/public-site';
import { PublicLayout } from '@/layouts/public-layout';
import { sampleProduct } from '@/mocks/store';
import { useSampleState } from '@/mocks/use-sample-state';
import type { ProductDetailData } from '@/types/domain';

const states: Record<
    string,
    { stock: number; availability: ProductDetailData['availability'] }
> = {
    stok: { stock: 240, availability: 'tersedia' },
    'stok-sedikit': { stock: 8, availability: 'terbatas' },
    habis: { stock: 0, availability: 'habis' },
};

/** Local-only preview of the stock states of Detail Produk. */
export default function ProductPreview() {
    const site = useSite();
    const state = states[useSampleState() ?? 'stok'] ?? states.stok;

    return (
        <>
            <Head title="Contoh detail produk" />
            <ProductSummary
                product={{
                    ...sampleProduct,
                    availability: state.availability,
                }}
                stock={state.stock}
                whatsAppPhone={primaryWhatsAppPhone(site)}
            />
        </>
    );
}

ProductPreview.layout = (page: ReactNode) => (
    <PublicLayout showFloatingWhatsApp={false}>{page}</PublicLayout>
);
