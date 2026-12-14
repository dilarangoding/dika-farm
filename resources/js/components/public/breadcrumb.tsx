import { Link } from '@inertiajs/react';
import { cn } from '@/lib/utils';

export type BreadcrumbItem = {
    label: string;

    href?: string;
};

export function Breadcrumb({
    items,
    className,
}: {
    items: readonly BreadcrumbItem[];
    className?: string;
}) {
    return (
        <nav
            aria-label="Breadcrumb"
            className={cn('text-caption text-content-muted', className)}
        >
            <ol className="flex flex-wrap gap-1">
                {items.map((item, index) => (
                    <li key={item.label} className="flex gap-1">
                        {index > 0 ? <span aria-hidden="true">/</span> : null}
                        {index === items.length - 1 ? (
                            <span aria-current="page">{item.label}</span>
                        ) : item.href ? (
                            <Link
                                href={item.href}
                                className="rounded-thumb focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
                            >
                                {item.label}
                            </Link>
                        ) : (
                            <span>{item.label}</span>
                        )}
                    </li>
                ))}
            </ol>
        </nav>
    );
}
