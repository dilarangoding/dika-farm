import type { BreadcrumbItem } from '@/components/public/breadcrumb';
import { articles } from '@/routes';

export function articlesBreadcrumbRoot(): BreadcrumbItem {
    return { label: 'Artikel', href: articles().url };
}
