import type { ArticleCardData } from '@/components/public/content-types';

/**
 * Article listing controls (Daftar Artikel · Desktop.png): "Semua" plus the
 * fixed article categories of the backend (`ArticleCategory`). Filtering is
 * client-side: title contains the query (case-insensitive) and exact category match.
 */
export const articleCategoryFilters = [
    'Semua',
    'Panduan tanam',
    'Perawatan',
    'Info kebun',
] as const;
export type ArticleCategoryFilter = (typeof articleCategoryFilters)[number];

export function filterArticles(
    articles: readonly ArticleCardData[],
    query: string,
    category: ArticleCategoryFilter,
): ArticleCardData[] {
    const needle = query.trim().toLowerCase();

    return articles.filter(
        (item) =>
            item.title.toLowerCase().includes(needle) &&
            (category === 'Semua' || item.category === category),
    );
}
