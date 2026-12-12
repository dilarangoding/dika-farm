import { Search } from 'lucide-react';
import { Breadcrumb } from '@/components/public/breadcrumb';
import { articleCategoryFilters } from '@/components/public/article/article-listing-content';
import type { ArticleCategoryFilter } from '@/components/public/article/article-listing-content';
import { Chip } from '@/components/ui/chip';
import { Input } from '@/components/ui/input';
import { home } from '@/routes';

/** Cream band: breadcrumb, h1, line, search field and category chips (Daftar Artikel final, 81–345; same composition as the catalog intro). */
export function ArticleListingIntro({
    query,
    onQueryChange,
    category,
    onCategoryChange,
}: {
    query: string;
    onQueryChange: (value: string) => void;
    category: ArticleCategoryFilter;
    onCategoryChange: (value: ArticleCategoryFilter) => void;
}) {
    return (
        <section aria-labelledby="articles-title" className="bg-surface-alt">
            <div className="layout-container pt-6 pb-5">
                <Breadcrumb
                    items={[
                        { label: 'Beranda', href: home().url },
                        { label: 'Artikel' },
                    ]}
                />
                <h1
                    id="articles-title"
                    className="mt-4 text-title-mobile text-forest lg:text-h1"
                >
                    Artikel &amp; Panduan
                </h1>
                <p className="mt-2 text-body text-content-muted">
                    Cara menanam, menyiram, memupuk, dan merawat bibit setelah
                    dibeli. Plus cerita seputar kopi dan aren.
                </p>
                <div className="relative mt-4 max-w-140">
                    <Search
                        aria-hidden="true"
                        className="pointer-events-none absolute top-1/2 left-5 size-5 -translate-y-1/2 text-content"
                    />
                    <Input
                        type="search"
                        aria-label="Cari judul artikel"
                        placeholder="Cari judul artikel"
                        value={query}
                        onChange={(event) => onQueryChange(event.target.value)}
                        className="pl-13"
                    />
                </div>
                <div
                    role="group"
                    aria-label="Kategori artikel"
                    className="mt-3 flex flex-wrap gap-x-2"
                >
                    {articleCategoryFilters.map((name) => (
                        <Chip
                            key={name}
                            selected={name === category}
                            onClick={() => onCategoryChange(name)}
                        >
                            {name}
                        </Chip>
                    ))}
                </div>
            </div>
        </section>
    );
}
