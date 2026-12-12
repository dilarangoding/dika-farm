import type { SampleProduct } from '@/components/public/sample-products';
import type { ProductDetailData } from '@/types/domain';

/**
 * TEMPORARY PRESENTATION DATA for the product detail (Phase 5D). Only
 * "Bibit Kopi Arabika" has detail content in the approved final
 * (Detail Produk · Desktop.png); its specification and description are copied
 * from it and are design-reference samples, NOT confirmed product facts (the
 * final itself says "menunggu data mitra"). Every other product gets the
 * same rows with the final's own placeholder wording instead of invented
 * facts. Still imported by the admin catalog form (sample data), which is
 * why it stays; the public page no longer uses it (except `fulfilmentNotes`).
 */
export type ProductDetailContent = {
    specifications: readonly { label: string; value: string }[];
    description: readonly string[];
    /** Care-guide card of the final; shown only when a guide exists. Its title/subtitle match the article of the same name, which `articleSlug` points to. */
    careGuide?: {
        title: string;
        subtitle: string;
        /** Article it leads to (a `sampleArticles` slug). */
        articleSlug: string;
    };
};

const awaitingPartnerData = 'Menunggu data mitra';
const missingDescription = 'Deskripsi lengkap menyusul dari data mitra.';

const kopiArabikaDetail: ProductDetailContent = {
    specifications: [
        { label: 'Umur bibit', value: '6–8 bulan' },
        { label: 'Tinggi', value: '30–40 cm' },
        { label: 'Karakteristik', value: 'Varietas dan ciri fisik menunggu data mitra' },
        { label: 'Manfaat', value: 'Biji kopi bernilai jual tinggi untuk kebun dataran tinggi' },
    ],
    description: [
        'Bibit Kopi Arabika hasil semai sendiri di kebun DikaFarm, Cilongok. Ditanam di polybag dengan campuran tanah dan pupuk organik, dirawat rutin hingga daun dan akarnya kuat. Cocok untuk lahan di ketinggian menengah hingga tinggi.',
        missingDescription,
    ],
    careGuide: { title: 'Lihat Cara Perawatan Bibit', subtitle: 'Panduan merawat Kopi Arabika setelah dibeli', articleSlug: 'cara-merawat-bibit-kopi-arabika' },
};

/** From the administrative catalog final (Admin · Katalog Bibit · Ubah Bibit.png, "Aren"); a design-reference sample, not verified product data. */
const arenDetail: ProductDetailContent = {
    specifications: [
        { label: 'Umur bibit', value: '6–8 bulan' },
        { label: 'Tinggi', value: '30–40 cm' },
        { label: 'Karakteristik', value: 'Batang tegak, daun menyirip panjang, akar serabut kuat. Tahan lahan lembap dan lereng.' },
        { label: 'Manfaat', value: 'Nira untuk gula aren, ijuk, dan kolang-kaling. Akar kuat menahan erosi di lahan miring.' },
    ],
    description: [
        'Bibit aren hasil semai biji pilihan dari pohon induk produktif. Cocok untuk lahan lembap dan lereng. Umur siap tanam 6–8 bulan.',
        missingDescription,
    ],
    careGuide: { title: 'Lihat Cara Perawatan Bibit', subtitle: 'Panduan menanam aren: jarak tanam dan pemupukan awal', articleSlug: 'menanam-aren-jarak-tanam-dan-pemupukan-awal' },
};

export const awaitingPartnerDataText = awaitingPartnerData;

export function getProductDetail(item: SampleProduct): ProductDetailContent {
    if (item.slug === 'kopi-arabika') {
        return kopiArabikaDetail;
    }

    if (item.slug === 'aren') {
        return arenDetail;
    }

    return {
        specifications: ['Umur bibit', 'Tinggi', 'Karakteristik', 'Manfaat'].map((label) => ({ label, value: awaitingPartnerData })),
        description: [missingDescription],
    };
}

/** Fulfilment lines under the actions (same wording in the final for the product shown). */
export const fulfilmentNotes = [
    { icon: 'pickup', text: 'Ambil di kebun Cilongok (janjian dulu via WhatsApp)' },
    { icon: 'delivery', text: 'Kirim se-Pulau Jawa, ongkir disepakati via WhatsApp' },
] as const;

/** Specification rows of the public detail page: only rows with a value (null values are omitted). */
export function specificationRows(product: ProductDetailData): { label: string; value: string }[] {
    const rows: { label: string; value: string | null }[] = [
        { label: 'Nama latin', value: product.latinName },
        { label: 'Umur bibit', value: product.ageText },
        { label: 'Tinggi', value: product.heightText },
        { label: 'Ukuran polybag', value: product.polybagSize },
        { label: 'Karakteristik', value: product.traits },
        { label: 'Manfaat', value: product.benefit },
    ];

    return rows.flatMap((row) => (row.value ? [{ label: row.label, value: row.value }] : []));
}
