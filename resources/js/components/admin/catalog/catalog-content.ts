import type { Availability, CatalogListItem } from '@/types/domain';

export const availabilityLabels = {
    tersedia: 'Tersedia',
    terbatas: 'Terbatas',
    masa_semai: 'Masa Semai',
    habis: 'Habis',
} as const satisfies Record<Availability, string>;

export const availabilityFilterOptions = [
    { value: 'Semua', label: 'Semua status' },
    ...(Object.keys(availabilityLabels) as Availability[]).map((value) => ({
        value,
        label: availabilityLabels[value],
    })),
];

export const availabilityHelp: Partial<Record<Availability, string>> = {
    terbatas:
        'Terbatas: pengunjung diberi tahu ketersediaan dikonfirmasi sebelum pesanan diproses.',
};

export const catalogNote =
    'Status ketersediaan dipilih di sini, jumlah stok diatur di Toko > Stok. Jumlah stok tampil di Detail Produk, dan stok 0 tampil sebagai Habis.';

export const catalogNoteMobile =
    'Jumlah stok diatur di Toko > Stok; stok 0 tampil sebagai Habis.';

export function filterCatalog(
    products: readonly CatalogListItem[],
    query: string,
    category: string,
    status: string,
): CatalogListItem[] {
    const needle = query.trim().toLowerCase();

    return products.filter(
        (item) =>
            item.name.toLowerCase().includes(needle) &&
            (category === 'Semua' || item.category === category) &&
            (status === 'Semua' || item.availability === status),
    );
}
