import type { ProductCardProps } from '@/components/public/product-card';
import { formatRupiah } from '@/lib/currency';
import { product as productRoute } from '@/routes';
import heroPhoto from '../../../images/hero.jpg';

/** The one photograph supplied so far (resources/images/hero.jpg, 735 × 490). Used for the hero, product and article image slots until real photos exist. */
export const samplePhoto = heroPhoto;

/**
 * TEMPORARY PRESENTATION DATA shared by the Homepage, the Katalog Bibit page,
 * the product detail and the order form (Phase 5B–5E). Copied from the sample
 * content of the approved desktop finals; names, categories, prices and
 * availability are design-reference samples, NOT confirmed business data.
 * Availability follows the administrative catalog final (Admin · Katalog Bibit ·
 * Daftar.png: Aren Terbatas, Dukuh Masa Semai, Mangklid Habis), which also
 * explains the differently toned badges of the public finals; before Phase 7C all
 * six read "Tersedia".
 * Replace with Inertia page props when the backend phase supplies products.
 * `slug` is a provisional identifier (mirrored in ProductDetailController);
 * `unitPrice` is the sample price in Rupiah, `price` its display string.
 */
export type SampleProduct = Pick<
    ProductCardProps,
    'category' | 'name' | 'price' | 'availability'
> & {
    slug: string;
    unitPrice: number;
};

/** Sales unit shown after prices in the finals. */
export const sampleProductUnit = 'polybag';

const rawProducts: readonly Omit<SampleProduct, 'price'>[] = [
    { slug: 'kopi-arabika', category: 'Perkebunan', name: 'Bibit Kopi Arabika', unitPrice: 5000, availability: 'Tersedia' },
    { slug: 'aren', category: 'Perkebunan', name: 'Bibit Aren', unitPrice: 8000, availability: 'Terbatas' },
    { slug: 'mahoni', category: 'Kayu', name: 'Bibit Mahoni', unitPrice: 3000, availability: 'Tersedia' },
    { slug: 'dukuh', category: 'Buah', name: 'Bibit Dukuh', unitPrice: 15000, availability: 'Masa Semai' },
    { slug: 'mangklid', category: 'Kayu', name: 'Bibit Mangklid', unitPrice: 3500, availability: 'Habis' },
    { slug: 'sengon', category: 'Kayu', name: 'Bibit Sengon', unitPrice: 2500, availability: 'Tersedia' },
];

export const sampleProducts: readonly SampleProduct[] = rawProducts.map((item) => ({
    ...item,
    price: `${formatRupiah(item.unitPrice)} / ${sampleProductUnit}`,
}));

export function findSampleProduct(slug: string | undefined): SampleProduct | undefined {
    return sampleProducts.find((item) => item.slug === slug);
}

/** Name without the leading "Bibit ", as used in the finals' breadcrumbs ("Kopi Arabika"). */
export function shortProductName(item: SampleProduct): string {
    return item.name.replace(/^Bibit /, '');
}

/** Detail page URL of a product (Wayfinder). */
export function productHref(item: SampleProduct): string {
    return productRoute.url({ slug: item.slug });
}
