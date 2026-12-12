import type { SampleArticle } from '@/components/public/sample-articles';

/**
 * Article listing controls (Daftar Artikel · Desktop.png): the category chips of
 * the final. Filtering rules are provisional frontend behavior: title contains
 * the query (case-insensitive) and exact category match.
 */
export const articleCategoryFilters = ['Semua', 'Panduan perawatan', 'Info kopi', 'Info aren'] as const;
export type ArticleCategoryFilter = (typeof articleCategoryFilters)[number];

export function filterArticles(
    articles: readonly SampleArticle[],
    query: string,
    category: ArticleCategoryFilter,
): SampleArticle[] {
    const needle = query.trim().toLowerCase();

    return articles.filter(
        (item) =>
            item.title.toLowerCase().includes(needle) &&
            (category === 'Semua' || item.category === category),
    );
}
