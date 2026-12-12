import { Link } from '@inertiajs/react';
import { LogOut } from 'lucide-react';
import { useId } from 'react';
import { Logo } from '@/components/shared/logo';
import type { AdminNavigationGroup } from '@/components/admin/navigation';
import { cn } from '@/lib/utils';

export type AdminSidebarProps = {
    groups: readonly AdminNavigationGroup[];
    /** Line under the logo name, e.g. "Panel admin". */
    tagline?: string;
    /** When set, the logo links here. */
    homeHref?: string;
    /** Account card at the bottom; shown when `accountName` is given. */
    accountName?: string;
    accountRole?: string;
    /** Avatar text, e.g. "PS"; the avatar is omitted without it. */
    accountInitials?: string;
    /** Called by the logout icon button; the button is not rendered without it. No request is made here. */
    onLogout?: () => void;
    logoutLabel?: string;
    /** Accessible name of the navigation landmark. */
    navigationLabel?: string;
    className?: string;
};

/**
 * Desktop administrative sidebar (Komponen Admin, Dashboard and other desktop
 * finals): 248px wide with a right Line border, logo block, grouped navigation
 * (section overlines, 48px items, active = Light Leaf fill with Forest
 * semibold text) and an optional account card. The navigation area scrolls when
 * taller than the available height; give the sidebar a height (e.g. `h-screen`)
 * from the layout. Items, groups, account data and the logout callback come
 * from the consumer; there is no collapse, icon-only mode, submenu or counter.
 */
export function AdminSidebar({
    groups,
    tagline,
    homeHref,
    accountName,
    accountRole,
    accountInitials,
    onLogout,
    logoutLabel = 'Keluar',
    navigationLabel = 'Navigasi admin',
    className,
}: AdminSidebarProps) {
    const baseId = useId();
    const logo = <Logo size="lg" tagline={tagline} />;

    return (
        <aside
            className={cn(
                'flex w-sidebar shrink-0 flex-col border-r border-line bg-surface',
                className,
            )}
        >
            <div className="p-6 pb-4">
                {homeHref ? (
                    <Link
                        href={homeHref}
                        className="block rounded-control focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
                    >
                        {logo}
                    </Link>
                ) : (
                    logo
                )}
            </div>
            <nav
                aria-label={navigationLabel}
                className="flex-1 overflow-y-auto px-4 pb-4"
            >
                {groups.map((group, groupIndex) => {
                    const titleId = `${baseId}-group-${groupIndex}`;

                    return (
                        <div
                            key={group.title ?? groupIndex}
                            className="mt-6 first:mt-0"
                        >
                            {group.title ? (
                                <p
                                    id={titleId}
                                    className="px-3 pb-2 text-overline text-content-muted uppercase"
                                >
                                    {group.title}
                                </p>
                            ) : null}
                            <ul
                                aria-labelledby={
                                    group.title ? titleId : undefined
                                }
                                className="flex flex-col gap-1"
                            >
                                {group.items.map((item) => {
                                    const itemClasses = cn(
                                        'flex h-12 items-center gap-2 rounded-control px-4 text-body focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-forest [&_svg]:shrink-0',
                                        item.active
                                            ? 'bg-surface-soft font-semibold text-forest'
                                            : 'text-content',
                                    );

                                    return (
                                        <li key={item.label}>
                                            {item.href ? (
                                                <Link
                                                    href={item.href}
                                                    aria-current={
                                                        item.active
                                                            ? 'page'
                                                            : undefined
                                                    }
                                                    className={itemClasses}
                                                >
                                                    {item.icon}
                                                    {item.label}
                                                </Link>
                                            ) : (
                                                <span
                                                    aria-disabled="true"
                                                    className={cn(
                                                        itemClasses,
                                                        'cursor-default',
                                                    )}
                                                >
                                                    {item.icon}
                                                    {item.label}
                                                </span>
                                            )}
                                        </li>
                                    );
                                })}
                            </ul>
                        </div>
                    );
                })}
            </nav>
            {accountName ? (
                <div className="p-4">
                    <div className="flex items-center gap-3 rounded-control bg-surface-alt p-3">
                        {accountInitials ? (
                            <span
                                aria-hidden="true"
                                className="grid size-9 shrink-0 place-items-center rounded-full bg-primary text-caption font-semibold text-white"
                            >
                                {accountInitials}
                            </span>
                        ) : null}
                        <div className="flex min-w-0 flex-1 flex-col">
                            <span className="truncate text-label text-content">
                                {accountName}
                            </span>
                            {accountRole ? (
                                <span className="truncate text-caption text-content-muted">
                                    {accountRole}
                                </span>
                            ) : null}
                        </div>
                        {onLogout ? (
                            <button
                                type="button"
                                aria-label={logoutLabel}
                                onClick={onLogout}
                                className="grid size-10 shrink-0 cursor-pointer place-items-center rounded-full text-content focus-visible:outline-2 focus-visible:outline-forest"
                            >
                                <LogOut aria-hidden="true" />
                            </button>
                        ) : null}
                    </div>
                </div>
            ) : null}
        </aside>
    );
}
