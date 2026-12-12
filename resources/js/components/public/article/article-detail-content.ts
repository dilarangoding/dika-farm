import type { SampleArticle } from '@/components/public/sample-articles';

/**
 * TEMPORARY PRESENTATION DATA for the article detail (Phase 5I). Only
 * "Cara merawat bibit Kopi Arabika setelah dibeli" has body content, metadata
 * and a related-product block in the approved final (Baca Artikel ·
 * Desktop.png); it is a design-reference sample, NOT published or verified
 * agricultural guidance. Every other article shows an explicit "content not
 * available yet" state: no body, date, author or reading time was invented and
 * the first article's text is not reused for them. Blocks are plain typed data
 * rendered as semantic elements (no HTML strings, no Markdown).
 */
export type ArticleBlock =
    | { kind: 'lead'; text: string }
    | { kind: 'heading'; text: string }
    | { kind: 'paragraph'; text: string }
    | { kind: 'steps'; title: string; items: readonly string[] };

export type ArticleDetailContent = {
    /** e.g. "Tim DikaFarm · 5 menit baca · 2 Desember 2026"; absent when unknown. */
    meta?: string;
    blocks: readonly ArticleBlock[];
    /** Product the "Siap menanam …?" block promotes (a `sampleProducts` slug). */
    productSlug?: string;
    productHeading?: string;
    productText?: string;
};

const careGuide: ArticleDetailContent = {
    meta: 'Tim DikaFarm · 5 menit baca · 2 Desember 2026',
    blocks: [
        { kind: 'lead', text: 'Bibit yang baru tiba perlu waktu menyesuaikan diri. Ikuti langkah sederhana ini di dua minggu pertama agar bibit tetap segar sampai siap ditanam.' },
        { kind: 'heading', text: 'Letakkan di tempat teduh' },
        { kind: 'paragraph', text: 'Simpan bibit di tempat yang terkena cahaya pagi tetapi terlindung dari terik siang. Biarkan bibit beradaptasi 3–5 hari sebelum dipindah ke lahan.' },
        {
            kind: 'steps',
            title: 'Langkah perawatan harian',
            items: [
                'Siram pagi atau sore, cukup sampai media lembap.',
                'Jangan biarkan air menggenang di polybag.',
                'Buang gulma yang tumbuh di sekitar batang.',
                'Periksa daun, singkirkan yang menguning atau berhama.',
            ],
        },
        { kind: 'heading', text: 'Saat memindah ke lahan' },
        { kind: 'paragraph', text: 'Gali lubang tanam lebih besar dari polybag, sobek polybag perlahan agar akar tidak rusak, lalu padatkan tanah di sekitar batang dan siram secukupnya.' },
    ],
    productSlug: 'kopi-arabika',
    productHeading: 'Siap menanam Kopi Arabika?',
    productText: 'Bibit hasil semai sendiri, dirawat sampai siap tanam.',
};

const unavailable: ArticleDetailContent = {
    blocks: [{ kind: 'paragraph', text: 'Isi lengkap artikel ini belum tersedia.' }],
};

export function getArticleDetail(item: SampleArticle): ArticleDetailContent {
    return item.slug === 'cara-merawat-bibit-kopi-arabika' ? careGuide : unavailable;
}
