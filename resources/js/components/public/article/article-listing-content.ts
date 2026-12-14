import type { ArticleCardData } from '@/components/public/content-types';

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
