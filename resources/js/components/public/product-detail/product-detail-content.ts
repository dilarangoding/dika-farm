import type { ProductDetailData } from '@/types/domain';

/** Static page copy and specification rows of the public product detail. */
export const fulfilmentNotes = [
    {
        icon: 'pickup',
        text: 'Ambil di kebun Cilongok (janjian dulu via WhatsApp)',
    },
    {
        icon: 'delivery',
        text: 'Kirim se-Pulau Jawa, ongkir disepakati via WhatsApp',
    },
] as const;

/** Specification rows of the public detail page: only rows with a value (null values are omitted). */
export function specificationRows(
    product: ProductDetailData,
): { label: string; value: string }[] {
    const rows: { label: string; value: string | null }[] = [
        { label: 'Nama latin', value: product.latinName },
        { label: 'Umur bibit', value: product.ageText },
        { label: 'Tinggi', value: product.heightText },
        { label: 'Ukuran polybag', value: product.polybagSize },
        { label: 'Karakteristik', value: product.traits },
        { label: 'Manfaat', value: product.benefit },
    ];

    return rows.flatMap((row) =>
        row.value ? [{ label: row.label, value: row.value }] : [],
    );
}
