import { Head } from '@inertiajs/react';
import { useState } from 'react';
import type { ReactNode } from 'react';
import { filterProducts } from '@/components/public/catalog/catalog-content';
import type { CategoryFilter, StatusFilter } from '@/components/public/catalog/catalog-content';
import { CatalogCallout } from '@/components/public/catalog/catalog-callout';
import { CatalogIntro } from '@/components/public/catalog/catalog-intro';
import { CatalogResults } from '@/components/public/catalog/catalog-results';
import { sampleProducts } from '@/components/public/sample-products';
import { primaryWhatsAppPhone, publicSite } from '@/config/public-site';
import { PublicLayout } from '@/layouts/public-layout';

/**
 * Katalog Bibit (route `catalog`, `/katalog-bibit`), desktop first, following
 * Katalog · Desktop.png. Search, category and status are local state (not in
 * the URL); the visible products are derived each render from
 * `sampleProducts`, which is temporary presentation data.
 */
export default function Catalog() {
    const [query, setQuery] = useState('');
    const [category, setCategory] = useState<CategoryFilter>('Semua');
    const [status, setStatus] = useState<StatusFilter>('Semua');
    const visibleProducts = filterProducts(sampleProducts, query, category, status);

    return (
        <>
            <Head title="Katalog Bibit" />
            <CatalogIntro query={query} onQueryChange={setQuery} category={category} onCategoryChange={setCategory} />
            <CatalogResults products={visibleProducts} status={status} onStatusChange={setStatus} />
            <CatalogCallout
                whatsAppPhone={primaryWhatsAppPhone(publicSite)}
                whatsAppMessage={publicSite.whatsAppMessage}
            />
        </>
    );
}

Catalog.layout = (page: ReactNode) => <PublicLayout>{page}</PublicLayout>;
