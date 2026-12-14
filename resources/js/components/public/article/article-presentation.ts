import type { ArticleCardProps } from '@/components/public/article-card';
import { samplePhoto } from '@/components/public/placeholder-photo';
import type { ArticleCardData } from '@/components/public/content-types';
import { formatMediumDate } from '@/lib/date';
import { article as articleRoute } from '@/routes';

export const articleActionLabel = 'Baca panduan';

export function articleDetailHref(slug: string): string {
    return articleRoute.url({ slug });
}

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

export function formatArticleDate(value: string): string {
    const [year, month, day] = value.split('-').map(Number);

    return formatMediumDate(new Date(year, month - 1, day));
}
