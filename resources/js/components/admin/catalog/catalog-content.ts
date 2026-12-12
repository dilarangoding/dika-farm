import type { Availability, CatalogListItem } from '@/types/domain';

/** Visible availability labels (the StatusBadge domain labels) by the backend value. */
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
        'Terbatas: pengunjung diminta konfirmasi jumlah lewat WhatsApp sebelum memesan.',
};

export const catalogNote =
    'Status ketersediaan cukup dipilih: Tersedia, Terbatas, Masa Semai, atau Habis. Jumlah stok pasti tidak ditampilkan di website.';

/** Wording of the mobile final. */
export const catalogNoteMobile =
    'Jumlah stok pasti tidak ditampilkan di website, cukup status ketersediaannya.';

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
