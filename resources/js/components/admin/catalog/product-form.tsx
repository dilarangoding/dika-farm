import { Link } from '@inertiajs/react';
import { Plus, Trash2 } from 'lucide-react';
import type { ReactNode } from 'react';
import { useEffect, useRef, useState } from 'react';
import { AdminCard } from '@/components/admin/admin-card';
import { AdminMobileActionBar } from '@/components/admin/admin-mobile-header';
import { ResponsiveText } from '@/components/admin/responsive-text';
import { AdminField, AdminToggleRow } from '@/components/admin/admin-field';
import { availabilityHelp, availabilityOptions, catalogCategories, catalogExtraFields, catalogMeta } from '@/components/admin/catalog/catalog-content';
import type { AvailabilityLabel } from '@/components/admin/catalog/catalog-content';
import { DeleteProductModal } from '@/components/admin/catalog/delete-product-modal';
import { MoneyInput } from '@/components/admin/sales/money-input';
import { awaitingPartnerDataText, getProductDetail } from '@/components/public/product-detail/product-detail-content';
import { sampleArticles } from '@/components/public/sample-articles';
import { samplePhoto, sampleProductUnit } from '@/components/public/sample-products';
import type { SampleProduct } from '@/components/public/sample-products';
import { Button } from '@/components/ui/button';
import { buttonClassName } from '@/components/ui/button-styles';
import { Chip } from '@/components/ui/chip';
import { Input } from '@/components/ui/input';
import { SegmentedControl } from '@/components/ui/segmented-control';
import { Select } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';

const maxPhotos = 5;
const maxDescription = 300;

function specValue(product: SampleProduct, label: string): string {
    const value = getProductDetail(product).specifications.find((row) => row.label === label)?.value ?? '';

    return value === awaitingPartnerDataText ? '' : value;
}

/**
 * Left column (Info dasar, Harga dan ketersediaan), right column (Foto bibit,
 * Tampilan di website, delete link) of "Ubah bibit". Every field is local state
 * initialised from the shared sample data (blank where the finals give no
 * value); nothing is saved. Photos: "Tambah" selects an image file and shows a
 * local preview only (no upload; the "JPG/PNG, max 2 MB" caption is displayed,
 * not enforced). Business rules for pricing, availability and publication are
 * not defined here. Below `lg` (Admin Mobile · Ubah Bibit.png) the two columns
 * dissolve (`max-lg:contents`) and the cards are ordered Foto, Info dasar,
 * Harga dan ketersediaan, Tampilan di website; the header's "Hapus" replaces
 * the bottom link, and a sticky Batal / Simpan bar replaces the page header
 * actions. The mobile final omits the "Satuan" field; it is kept in state and
 * shown from `md`.
 */
