import { ArticleCard } from '@/components/public/article-card';
import { articleActionLabel } from '@/components/public/sample-articles';
import type { SampleArticle } from '@/components/public/sample-articles';
import { samplePhoto } from '@/components/public/sample-products';

/**
 * Four-column grid of ArticleCards (288 px, 16 px gaps; cards keep their own
 * height, as in the final). `articleHref` maps an article to its detail page.
 * The empty result is a provisional one-line message; the final has no
 * pagination.
 */
export function ArticleGrid({
    articles,
    articleHref,
}: {
    articles: readonly SampleArticle[];
    articleHref?: (article: SampleArticle) => string;
}) {
    return (
        <section aria-label="Daftar artikel" className="layout-container pt-6 pb-10">
            {articles.length > 0 ? (
                <ul className="grid grid-cols-1 items-start gap-4 md:grid-cols-2 lg:grid-cols-4">
                    {articles.map((article) => (
                        <li key={article.slug}>
                            <ArticleCard
                                imageSrc={samplePhoto}
                                imageAlt=""
                                actionLabel={articleActionLabel}
                                href={articleHref?.(article)}
                                {...article}
                            />
                        </li>
                    ))}
                </ul>
            ) : (
                <p className="rounded-card border border-line p-6 text-body text-content-muted">
                    Tidak ada artikel yang cocok dengan pencarian atau kategori ini.
                </p>
            )}
        </section>
    );
}
