import { sampleProducts } from '@/components/public/sample-products';
import type { SampleProduct } from '@/components/public/sample-products';

/**
 * TEMPORARY PRESENTATION DATA for the administrative catalog (Admin · Katalog
 * Bibit · Daftar / Ubah Bibit / Konfirmasi Hapus). Products are the shared
 * public sample products (name, category, price, availability); only fields
 * the admin finals add live here: visibility on the website and the "updated"
 * date. Latin name and polybag size exist in the finals for Aren only. The
 * finals call the same switch "Tampil di beranda" (list column) and "Tampil di
 * katalog" (edit page and delete dialog): unresolved naming/semantics.
 * Nothing is persisted; changes live in local state.
 */
export const catalogMeta: Record<string, { visible: boolean; updated: string }> = {
    'kopi-arabika': { visible: true, updated: '2026-12-02' },
    aren: { visible: true, updated: '2026-12-01' },
    mahoni: { visible: true, updated: '2026-11-28' },
    dukuh: { visible: false, updated: '2026-11-25' },
    sengon: { visible: false, updated: '2026-11-20' },
    mangklid: { visible: false, updated: '2026-11-18' },
};

/** Row order of the final. */
export const catalogOrder = ['kopi-arabika', 'aren', 'mahoni', 'dukuh', 'sengon', 'mangklid'] as const;

export const catalogProducts: readonly SampleProduct[] = catalogOrder
    .map((slug) => sampleProducts.find((item) => item.slug === slug))
    .filter((item): item is SampleProduct => item !== undefined);

/** Admin-only fields shown for Aren in the final; blank for the other products (no data exists). */
export const catalogExtraFields: Record<string, { latinName: string; polybagSize: string }> = {
    aren: { latinName: 'Arenga pinnata', polybagSize: '20 x 25 cm' },
};

export const catalogCategories = ['Perkebunan', 'Kayu', 'Buah'] as const;
export const availabilityOptions = ['Tersedia', 'Terbatas', 'Masa Semai', 'Habis'] as const;
export type AvailabilityLabel = (typeof availabilityOptions)[number];

export const availabilityHelp: Partial<Record<AvailabilityLabel, string>> = {
    Terbatas: 'Terbatas: pengunjung diminta konfirmasi jumlah lewat WhatsApp sebelum memesan.',
};

export const catalogNote = 'Status ketersediaan cukup dipilih: Tersedia, Terbatas, Masa Semai, atau Habis. Jumlah stok pasti tidak ditampilkan di website.';

/** Wording of the mobile final. */
export const catalogNoteMobile = 'Jumlah stok pasti tidak ditampilkan di website, cukup status ketersediaannya.';

export function filterCatalog(
    products: readonly SampleProduct[],
    query: string,
    category: string,
    status: string,
): SampleProduct[] {
    const needle = query.trim().toLowerCase();

    return products.filter(
        (item) =>
            item.name.toLowerCase().includes(needle) &&
            (category === 'Semua' || item.category === category) &&
            (status === 'Semua' || item.availability === status),
    );
}