export function ProductForm({
    product,
    cancelHref,
    mobileHeader,
}: {
    product: SampleProduct;
    /** Destination of the mobile "Batal" button. */
    cancelHref: string;
    /** Mobile task header; receives the action that opens the delete confirmation (the header's "Hapus"). */
    mobileHeader: (requestDelete: () => void) => ReactNode;
}) {
    const detail = getProductDetail(product);
    const extra = catalogExtraFields[product.slug] ?? { latinName: '', polybagSize: '' };
    const [name, setName] = useState(product.name.replace(/^Bibit /, ''));
    const [latinName, setLatinName] = useState(extra.latinName);
    const [age, setAge] = useState(specValue(product, 'Umur bibit'));
    const [polybagSize, setPolybagSize] = useState(extra.polybagSize);
    const [category, setCategory] = useState<string>(product.category);
    const [description, setDescription] = useState(specValue(product, 'Umur bibit') ? detail.description[0] : '');
    const [benefit, setBenefit] = useState(specValue(product, 'Manfaat'));
    const [traits, setTraits] = useState(specValue(product, 'Karakteristik'));
    const [price, setPrice] = useState(product.unitPrice);
    const [unit, setUnit] = useState<string>(sampleProductUnit);
    const [height, setHeight] = useState(specValue(product, 'Tinggi'));
    const [availability, setAvailability] = useState<AvailabilityLabel>(product.availability);
    const [showOnHome, setShowOnHome] = useState(catalogMeta[product.slug]?.visible ?? false);
    const [showInCatalog, setShowInCatalog] = useState(catalogMeta[product.slug]?.visible ?? false);
    const [bulkButton, setBulkButton] = useState(true);
    const [article, setArticle] = useState(detail.careGuide?.articleSlug ?? '');
    const [photos, setPhotos] = useState<string[]>([samplePhoto, samplePhoto, samplePhoto]);
    const [deleting, setDeleting] = useState(false);
    const created = useRef<string[]>([]);
    const fileInput = useRef<HTMLInputElement>(null);

    useEffect(() => () => created.current.forEach((url) => URL.revokeObjectURL(url)), []);

    const addPhoto = (file: File | undefined) => {
        if (file && photos.length < maxPhotos) {
            const url = URL.createObjectURL(file);

            created.current.push(url);
            setPhotos((current) => [...current, url]);
        }
    };

    return (
        <form onSubmit={(event) => event.preventDefault()} className="flex flex-col gap-4 lg:mt-6 lg:flex-row lg:items-start">
            {mobileHeader(() => setDeleting(true))}
            <div className="flex w-full min-w-0 flex-1 flex-col gap-4 max-lg:contents">
                <AdminCard aria-labelledby="product-info-title" className="max-lg:order-2">
                    <h2 id="product-info-title" className="text-h3 text-content">Info dasar</h2>
                    <div className="mt-4 grid gap-x-4 gap-y-4 md:grid-cols-2">
                        <AdminField id="product-name" label="Nama bibit" helper="Nama yang dikenal pembeli"><Input id="product-name" value={name} onChange={(event) => setName(event.target.value)} /></AdminField>
                        <AdminField id="product-latin" label="Nama latin (opsional)" helper="Ditulis miring di halaman detail"><Input id="product-latin" value={latinName} onChange={(event) => setLatinName(event.target.value)} /></AdminField>
                        <AdminField id="product-age" label="Umur bibit" helper="Umur saat siap tanam"><Input id="product-age" value={age} onChange={(event) => setAge(event.target.value)} /></AdminField>
                        <AdminField id="product-polybag" label="Ukuran polybag" helper="Ukuran media tanam"><Input id="product-polybag" value={polybagSize} onChange={(event) => setPolybagSize(event.target.value)} /></AdminField>
                    </div>
                    <fieldset className="mt-4">
                        <legend className="text-label text-content">Kategori</legend>
                        <div className="mt-1 flex flex-wrap gap-x-2">
                            {catalogCategories.map((item) => <Chip key={item} selected={item === category} onClick={() => setCategory(item)}>{item}</Chip>)}
                        </div>
                    </fieldset>
                    <AdminField className="mt-3" id="product-description" label="Deskripsi singkat" helper={`Tampil di halaman Detail Produk. ${description.length} dari ${maxDescription} karakter.`}>
                        <Textarea id="product-description" rows={4} maxLength={maxDescription} className="h-30" value={description} onChange={(event) => setDescription(event.target.value)} />
                    </AdminField>
                    <AdminField className="mt-4" id="product-benefit" label="Manfaat" helper="Tampil di tabel spesifikasi halaman Detail Produk.">
                        <Textarea id="product-benefit" rows={4} className="h-30" value={benefit} onChange={(event) => setBenefit(event.target.value)} />
                    </AdminField>
                    <AdminField className="mt-4" id="product-traits" label="Karakteristik" helper="Tampil di tabel spesifikasi halaman Detail Produk.">
                        <Textarea id="product-traits" rows={4} className="h-30" value={traits} onChange={(event) => setTraits(event.target.value)} />
                    </AdminField>
                </AdminCard>
                <AdminCard aria-labelledby="product-price-title" className="max-lg:order-3">
                    <h2 id="product-price-title" className="text-h3 text-content">Harga dan ketersediaan</h2>
                    <p className="mt-1 text-caption text-content-muted">Harga dasar dipakai otomatis saat mencatat penjualan. Harga akhir tetap bisa disepakati lewat WhatsApp.</p>
                    <div className="mt-4 grid grid-cols-2 gap-4 md:grid-cols-3">
                        <AdminField id="product-price" label="Harga dasar" helper={<ResponsiveText mobile="Per polybag" desktop="Per satuan di sebelahnya" />}><MoneyInput id="product-price" value={price} onValueChange={setPrice} /></AdminField>
                        <AdminField className="max-md:hidden" id="product-unit" label="Satuan" helper="Contoh: polybag, batang"><Input id="product-unit" value={unit} onChange={(event) => setUnit(event.target.value)} /></AdminField>
                        <AdminField id="product-height" label="Tinggi bibit" helper={<ResponsiveText mobile="Saat siap kirim" desktop="Kisaran saat siap kirim" />}><Input id="product-height" value={height} onChange={(event) => setHeight(event.target.value)} /></AdminField>
                    </div>
                    <div className="mt-4">
                        <p id="product-availability-label" className="text-label text-content">Status ketersediaan</p>
                        <SegmentedControl
                            aria-labelledby="product-availability-label"
                            className="mt-2 grid w-full grid-cols-2 md:flex [&>label]:flex-1"
                            options={availabilityOptions.map((item) => ({ value: item, label: item }))}
                            value={availability}
                            onChange={(value) => setAvailability(value as AvailabilityLabel)}
                        />
                        {availabilityHelp[availability] ? <p className="mt-2 text-caption text-content-muted">{availabilityHelp[availability]}</p> : null}
                    </div>
                </AdminCard>
            </div>
            <div className="flex w-full shrink-0 flex-col gap-4 max-lg:contents lg:w-90">
                <AdminCard aria-labelledby="product-photos-title" className="max-lg:order-1">
                    <div className="flex items-baseline justify-between"><h2 id="product-photos-title" className="text-h3 text-content">Foto bibit</h2><span className="text-caption text-content-muted">{photos.length} dari {maxPhotos}</span></div>
                    <div className="relative mt-4">
                        <img src={photos[0]} alt="Foto sampul bibit" className="h-41 w-full rounded-card object-cover lg:h-55" />
                        <span className="absolute bottom-3 left-3 rounded-full bg-surface px-3 py-1 text-caption max-lg:hidden">Foto sampul</span>
                    </div>
                    <ul className="mt-3 grid grid-cols-3 gap-3">
                        {photos.slice(1, 3).map((url, index) => <li key={`${url}-${index}`}><img src={url} alt={`Foto ${index + 2}`} className="h-19 w-full rounded-control object-cover" /></li>)}
                        {photos.length < maxPhotos ? (
                            <li>
                                <button type="button" onClick={() => fileInput.current?.click()} className="grid h-19 w-full cursor-pointer place-items-center rounded-control border border-dashed border-line bg-surface-alt text-caption text-content-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest">
                                    <Plus aria-hidden="true" className="size-5 max-lg:hidden" /><ResponsiveText mobile="+ Foto" desktop="Tambah" />
                                </button>
                            </li>
                        ) : null}
                    </ul>
                    <input ref={fileInput} type="file" accept="image/jpeg,image/png" className="sr-only" tabIndex={-1} aria-label="Pilih foto bibit" onChange={(event) => { addPhoto(event.target.files?.[0]); event.target.value = ''; }} />
                    <p className="mt-3 text-caption text-content-muted max-lg:hidden">JPG atau PNG, maks. 2 MB. Foto pertama jadi sampul.</p>
                </AdminCard>
                <AdminCard aria-labelledby="product-display-title" className="max-lg:order-4">
                    <h2 id="product-display-title" className="text-h3 text-content">Tampilan di website</h2>
                    <div className="mt-3 divide-y divide-line">
                        <AdminToggleRow className="pb-3" id="toggle-home" title="Tampilkan di Beranda" description={'Masuk seksi "Bibit pilihan"'} checked={showOnHome} onCheckedChange={setShowOnHome} />
                        <AdminToggleRow className="py-3" id="toggle-catalog" title="Tampil di katalog" description="Matikan untuk menyembunyikan sementara" checked={showInCatalog} onCheckedChange={setShowInCatalog} />
                        <AdminToggleRow className="pt-3" id="toggle-bulk" title="Tombol WhatsApp harga partai besar" description="Tampil di halaman detail untuk pembeli grosir" checked={bulkButton} onCheckedChange={setBulkButton} />
                    </div>
                    <AdminField className="mt-3" label="Artikel perawatan terkait" helper={'Dipakai tombol "Lihat Cara Perawatan Bibit"'}>
                        <Select aria-label="Artikel perawatan terkait" options={sampleArticles.map((item) => ({ value: item.slug, label: item.title }))} value={article || undefined} onValueChange={setArticle} placeholder="Pilih artikel" />
                    </AdminField>
                </AdminCard>
                <button type="button" onClick={() => setDeleting(true)} className="flex w-fit cursor-pointer items-center gap-2 px-1 text-label text-error max-lg:hidden focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-error">
                    <Trash2 aria-hidden="true" className="size-5" />Hapus bibit ini dari katalog
                </button>
            </div>
            <AdminMobileActionBar className="max-lg:order-5">
                <div className="grid grid-cols-2 gap-3">
                    <Link href={cancelHref} className={buttonClassName('outline')}>Batal</Link>
                    <Button disabled className="disabled:opacity-80">Simpan</Button>
                </div>
            </AdminMobileActionBar>
            <DeleteProductModal name={name} open={deleting} onOpenChange={setDeleting} />
        </form>
    );
}
