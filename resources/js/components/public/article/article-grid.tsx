import { ArticleCard } from '@/components/public/article-card';
import { toArticleCardProps } from '@/components/public/article/article-presentation';
import type { ArticleCardData } from '@/components/public/content-types';

/**
 * Four-column grid of ArticleCards (288 px, 16 px gaps; cards keep their own
 * height, as in the final). The empty result is a provisional one-line message;
 * the final has no pagination.
 */
export function ArticleGrid({
    articles,
}: {
    articles: readonly ArticleCardData[];
}) {
    return (
        <section
            aria-label="Daftar artikel"
            className="layout-container pt-6 pb-10"
        >
            {articles.length > 0 ? (
                <ul className="grid grid-cols-1 items-start gap-4 md:grid-cols-2 lg:grid-cols-4">
                    {articles.map((article) => (
                        <li key={article.id}>
                            <ArticleCard {...toArticleCardProps(article)} />
                        </li>
                    ))}
                </ul>
            ) : (
                <p className="rounded-card border border-line p-6 text-body text-content-muted">
                    Tidak ada artikel yang cocok dengan pencarian atau kategori
                    ini.
                </p>
            )}
        </section>
    );
}
