import { Head } from '@inertiajs/react';
import type { ReactNode } from 'react';
import { KontenMobileHeader } from '@/components/admin/konten-tabs';
import { AdminPageHeader } from '@/components/admin/admin-page-header';
import { CatalogList } from '@/components/admin/catalog/catalog-list';
import { LinkAction } from '@/components/public/link-action';
import { AdminLayout } from '@/layouts/admin-layout';
import { catalogEdit } from '@/routes/admin';

/**
 * Katalog bibit (route `admin.catalog`, `/admin/katalog-bibit`, local
 * development preview only), following Admin · Katalog Bibit · Daftar.png.
 * "Tambah bibit" is unavailable: the finals draw no creation form (only the
 * edit page and the delete dialog). The mobile header's "+ Tambah" is shown
 * unavailable for the same reason.
 */
export default function Catalog() {
    return (
        <>
            <Head title="Katalog bibit" />
            <KontenMobileHeader active="catalog" action={{ label: '+ Tambah' }} />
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
