import type { ProductDetailData } from '@/types/domain';

export function fulfilmentNotes(shipsFromCheckout: boolean) {
    return [
        {
            icon: 'pickup',
            text: 'Ambil di kebun Cilongok (janjian dulu via WhatsApp)',
        },
        {
            icon: 'delivery',
            text: shipsFromCheckout
                ? 'Kirim se-Pulau Jawa, ongkir dihitung saat checkout'
                : 'Kirim se-Pulau Jawa lewat pesanan WhatsApp, ongkir disepakati di sana',
        },
    ] as const;
}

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
