import { Link } from '@inertiajs/react';
import type { ReactNode } from 'react';
import type { AdminNavigationItem } from '@/components/admin/navigation';
import { cn } from '@/lib/utils';

export type AdminBottomNavProps = {
    items: readonly AdminNavigationItem[];
    /** Accessible name of the navigation landmark. */
    label?: string;
    className?: string;
};

/**
 * Mobile administrative bottom navigation (Navigasi Bawah · Admin Mobile):
 * white bar with a Line top border, equal-width items with a 24px icon and a
 * 12px label; the active item shows a 56 × 32 Light Leaf pill behind its icon
 * and Forest icon/label. It does not position itself (no `fixed`): the future
 * AdminLayout decides placement and desktop/mobile switching. Bottom padding
 * respects the device safe area. Items come from the consumer (the reference
 * shows four: Ringkasan, Buku kas, Konten, Akun; "Akun" has no page design).
 */
export function AdminBottomNav({
    items,
    label = 'Navigasi admin',
    className,
}: AdminBottomNavProps) {
    return (
        <nav
            aria-label={label}
            className={cn(
                'border-t border-line bg-surface pb-[max(0.75rem,env(safe-area-inset-bottom))]',
                className,
            )}
        >
            <ul className="flex">
                {items.map((item) => (
                    <li key={item.label} className="min-w-0 flex-1">
                        <ItemTag
                            href={item.href}
                            aria-current={item.active ? 'page' : undefined}
                            aria-disabled={item.href ? undefined : true}
                            className="flex min-h-14 flex-col items-center gap-1 pt-3 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-forest"
                        >
                            <span
                                aria-hidden="true"
                                className={cn(
                                    'grid h-8 w-14 place-items-center rounded-full',
                                    item.active
                                        ? 'bg-surface-soft text-forest'
                                        : 'text-content',
                                )}
                            >
                                {item.icon}
                            </span>
                            <span
                                className={cn(
                                    'max-w-full truncate px-1 text-caption',
                                    item.active
                                        ? 'font-semibold text-forest'
                                        : 'text-content-muted',
                                )}
                            >
                                {item.label}
                            </span>
                        </ItemTag>
                    </li>
                ))}
            </ul>
        </nav>
    );
}

/** A link, or a non-interactive element for an item without a destination. */
function ItemTag({
    href,
    children,
    ...props
}: {
    href?: string;
    children: ReactNode;
    className: string;
    'aria-current'?: 'page';
    'aria-disabled'?: boolean;
}) {
    return href ? (
        <Link href={href} {...props}>
            {children}
        </Link>
    ) : (
        <div {...props}>{children}</div>
    );
}
