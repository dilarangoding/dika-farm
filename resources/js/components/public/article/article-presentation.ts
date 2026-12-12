import type { ArticleCardProps } from '@/components/public/article-card';
import { samplePhoto } from '@/components/public/placeholder-photo';
import type { ArticleCardData } from '@/components/public/content-types';
import { formatMediumDate } from '@/lib/date';
import { article as articleRoute } from '@/routes';

/** Label of the teaser action in the finals. */
export const articleActionLabel = 'Baca panduan';

/** Detail page URL of an article (Wayfinder, by slug). */
export function articleDetailHref(slug: string): string {
    return articleRoute.url({ slug });
}

/** ArticleCard props of a server article; the placeholder photo fills a missing cover. */
export function toArticleCardProps(item: ArticleCardData): ArticleCardProps {
    return {
        href: articleDetailHref(item.slug),
        imageSrc: item.coverUrl ?? samplePhoto,
        imageAlt: '',
        category: item.category,
        title: item.title,
        excerpt: item.summary,
        actionLabel: articleActionLabel,
    };
}

/** "6 Desember 2026" for a `YYYY-MM-DD` business date. */
export function formatArticleDate(value: string): string {
    const [year, month, day] = value.split('-').map(Number);

    return formatMediumDate(new Date(year, month - 1, day));
}
