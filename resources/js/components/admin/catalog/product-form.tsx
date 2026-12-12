import { Link, router, useForm } from '@inertiajs/react';
import { Trash2 } from 'lucide-react';
import type { ReactNode } from 'react';
import { useState } from 'react';
import {
    archive,
    store,
    update,
} from '@/actions/App/Http/Controllers/Admin/CatalogController';
import { AdminCard } from '@/components/admin/admin-card';
import { AdminMobileActionBar } from '@/components/admin/admin-mobile-header';
import { ResponsiveText } from '@/components/admin/responsive-text';
import { AdminField, AdminToggleRow } from '@/components/admin/admin-field';
import { availabilityHelp } from '@/components/admin/catalog/catalog-content';
import { DeleteProductModal } from '@/components/admin/catalog/delete-product-modal';
import { ProductPhotos } from '@/components/admin/catalog/product-photos';
import { MoneyInput } from '@/components/admin/sales/money-input';
import { Button } from '@/components/ui/button';
import { buttonClassName } from '@/components/ui/button-styles';
import { Chip } from '@/components/ui/chip';
import { Input } from '@/components/ui/input';
import { SegmentedControl } from '@/components/ui/segmented-control';
import { Select } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import type {
    AdminProduct,
    ArticleOption,
    Availability,
    AvailabilityOption,
} from '@/types/domain';

const maxShortDescription = 200;
const noArticle = 'none';

/** Save payload of the product form (the field names of `SaveProductRequest`). */
export type ProductFormData = {
    name: string;
    category: string;
    latin_name: string;
    age_text: string;
    height_text: string;
    polybag_size: string;
    short_description: string;
    description: string;
    benefit: string;
    traits: string;
    unit: string;
    base_price: number;
    availability: Availability;
    is_listed: boolean;
    is_featured: boolean;
    show_bulk_whatsapp: boolean;
    /** Article id as text; empty when no care article is linked. */
    care_article_id: string;
};

/** Inertia form of the product page; lives in the page so its header can submit it. */
export function useProductForm(
    product: AdminProduct | null,
    categories: readonly string[],
) {
    return useForm<ProductFormData>({
        name: product?.name ?? '',
        category: product?.category ?? categories[0] ?? '',
        latin_name: product?.latin_name ?? '',
        age_text: product?.age_text ?? '',
        height_text: product?.height_text ?? '',
        polybag_size: product?.polybag_size ?? '',
        short_description: product?.short_description ?? '',
        description: product?.description ?? '',
        benefit: product?.benefit ?? '',
        traits: product?.traits ?? '',
        unit: product?.unit ?? 'polybag',
        base_price: product?.base_price ?? 0,
        availability: product?.availability ?? 'tersedia',
        is_listed: product?.is_listed ?? true,
        is_featured: product?.is_featured ?? false,
        show_bulk_whatsapp: product?.show_bulk_whatsapp ?? true,
        care_article_id:
            product?.care_article_id === null ||
            product?.care_article_id === undefined
                ? ''
                : String(product.care_article_id),
    });
}

export type ProductFormState = ReturnType<typeof useProductForm>;

/** Saves a new product (server redirects to its edit page) or the existing one. */
export function submitProductForm(
    form: ProductFormState,
    product: AdminProduct | null,
): void {
    if (product) {
        form.put(update.url(product.id), { preserveScroll: true });
    } else {
        form.post(store().url, { preserveScroll: true });
    }
}

/**
 * Left column (Info dasar, Harga dan ketersediaan), right column (Foto bibit,
 * Tampilan di website, delete link) of "Ubah bibit" / "Tambah bibit". Fields
 * bind to the Inertia `form` and show the server validation errors. Below `lg`
 * (Admin Mobile · Ubah Bibit.png) the two columns dissolve (`max-lg:contents`)
 * and the cards are ordered Foto, Info dasar, Harga dan ketersediaan,
 * Tampilan di website; the header's "Hapus" replaces the bottom link, and a
 * sticky Batal / Simpan bar replaces the page header actions. The mobile
 * final omits the "Satuan" field; it is kept in state and shown from `md`.
 * Photos have their own routes and need a saved product (`product` is `null`
 * on the create page, where deleting does not apply either).
 */
