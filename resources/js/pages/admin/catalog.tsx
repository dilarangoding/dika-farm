import { Head } from '@inertiajs/react';
import type { ReactNode } from 'react';
import { create } from '@/actions/App/Http/Controllers/Admin/CatalogController';
import { KontenMobileHeader } from '@/components/admin/konten-tabs';
import { AdminPageHeader } from '@/components/admin/admin-page-header';
import { CatalogList } from '@/components/admin/catalog/catalog-list';
import { LinkAction } from '@/components/public/link-action';
import { AdminLayout } from '@/layouts/admin-layout';
import type { CatalogListItem } from '@/types/domain';

/**
 * Katalog bibit (route `admin.catalog`, `/admin/katalog-bibit`), following
 * Admin · Katalog Bibit · Daftar.png. Products and per-category counts come
 * from the server; search and category chips filter client-side.
 */
export default function Catalog({
    products,
    counts,
}: {
    products: CatalogListItem[];
    counts: Record<string, number>;
}) {
    return (
        <>
            <Head title="Katalog bibit" />
            <KontenMobileHeader
                active="catalog"
                action={{ label: '+ Tambah', href: create().url }}
            />
            <AdminPageHeader
                eyebrow="Konten website"
                title="Katalog bibit"
                description="Yang diubah di sini langsung tampil di halaman Katalog website."
                actions={
                    <LinkAction variant="primary" href={create().url}>
                        Tambah bibit
                    </LinkAction>
                }
            />
            <CatalogList products={products} counts={counts} />
        </>
    );
}

Catalog.layout = (page: ReactNode) => <AdminLayout>{page}</AdminLayout>;
