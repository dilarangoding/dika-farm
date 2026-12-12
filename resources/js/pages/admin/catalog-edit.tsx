import { Head, Link } from '@inertiajs/react';
import type { ReactNode } from 'react';
import { AdminMobileTaskHeader } from '@/components/admin/admin-mobile-header';
import { AdminPageHeader } from '@/components/admin/admin-page-header';
import { catalogMeta } from '@/components/admin/catalog/catalog-content';
import { ProductForm } from '@/components/admin/catalog/product-form';
import { formatIsoLongDate } from '@/components/admin/sample-transactions';
import { findSampleProduct } from '@/components/public/sample-products';
import { Button } from '@/components/ui/button';
import { buttonClassName } from '@/components/ui/button-styles';
import { AdminLayout } from '@/layouts/admin-layout';
import { catalog } from '@/routes/admin';

/**
 * Ubah bibit (route `admin.catalogEdit`, `/admin/katalog-bibit/{slug}/ubah`,
 * local development preview only), following Admin · Katalog Bibit · Ubah
 * Bibit.png. The slug is validated server-side (provisional). The Katalog bibit
 * sidebar item stays active through the path prefix. "Simpan perubahan" is
 * disabled: nothing is saved. Below `lg` it is the mobile task screen (Admin
 * Mobile · Ubah Bibit.png): back header with "Hapus", no bottom navigation, a
 * sticky Batal / Simpan bar.
 */
export default function CatalogEdit({ slug }: { slug: string }) {
    const product = findSampleProduct(slug);

    if (!product) {
        return null;
    }

    const name = product.name.replace(/^Bibit /, '');

    return (
        <>
            <Head title={`Ubah bibit: ${name}`} />
            <AdminPageHeader
                eyebrow={
                    <nav aria-label="Breadcrumb">
                        Konten website /{' '}
                        <Link href={catalog().url} className="rounded-thumb focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest">Katalog bibit</Link>
                    </nav>
                }
                title={`Ubah bibit: ${name}`}
                description={`Terakhir diperbarui ${formatIsoLongDate(catalogMeta[slug].updated)} oleh Wisnu.`}
                actions={
                    <>
                        <Link href={catalog().url} className={buttonClassName('outline')}>Batal</Link>
                        <Button disabled className="disabled:opacity-80">Simpan perubahan</Button>
                    </>
                }
            />
            <ProductForm
                product={product}
                cancelHref={catalog().url}
                mobileHeader={(requestDelete) => (
                    <AdminMobileTaskHeader title={`Ubah bibit: ${name}`} backHref={catalog().url} backLabel="Kembali ke Katalog bibit" action={{ label: 'Hapus', tone: 'danger', onClick: requestDelete }} />
                )}
            />
        </>
    );
}

CatalogEdit.layout = (page: ReactNode) => <AdminLayout mobileNavigation={false}>{page}</AdminLayout>;
