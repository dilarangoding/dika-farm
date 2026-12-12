import { ArticleCard } from '@/components/public/article-card';
import { SectionHeading } from '@/components/public/section-heading';
import { articleActionLabel, articleHref, sampleArticles } from '@/components/public/sample-articles';
import { samplePhoto } from '@/components/public/sample-products';

/** The first two shared sample articles as ArticleCards linking to their detail pages. */
export function HomeArticles() {
    return (
        <section aria-labelledby="home-articles-title" className="layout-container pt-10">
            <SectionHeading id="home-articles-title" number="04" overline="Panduan perawatan" title="Biar bibit tumbuh subur" />
            <ul className="mt-5 grid grid-cols-1 gap-3 lg:grid-cols-2">
                {sampleArticles.slice(0, 2).map((article) => (
                    <li key={article.slug} className="flex">
                        <ArticleCard
                            className="flex-1"
                            imageSrc={samplePhoto}
                            imageAlt=""
                            actionLabel={articleActionLabel}
                            href={articleHref(article)}
                            {...article}
                        />
                    </li>
                ))}
            </ul>
        </section>
    );
}
