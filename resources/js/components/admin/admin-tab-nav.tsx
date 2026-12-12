import { Link } from '@inertiajs/react';
import { cn } from '@/lib/utils';

export type AdminTabNavItem = { label: string; href?: string; active?: boolean };

/**
 * Link tabs of the Buku Kas pages (Tab · Buku Kas): Forest underline and
 * semibold for the current page, muted text otherwise, one Line rule below.
 * These are page links, not content panels (use `Tabs` for panels). Items
 * without `href` are shown unavailable.
 */
export function AdminTabNav({ items, label }: { items: readonly AdminTabNavItem[]; label: string }) {
    return (
        <nav aria-label={label} className="border-b border-line">
            <ul className="flex gap-7">
                {items.map((item) => {
                    const classes = cn(
                        '-mb-px flex h-11 items-center border-b-2 text-body whitespace-nowrap focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-forest',
                        item.active ? 'border-forest font-semibold text-forest' : 'border-transparent text-content-muted',
                    );

                    return (
                        <li key={item.label}>
                            {item.href ? (
                                <Link href={item.href} aria-current={item.active ? 'page' : undefined} className={classes}>
                                    {item.label}
                                </Link>
                            ) : (
                                <span aria-disabled="true" className={cn(classes, 'cursor-default')}>{item.label}</span>
                            )}
                        </li>
                    );
                })}
            </ul>
        </nav>
    );
}
