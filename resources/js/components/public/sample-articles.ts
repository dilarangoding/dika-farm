import type { ArticleCardProps } from '@/components/public/article-card';
import { article as articleRoute } from '@/routes';

/**
 * TEMPORARY PRESENTATION DATA shared by the Homepage and the article pages
 * (Phase 5H/5I): the four article teasers of the Beranda and Daftar Artikel
 * finals. Titles, categories and excerpts are design-reference samples, NOT
 * published content. `slug` is a provisional identifier (mirrored in
 * ArticleDetailController). Replace with Inertia page props in the backend
 * phase. No date or author is defined here because the cards show none.
 */
export type SampleArticle = Pick<ArticleCardProps, 'category' | 'title' | 'excerpt'> & {
    slug: string;
};

export const sampleArticles: readonly SampleArticle[] = [
    { slug: 'cara-merawat-bibit-kopi-arabika', category: 'Panduan perawatan', title: 'Cara merawat bibit Kopi Arabika setelah dibeli', excerpt: 'Langkah penyiraman, naungan, dan pemupukan di minggu-minggu pertama.' },
    { slug: 'menanam-aren-jarak-tanam-dan-pemupukan-awal', category: 'Info aren', title: 'Menanam aren: jarak tanam dan pemupukan awal', excerpt: 'Panduan singkat menyiapkan lahan dan lubang tanam untuk bibit aren.' },
    { slug: 'jadwal-penyiraman-bibit-di-musim-kemarau', category: 'Panduan perawatan', title: 'Jadwal penyiraman bibit di musim kemarau', excerpt: 'Berapa kali menyiram dan tanda bibit kekurangan air.' },
    { slug: 'mengenal-kopi-arabika-untuk-kebun-dataran-tinggi', category: 'Info kopi', title: 'Mengenal Kopi Arabika untuk kebun dataran tinggi', excerpt: 'Ketinggian lahan, naungan, dan perkiraan masa panen pertama.' },
];

export function findSampleArticle(slug: string | undefined): SampleArticle | undefined {
    return sampleArticles.find((item) => item.slug === slug);
}

/** Label of the teaser action in the finals. */
export const articleActionLabel = 'Baca panduan';

/** Detail page URL of an article (Wayfinder). */
export function articleHref(item: SampleArticle): string {
    return articleRoute.url({ slug: item.slug });
}
