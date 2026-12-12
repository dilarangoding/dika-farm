import { Link } from '@inertiajs/react';
import { ResponsiveText } from '@/components/admin/responsive-text';
import { cn } from '@/lib/utils';

export type AdminTabNavItem = {
    label: string;
    /** Wording below `lg` where the mobile final uses a shorter label ("Riwayat" for "Riwayat transaksi"). */
    shortLabel?: string;
    href?: string;
    active?: boolean;
};

/**
 * Link tabs of the Buku Kas pages (Tab · Buku Kas) and, on mobile, of the
 * Konten pages: Forest underline and semibold for the current page, muted text
 * otherwise, one Line rule below. Below `lg` the tabs share the width equally
 * and are centered (Admin Mobile finals); from `lg` they sit left with 28 px
 * gaps. These are page links, not content panels (use `Tabs` for panels).
 * Items without `href` are shown unavailable.
 */
export function AdminTabNav({
    items,
    label,
    className,
}: {
    items: readonly AdminTabNavItem[];
    label: string;
    className?: string;
}) {
    return (
        <nav
            aria-label={label}
            className={cn('border-b border-line', className)}
        >
            <ul className="flex lg:gap-7">
                {items.map((item) => {
                    const classes = cn(
                        '-mb-px flex h-11 items-center justify-center border-b-2 text-body whitespace-nowrap focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-forest lg:justify-start',
                        item.active
                            ? 'border-forest font-semibold text-forest'
                            : 'border-transparent text-content-muted',
                    );
                    const text = item.shortLabel ? (
                        <ResponsiveText
                            mobile={item.shortLabel}
                            desktop={item.label}
                        />
                    ) : (
                        item.label
                    );

                    return (
                        <li key={item.label} className="min-w-0 max-lg:flex-1">
                            {item.href ? (
                                <Link
                                    href={item.href}
                                    aria-current={
                                        item.active ? 'page' : undefined
                                    }
                                    className={classes}
                                >
                                    {text}
                                </Link>
                            ) : (
                                <span
                                    aria-disabled="true"
                                    className={cn(classes, 'cursor-default')}
                                >
                                    {text}
                                </span>
                            )}
                        </li>
                    );
                })}
            </ul>
        </nav>
    );
}
