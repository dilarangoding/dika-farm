import type { BreadcrumbItem } from '@/components/public/breadcrumb';
import { articles } from '@/routes';

/** First breadcrumb level of the article pages ("Artikel", linking to the listing). */
export function articlesBreadcrumbRoot(): BreadcrumbItem {
    return { label: 'Artikel', href: articles().url };
}
