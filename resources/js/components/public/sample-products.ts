import type { ProductCardProps } from '@/components/public/product-card';
import heroPhoto from '../../../images/hero.jpg';

/** The one photograph supplied so far (resources/images/hero.jpg, 735 × 490). Used for the hero, product and article image slots until real photos exist. */
export const samplePhoto = heroPhoto;

/**
 * TEMPORARY PRESENTATION DATA shared by the Homepage and the Katalog Bibit
 * page (Phase 5B/5C). Copied from the sample content of the approved desktop
 * finals (Beranda, Katalog); names, categories, prices and availability are
 * design-reference samples, NOT confirmed business data. Replace with Inertia
 * page props when the backend phase supplies products. No other fields
 * (stock, description, slug) are defined because the designs do not show them.
 */
export type SampleProduct = Pick<
    ProductCardProps,
    'category' | 'name' | 'price' | 'availability'
>;

export const sampleProducts: readonly SampleProduct[] = [
    { category: 'Perkebunan', name: 'Bibit Kopi Arabika', price: 'Rp5.000 / polybag', availability: 'Tersedia' },
    { category: 'Perkebunan', name: 'Bibit Aren', price: 'Rp8.000 / polybag', availability: 'Tersedia' },
    { category: 'Kayu', name: 'Bibit Mahoni', price: 'Rp3.000 / polybag', availability: 'Tersedia' },
    { category: 'Buah', name: 'Bibit Dukuh', price: 'Rp15.000 / polybag', availability: 'Tersedia' },
    { category: 'Kayu', name: 'Bibit Mangklid', price: 'Rp3.500 / polybag', availability: 'Tersedia' },
    { category: 'Kayu', name: 'Bibit Sengon', price: 'Rp2.500 / polybag', availability: 'Tersedia' },
];
