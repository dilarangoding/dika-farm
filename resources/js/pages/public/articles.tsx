import { Head } from '@inertiajs/react';
import { useState } from 'react';
import type { ReactNode } from 'react';
import { ArticleGrid } from '@/components/public/article/article-grid';
import { filterArticles } from '@/components/public/article/article-listing-content';
import type { ArticleCategoryFilter } from '@/components/public/article/article-listing-content';
import { ArticleListingIntro } from '@/components/public/article/article-listing-intro';
import { articleHref, sampleArticles } from '@/components/public/sample-articles';
import { PublicLayout } from '@/layouts/public-layout';

/**
 * Daftar Artikel (route `articles`, `/artikel`), desktop first, following
 * Daftar Artikel · Desktop.png. Search (title) and category chips are local
 * state (provisional, not in the URL); the visible list is derived each render
 * from the temporary `sampleArticles`.
 */
export default function Articles() {
    const [query, setQuery] = useState('');
    const [category, setCategory] = useState<ArticleCategoryFilter>('Semua');

    return (
        <>
            <Head title="Artikel & Panduan" />
            <ArticleListingIntro query={query} onQueryChange={setQuery} category={category} onCategoryChange={setCategory} />
            <ArticleGrid articles={filterArticles(sampleArticles, query, category)} articleHref={articleHref} />
        </>
    );
}

Articles.layout = (page: ReactNode) => <PublicLayout>{page}</PublicLayout>;
