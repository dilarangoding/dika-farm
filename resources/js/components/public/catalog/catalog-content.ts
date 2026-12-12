import { availabilityLabels } from '@/components/public/product-presentation';
import type { ProductCardData } from '@/types/domain';

/**
 * Catalog control options (Katalog · Desktop.png). Category chips are the ones
 * drawn in the final; "Semua" shows everything. The status options are the four
 * documented availability labels plus "Semua": the final shows only the closed
 * "Status: Semua" control, so the option list is a provisional frontend
 * decision, not a confirmed requirement.
 */
export const categoryFilters = [
    'Semua',
    'Perkebunan',
    'Buah',
    'Kayu',
    'Lainnya',
] as const;
export type CategoryFilter = (typeof categoryFilters)[number];

export const statusFilterOptions = [
    { value: 'Semua', label: 'Semua' },
    { value: 'Tersedia', label: 'Tersedia' },
    { value: 'Terbatas', label: 'Terbatas' },
    { value: 'Masa Semai', label: 'Masa Semai' },
    { value: 'Habis', label: 'Habis' },
] as const;
export type StatusFilter = (typeof statusFilterOptions)[number]['value'];

/** Provisional rules: name contains the query (case-insensitive), exact category, exact availability. */
export function filterProducts(
    products: readonly ProductCardData[],
    query: string,
    category: CategoryFilter,
    status: StatusFilter,
): ProductCardData[] {
    const needle = query.trim().toLowerCase();

    return products.filter(
        (product) =>
            product.name.toLowerCase().includes(needle) &&
            (category === 'Semua' || product.category === category) &&
            (status === 'Semua' ||
                availabilityLabels[product.availability] === status),
    );
}
