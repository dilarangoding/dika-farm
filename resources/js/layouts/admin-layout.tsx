import { router, usePage } from '@inertiajs/react';
import {
    BookOpen,
    Boxes,
    ChartNoAxesColumn,
    Download,
    ImageIcon,
    LayoutDashboard,
    Plus,
    ShoppingBag,
    SlidersHorizontal,
    Truck,
    UserRound,
    UsersRound,
    Sprout,
    Wallet,
} from 'lucide-react';
import type { ReactNode } from 'react';
import { AdminBottomNav } from '@/components/admin/admin-bottom-nav';
import { AdminSidebar } from '@/components/admin/admin-sidebar';
import type {
    AdminNavigationGroup,
    AdminNavigationItem,
} from '@/components/admin/navigation';
import { Callout } from '@/components/ui/callout';
import { adminNavigation, adminSections } from '@/config/admin-navigation';
import type { AdminIconName } from '@/config/admin-navigation';
import { cn } from '@/lib/utils';
import { logout } from '@/routes/admin';

const icons: Record<AdminIconName, ReactNode> = {
    dashboard: <LayoutDashboard />,
    add: <Plus />,
    transactions: <Wallet />,
    expenses: <Download />,
    reports: <ChartNoAxesColumn />,
    catalog: <Sprout />,
    articles: <BookOpen />,
    gallery: <ImageIcon />,
    contacts: <SlidersHorizontal />,
    account: <UserRound />,
    orders: <ShoppingBag />,
    stock: <Boxes />,
    customers: <UsersRound />,
    shipping: <Truck />,
};

export function initialsOf(name: string): string {
    return name
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part[0]?.toUpperCase() ?? '')
        .join('');
}

function pathOf(url: string): string {
    const path = url.split(/[?#]/)[0].replace(/\/+$/, '');

    return path === '' ? '/' : path;
}

function isActive(href: string, currentPath: string): boolean {
    const hrefPath = pathOf(href);
    const path = pathOf(currentPath);

    return path === hrefPath || path.startsWith(`${hrefPath}/`);
}

/**
 * Shell of every administrative page: the existing 248 px AdminSidebar (sticky,
 * full height) and a Cream content area (Dashboard / Riwayat finals: content
 * starts 40 px after the sidebar, 40 px side padding). Navigation comes from
 * `config/admin-navigation.ts`; the active item derives from the Inertia URL
 * (or `currentPath`). Pages opt in with
 * `Page.layout = (page) => <AdminLayout>{page}</AdminLayout>`.
 *
 * From `lg` the sidebar is shown; below it the five-section AdminBottomNav
 * (Ringkasan, Toko, Buku kas, Konten, Akun) is fixed at the bottom. Its active
 * section derives from the same most-specific module match as the sidebar,
 * through `adminSections` (config). `mobileNavigation={false}` hides the bar
 * on task screens that draw their own fixed action bar (Catat penjualan, Ubah
 * bibit, Tulis artikel). Mobile page headers are rendered by the pages
 * (`AdminMobile*Header`), bleeding through the 16 px side padding. Admin pages
 * require an authenticated, active administrator (middleware `auth` + `active`).
 * The account card shows the signed-in user (shared `auth.user`) with logout;
 * the shared `flash` messages render as a Callout above the page.
 */
export function AdminLayout({
    children,
    currentPath,
    mobileNavigation = true,
}: {
    children: ReactNode;
    currentPath?: string;
    /** Show the fixed bottom navigation below `lg` (default). */
    mobileNavigation?: boolean;
}) {
    const { url, props } = usePage();
    const user = props.auth.user;
    const flash = props.flash;
    const path = currentPath ?? url;
    // Several items can match as prefixes (`/admin` matches every page): only the most specific one is active.
    const activeHref = adminNavigation
        .flatMap((group) => group.items)
        .map((item) => item.href)
        .filter(
            (href): href is string =>
                href !== undefined && isActive(href, path),
        )
        .sort((a, b) => b.length - a.length)[0];
    const groups: AdminNavigationGroup[] = adminNavigation.map((group) => ({
        title: group.title,
        items: group.items.map((item) => ({
            label: item.label,
            href: item.href,
            icon: icons[item.icon],
            active: item.href !== undefined && item.href === activeHref,
        })),
    }));

    const sections: AdminNavigationItem[] = adminSections.map((section) => ({
        label: section.label,
        href: section.href,
        icon: icons[section.icon],
        active:
            activeHref !== undefined &&
            section.moduleHrefs.includes(activeHref),
    }));

    return (
        <div className="flex min-h-screen bg-surface-alt">
            <AdminSidebar
                className="sticky top-0 hidden h-screen lg:flex"
                groups={groups}
                tagline="Panel admin"
                accountName={user?.name}
                accountRole={user?.email}
                accountInitials={user ? initialsOf(user.name) : undefined}
                onLogout={() => router.post(logout().url)}
            />
            <main
                className={cn(
                    'min-w-0 flex-1 px-4 lg:px-10 lg:py-8',
                    mobileNavigation
                        ? 'pb-[calc(6rem+env(safe-area-inset-bottom))] lg:pb-8'
                        : 'pb-0 lg:pb-8',
                )}
            >
                {flash.success ? (
                    <Callout
                        role="status"
                        showIcon
                        className="mt-4 lg:mt-0 lg:mb-6"
                    >
                        {flash.success}
                    </Callout>
                ) : null}
                {flash.error ? (
                    <Callout
                        role="alert"
                        showIcon
                        className="mt-4 lg:mt-0 lg:mb-6"
                    >
                        {flash.error}
                    </Callout>
                ) : null}
                {children}
            </main>
            {mobileNavigation ? (
                <AdminBottomNav
                    items={sections}
                    className="fixed inset-x-0 bottom-0 z-30 lg:hidden"
                />
            ) : null}
        </div>
    );
}
