import { Link } from '@inertiajs/react';
import type { ReactNode } from 'react';

const classes =
    'relative grid size-11 shrink-0 place-items-center rounded-control text-content';

/** 44 px icon entry of the site header, with an optional count. Inert without a destination. */
export function HeaderIconLink({
    href,
    label,
    badge = 0,
    children,
}: {
    href?: string;
    label: string;
    badge?: number;
    children: ReactNode;
}) {
    const content = (
        <>
            {children}
            {badge > 0 ? (
                <span
                    aria-hidden="true"
                    className="absolute top-0.5 right-0 grid h-4 min-w-4 place-items-center rounded-full bg-primary px-1 text-badge text-white"
                >
                    {badge}
                </span>
            ) : null}
        </>
    );

    return href ? (
        <Link
            href={href}
            aria-label={label}
            className={`${classes} focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest`}
        >
            {content}
        </Link>
    ) : (
        <span
            role="img"
            aria-label={`${label}, belum tersedia`}
            className={`${classes} opacity-50`}
        >
            {content}
        </span>
    );
}