export function ProductForm({
    form,
    product,
    categories,
    availabilities,
    articles,
    cancelHref,
    mobileHeader,
}: {
    form: ProductFormState;
    product: AdminProduct | null;
    categories: readonly string[];
    availabilities: readonly AvailabilityOption[];
    articles: readonly ArticleOption[];
    /** Destination of the mobile "Batal" button. */
    cancelHref: string;
    /** Mobile task header; receives the action that opens the delete confirmation (the header's "Hapus"). */
    mobileHeader: (requestDelete: () => void) => ReactNode;
}) {
    const { data, setData, errors } = form;
    const [deleting, setDeleting] = useState(false);
    const [archiving, setArchiving] = useState(false);

    const archiveProduct = () => {
        if (product) {
            router.post(
                archive.url(product.id),
                {},
                {
                    onStart: () => setArchiving(true),
                    onFinish: () => setArchiving(false),
                },
            );
        }
    };

    return (
        <form
            id="product-form"
            noValidate
            onSubmit={(event) => {
                event.preventDefault();
                submitProductForm(form, product);
            }}
            className="flex flex-col gap-4 lg:mt-6 lg:flex-row lg:items-start"
        >
            {mobileHeader(() => setDeleting(true))}
            <div className="flex w-full min-w-0 flex-1 flex-col gap-4 max-lg:contents">
                <AdminCard
                    aria-labelledby="product-info-title"
                    className="max-lg:order-2"
                >
                    <h2
                        id="product-info-title"
                        className="text-h3 text-content"
                    >
                        Info dasar
                    </h2>
                    <div className="mt-4 grid gap-x-4 gap-y-4 md:grid-cols-2">
                        <AdminField
                            id="product-name"
                            label="Nama bibit"
                            helper="Nama yang dikenal pembeli"
                            error={errors.name}
                        >
                            <Input
                                id="product-name"
                                value={data.name}
                                onChange={(event) =>
                                    setData('name', event.target.value)
                                }
                                aria-invalid={Boolean(errors.name)}
                            />
                        </AdminField>
                        <AdminField
                            id="product-latin"
                            label="Nama latin (opsional)"
                            helper="Ditulis miring di halaman detail"
                            error={errors.latin_name}
                        >
                            <Input
                                id="product-latin"
                                value={data.latin_name}
                                onChange={(event) =>
                                    setData('latin_name', event.target.value)
                                }
                                aria-invalid={Boolean(errors.latin_name)}
                            />
                        </AdminField>
                        <AdminField
                            id="product-age"
                            label="Umur bibit"
                            helper="Umur saat siap tanam"
                            error={errors.age_text}
                        >
                            <Input
                                id="product-age"
                                value={data.age_text}
                                onChange={(event) =>
                                    setData('age_text', event.target.value)
                                }
                                aria-invalid={Boolean(errors.age_text)}
                            />
                        </AdminField>
                        <AdminField
                            id="product-polybag"
                            label="Ukuran polybag"
                            helper="Ukuran media tanam"
                            error={errors.polybag_size}
                        >
                            <Input
                                id="product-polybag"
                                value={data.polybag_size}
                                onChange={(event) =>
                                    setData('polybag_size', event.target.value)
                                }
                                aria-invalid={Boolean(errors.polybag_size)}
                            />
                        </AdminField>
                    </div>
                    <fieldset className="mt-4">
                        <legend className="text-label text-content">
                            Kategori
                        </legend>
                        <div className="mt-1 flex flex-wrap gap-x-2">
                            {categories.map((item) => (
                                <Chip
                                    key={item}
                                    selected={item === data.category}
                                    onClick={() => setData('category', item)}
                                >
                                    {item}
                                </Chip>
                            ))}
                        </div>
                        {errors.category ? (
                            <p
                                role="alert"
                                className="mt-2 text-caption text-error"
                            >
                                {errors.category}
                            </p>
                        ) : null}
                    </fieldset>
                    <AdminField
                        className="mt-3"
                        id="product-short-description"
                        label="Deskripsi singkat"
                        helper={`Tampil di halaman Detail Produk. ${data.short_description.length} dari ${maxShortDescription} karakter.`}
                        error={errors.short_description}
                    >
                        <Textarea
                            id="product-short-description"
                            rows={4}
                            maxLength={maxShortDescription}
                            className="h-30"
                            value={data.short_description}
                            onChange={(event) =>
                                setData('short_description', event.target.value)
                            }
                            aria-invalid={Boolean(errors.short_description)}
                        />
                    </AdminField>
                    <AdminField
                        className="mt-4"
                        id="product-description"
                        label="Deskripsi lengkap"
                        helper="Penjelasan bibit di halaman Detail Produk."
                        error={errors.description}
                    >
                        <Textarea
                            id="product-description"
                            rows={4}
                            className="h-30"
                            value={data.description}
                            onChange={(event) =>
                                setData('description', event.target.value)
                            }
                            aria-invalid={Boolean(errors.description)}
                        />
                    </AdminField>
                    <AdminField
                        className="mt-4"
                        id="product-benefit"
                        label="Manfaat"
                        helper="Tampil di tabel spesifikasi halaman Detail Produk."
                        error={errors.benefit}
                    >
                        <Textarea
                            id="product-benefit"
                            rows={4}
                            className="h-30"
                            value={data.benefit}
                            onChange={(event) =>
                                setData('benefit', event.target.value)
                            }
                            aria-invalid={Boolean(errors.benefit)}
                        />
                    </AdminField>
                    <AdminField
                        className="mt-4"
                        id="product-traits"
                        label="Karakteristik"
                        helper="Tampil di tabel spesifikasi halaman Detail Produk."
                        error={errors.traits}
                    >
                        <Textarea
                            id="product-traits"
                            rows={4}
                            className="h-30"
                            value={data.traits}
                            onChange={(event) =>
                                setData('traits', event.target.value)
                            }
                            aria-invalid={Boolean(errors.traits)}
                        />
                    </AdminField>
                </AdminCard>
                <AdminCard
                    aria-labelledby="product-price-title"
                    className="max-lg:order-3"
                >
                    <h2
                        id="product-price-title"
                        className="text-h3 text-content"
                    >
                        Harga dan ketersediaan
                    </h2>
                    <p className="mt-1 text-caption text-content-muted">
                        Harga dasar dipakai otomatis saat mencatat penjualan.
                        Harga akhir tetap bisa disepakati lewat WhatsApp.
                    </p>
                    <div className="mt-4 grid grid-cols-2 gap-4 md:grid-cols-3">
                        <AdminField
                            id="product-price"
                            label="Harga dasar"
                            helper={
                                <ResponsiveText
                                    mobile="Per polybag"
                                    desktop="Per satuan di sebelahnya"
                                />
                            }
                            error={errors.base_price}
                        >
                            <MoneyInput
                                id="product-price"
                                value={data.base_price}
                                onValueChange={(value) =>
                                    setData('base_price', value)
                                }
                                aria-invalid={Boolean(errors.base_price)}
                            />
                        </AdminField>
                        <AdminField
                            className="max-md:hidden"
                            id="product-unit"
                            label="Satuan"
                            helper="Contoh: polybag, batang"
                            error={errors.unit}
                        >
                            <Input
                                id="product-unit"
                                value={data.unit}
                                onChange={(event) =>
                                    setData('unit', event.target.value)
                                }
                                aria-invalid={Boolean(errors.unit)}
                            />
                        </AdminField>
                        <AdminField
                            id="product-height"
                            label="Tinggi bibit"
                            helper={
                                <ResponsiveText
                                    mobile="Saat siap kirim"
                                    desktop="Kisaran saat siap kirim"
                                />
                            }
                            error={errors.height_text}
                        >
                            <Input
                                id="product-height"
                                value={data.height_text}
                                onChange={(event) =>
                                    setData('height_text', event.target.value)
                                }
                                aria-invalid={Boolean(errors.height_text)}
                            />
                        </AdminField>
                    </div>
                    <div className="mt-4">
                        <p
                            id="product-availability-label"
                            className="text-label text-content"
                        >
                            Status ketersediaan
                        </p>
                        <SegmentedControl
                            aria-labelledby="product-availability-label"
                            className="mt-2 grid w-full grid-cols-2 md:flex [&>label]:flex-1"
                            options={availabilities.map((item) => ({
                                value: item.value,
                                label: item.label,
                            }))}
                            value={data.availability}
                            onChange={(value) =>
                                setData('availability', value as Availability)
                            }
                        />
                        {availabilityHelp[data.availability] ? (
                            <p className="mt-2 text-caption text-content-muted">
                                {availabilityHelp[data.availability]}
                            </p>
                        ) : null}
                        {errors.availability ? (
                            <p
                                role="alert"
                                className="mt-2 text-caption text-error"
                            >
                                {errors.availability}
                            </p>
                        ) : null}
                    </div>
                </AdminCard>
            </div>
            <div className="flex w-full shrink-0 flex-col gap-4 max-lg:contents lg:w-90">
                <ProductPhotos
                    productId={product?.id ?? null}
                    images={product?.images ?? []}
                />
                <AdminCard
                    aria-labelledby="product-display-title"
                    className="max-lg:order-4"
                >
                    <h2
                        id="product-display-title"
                        className="text-h3 text-content"
                    >
                        Tampilan di website
                    </h2>
                    <div className="mt-3 divide-y divide-line">
                        <AdminToggleRow
                            className="pb-3"
                            id="toggle-home"
                            title="Tampilkan di Beranda"
                            description={'Masuk seksi "Bibit pilihan"'}
                            checked={data.is_featured}
                            onCheckedChange={(checked) =>
                                setData('is_featured', checked)
                            }
                        />
                        <AdminToggleRow
                            className="py-3"
                            id="toggle-catalog"
                            title="Tampil di katalog"
                            description="Matikan untuk menyembunyikan sementara"
                            checked={data.is_listed}
                            onCheckedChange={(checked) =>
                                setData('is_listed', checked)
                            }
                        />
                        <AdminToggleRow
                            className="pt-3"
                            id="toggle-bulk"
                            title="Tombol WhatsApp harga partai besar"
                            description="Tampil di halaman detail untuk pembeli grosir"
                            checked={data.show_bulk_whatsapp}
                            onCheckedChange={(checked) =>
                                setData('show_bulk_whatsapp', checked)
                            }
                        />
                    </div>
                    <AdminField
                        className="mt-3"
                        label="Artikel perawatan terkait"
                        helper={'Dipakai tombol "Lihat Cara Perawatan Bibit"'}
                        error={errors.care_article_id}
                    >
                        <Select
                            aria-label="Artikel perawatan terkait"
                            options={[
                                { value: noArticle, label: 'Tanpa artikel' },
                                ...articles.map((item) => ({
                                    value: String(item.id),
                                    label: item.title,
                                })),
                            ]}
                            value={
                                data.care_article_id === ''
                                    ? noArticle
                                    : data.care_article_id
                            }
                            onValueChange={(value) =>
                                setData(
                                    'care_article_id',
                                    value === noArticle ? '' : value,
                                )
                            }
                            placeholder="Pilih artikel"
                            aria-invalid={Boolean(errors.care_article_id)}
                        />
                    </AdminField>
                </AdminCard>
                {product ? (
                    <button
                        type="button"
                        onClick={() => setDeleting(true)}
                        className="flex w-fit cursor-pointer items-center gap-2 px-1 text-label text-error focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-error max-lg:hidden"
                    >
                        <Trash2 aria-hidden="true" className="size-5" />
                        Hapus bibit ini dari katalog
                    </button>
                ) : null}
            </div>
            <AdminMobileActionBar className="max-lg:order-5">
                <div className="grid grid-cols-2 gap-3">
                    <Link
                        href={cancelHref}
                        className={buttonClassName('outline')}
                    >
                        Batal
                    </Link>
                    <Button type="submit" disabled={form.processing}>
                        Simpan
                    </Button>
                </div>
            </AdminMobileActionBar>
            {product ? (
                <DeleteProductModal
                    name={product.name}
                    open={deleting}
                    processing={archiving}
                    onOpenChange={setDeleting}
                    onConfirm={archiveProduct}
                />
            ) : null}
        </form>
    );
}
