import { Head } from '@inertiajs/react';
import { useState } from 'react';
import type { ReactNode } from 'react';
import { ArticleGrid } from '@/components/public/article/article-grid';
import { filterArticles } from '@/components/public/article/article-listing-content';
import type { ArticleCategoryFilter } from '@/components/public/article/article-listing-content';
import { ArticleListingIntro } from '@/components/public/article/article-listing-intro';
import type { ArticleCardData } from '@/components/public/content-types';
import { PublicLayout } from '@/layouts/public-layout';

/**
 * Daftar Artikel (route `articles`, `/artikel`), desktop first, following
 * Daftar Artikel · Desktop.png. The published articles come from the
 * `articles` prop; search (title) and category chips are local state (not in
 * the URL) and the visible list is derived each render.
 */
export default function Articles({
    articles,
}: {
    articles: ArticleCardData[];
}) {
    const [query, setQuery] = useState('');
    const [category, setCategory] = useState<ArticleCategoryFilter>('Semua');

    return (
        <>
            <Head title="Artikel & Panduan" />
            <ArticleListingIntro
                query={query}
                onQueryChange={setQuery}
                category={category}
                onCategoryChange={setCategory}
            />
            <ArticleGrid articles={filterArticles(articles, query, category)} />
        </>
    );
}

Articles.layout = (page: ReactNode) => <PublicLayout>{page}</PublicLayout>;
