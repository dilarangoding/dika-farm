import { ArticleCard } from '@/components/public/article-card';
import { toArticleCardProps } from '@/components/public/article/article-presentation';
import type { ArticleCardData } from '@/components/public/content-types';
import { SectionHeading } from '@/components/public/section-heading';

/** The featured published articles (at most two) as ArticleCards linking to their detail pages; a neutral line while there are none. */
export function HomeArticles({
    articles,
}: {
    articles: readonly ArticleCardData[];
}) {
    return (
        <section
            aria-labelledby="home-articles-title"
            className="layout-container pt-10"
        >
            <SectionHeading
                id="home-articles-title"
                number="04"
                overline="Panduan perawatan"
                title="Biar bibit tumbuh subur"
            />
            {articles.length > 0 ? (
                <ul className="mt-5 grid grid-cols-1 gap-3 lg:grid-cols-2">
                    {articles.map((article) => (
                        <li key={article.id} className="flex">
                            <ArticleCard
                                className="flex-1"
                                {...toArticleCardProps(article)}
                            />
                        </li>
                    ))}
                </ul>
            ) : (
                <p className="mt-5 text-body text-content-muted">
                    Belum ada artikel.
                </p>
            )}
        </section>
    );
}
