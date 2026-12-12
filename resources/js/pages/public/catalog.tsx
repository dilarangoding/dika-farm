import { Head } from '@inertiajs/react';
import { useState } from 'react';
import type { ReactNode } from 'react';
import { filterProducts } from '@/components/public/catalog/catalog-content';
import type {
    CategoryFilter,
    StatusFilter,
} from '@/components/public/catalog/catalog-content';
import { CatalogCallout } from '@/components/public/catalog/catalog-callout';
import { CatalogIntro } from '@/components/public/catalog/catalog-intro';
import { CatalogResults } from '@/components/public/catalog/catalog-results';
import { primaryWhatsAppPhone, useSite } from '@/config/public-site';
import { PublicLayout } from '@/layouts/public-layout';
import type { ProductCardData } from '@/types/domain';

/**
 * Katalog Bibit (route `catalog`, `/katalog-bibit`), desktop first, following
 * Katalog · Desktop.png. Search, category and status are local state (not in
 * the URL); the visible products are derived each render from
 * the `products` page prop.
 */
export default function Catalog({ products }: { products: ProductCardData[] }) {
    const site = useSite();
    const [query, setQuery] = useState('');
    const [category, setCategory] = useState<CategoryFilter>('Semua');
    const [status, setStatus] = useState<StatusFilter>('Semua');
    const visibleProducts = filterProducts(products, query, category, status);

    return (
        <>
            <Head title="Katalog Bibit" />
            <CatalogIntro
                query={query}
                onQueryChange={setQuery}
                category={category}
                onCategoryChange={setCategory}
            />
            <CatalogResults
                products={visibleProducts}
                status={status}
                onStatusChange={setStatus}
            />
            <CatalogCallout
                whatsAppPhone={primaryWhatsAppPhone(site)}
                whatsAppMessage={site.whatsAppMessage}
            />
        </>
    );
}

Catalog.layout = (page: ReactNode) => <PublicLayout>{page}</PublicLayout>;
