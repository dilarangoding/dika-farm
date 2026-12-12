import { ArticleCard } from '@/components/public/article-card';
import { guideArticles, homePhotoPlaceholder } from '@/components/public/home/home-content';
import { SectionHeading } from '@/components/public/home/section-heading';

/** Two ArticleCards; no destination yet (article pages are not implemented), so they render as plain blocks. */
export function HomeArticles() {
    return (
        <section aria-labelledby="home-articles-title" className="layout-container pt-10">
            <SectionHeading id="home-articles-title" number="04" overline="Panduan perawatan" title="Biar bibit tumbuh subur" />
            <ul className="mt-5 grid grid-cols-2 gap-3">
                {guideArticles.map((article) => (
                    <li key={article.title} className="flex">
                        <ArticleCard
                            className="flex-1"
                            imageSrc={homePhotoPlaceholder}
                            imageAlt=""
                            actionLabel="Baca panduan"
                            {...article}
                        />
                    </li>
                ))}
            </ul>
        </section>
    );
}
