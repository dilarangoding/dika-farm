import { Head } from '@inertiajs/react';
import type { ReactNode } from 'react';
import { AdminPageHeader } from '@/components/admin/admin-page-header';
import { CatalogList } from '@/components/admin/catalog/catalog-list';
import { LinkAction } from '@/components/public/link-action';
import { AdminLayout } from '@/layouts/admin-layout';
import { catalogEdit } from '@/routes/admin';

/**
 * Katalog bibit (route `admin.catalog`, `/admin/katalog-bibit`, local
 * development preview only), following Admin · Katalog Bibit · Daftar.png.
 * "Tambah bibit" is unavailable: the finals draw no creation form (only the
 * edit page and the delete dialog).
 */
export default function Catalog() {
    return (
        <>
            <Head title="Katalog bibit" />
            <AdminPageHeader
                eyebrow="Konten website"
                title="Katalog bibit"
                description="Yang diubah di sini langsung tampil di halaman Katalog website."
                actions={<LinkAction variant="primary">Tambah bibit</LinkAction>}
            />
            <CatalogList editHref={(slug) => catalogEdit({ slug }).url} />
        </>
    );
}

Catalog.layout = (page: ReactNode) => <AdminLayout>{page}</AdminLayout>;
