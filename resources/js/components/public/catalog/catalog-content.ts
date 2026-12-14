import { availabilityLabels } from '@/components/public/product-presentation';
import type { ProductCardData } from '@/types/domain';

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
