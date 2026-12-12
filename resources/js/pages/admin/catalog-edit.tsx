import { Head, Link } from '@inertiajs/react';
import type { ReactNode } from 'react';
import { index } from '@/actions/App/Http/Controllers/Admin/CatalogController';
import { AdminMobileTaskHeader } from '@/components/admin/admin-mobile-header';
import { AdminPageHeader } from '@/components/admin/admin-page-header';
import {
    ProductForm,
    useProductForm,
} from '@/components/admin/catalog/product-form';
import { Button } from '@/components/ui/button';
import { buttonClassName } from '@/components/ui/button-styles';
import { AdminLayout } from '@/layouts/admin-layout';
import type {
    AdminProduct,
    ArticleOption,
    AvailabilityOption,
} from '@/types/domain';

/**
 * Ubah bibit (route `admin.catalogEdit`) and Tambah bibit (route
 * `admin.catalog.create`, `product` is `null`), following Admin · Katalog
 * Bibit · Ubah Bibit.png; the create page reuses the same form. The Katalog
 * bibit sidebar item stays active through the path prefix. Below `lg` it is
 * the mobile task screen (Admin Mobile · Ubah Bibit.png): back header with
 * "Hapus" (edit only), no bottom navigation, a sticky Batal / Simpan bar.
 */
export default function CatalogEdit({
    product,
    articles,
    categories,
    availabilities,
}: {
    product: AdminProduct | null;
    articles: ArticleOption[];
    categories: string[];
    availabilities: AvailabilityOption[];
}) {
    const form = useProductForm(product, categories);
    const listUrl = index().url;
    const title = product ? `Ubah bibit: ${product.name}` : 'Tambah bibit';

    return (
        <>
            <Head title={title} />
            <AdminPageHeader
                eyebrow={
                    <nav aria-label="Breadcrumb">
                        Konten website /{' '}
                        <Link
                            href={listUrl}
                            className="rounded-thumb focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
                        >
                            Katalog bibit
                        </Link>
                    </nav>
                }
                title={title}
                description="Yang diubah di sini langsung tampil di halaman Katalog website."
                actions={
                    <>
                        <Link
                            href={listUrl}
                            className={buttonClassName('outline')}
                        >
                            Batal
                        </Link>
                        <Button
                            type="submit"
                            form="product-form"
                            disabled={form.processing}
                        >
                            {product ? 'Simpan perubahan' : 'Simpan bibit'}
                        </Button>
                    </>
                }
            />
            <ProductForm
                form={form}
                product={product}
                categories={categories}
                availabilities={availabilities}
                articles={articles}
                cancelHref={listUrl}
                mobileHeader={(requestDelete) => (
                    <AdminMobileTaskHeader
                        title={title}
                        backHref={listUrl}
                        backLabel="Kembali ke Katalog bibit"
                        action={
                            product
                                ? {
                                      label: 'Hapus',
                                      tone: 'danger',
                                      onClick: requestDelete,
                                  }
                                : undefined
                        }
                    />
                )}
            />
        </>
    );
}

CatalogEdit.layout = (page: ReactNode) => (
    <AdminLayout mobileNavigation={false}>{page}</AdminLayout>
);
