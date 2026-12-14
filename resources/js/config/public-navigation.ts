import type { NavigationItem } from '@/components/public/navigation';
import { about, articles, catalog, contact, gallery, home } from '@/routes';

export type PublicNavigationEntry = {
    label: string;
    footerLabel?: string;
    href?: string;
};

export const publicNavigation: readonly PublicNavigationEntry[] = [
    { label: 'Beranda', href: home().url },
    { label: 'Katalog Bibit', href: catalog().url },
    { label: 'Profil & Alur', href: about().url },
    { label: 'Galeri', footerLabel: 'Galeri & Testimoni', href: gallery().url },
    { label: 'Artikel', href: articles().url },
    { label: 'Lokasi & Kontak', href: contact().url },
];

function pathOf(url: string): string {
    const path = url.split(/[?#]/)[0].replace(/\/+$/, '');

    return path === '' ? '/' : path;
}

function isActivePath(href: string, currentPath: string): boolean {
    const hrefPath = pathOf(href);
    const path = pathOf(currentPath);

    return hrefPath === '/'
        ? path === '/'
        : path === hrefPath || path.startsWith(`${hrefPath}/`);
}

/**
 * Entries that already have a destination, as `NavigationItem`s with the
 * active flag derived from `currentPath`. The single list feeds the header,
 * the mobile menu and the footer.
 */
export function resolvePublicNavigation(
    entries: readonly PublicNavigationEntry[],
    currentPath: string,
): (NavigationItem & { footerLabel: string })[] {
    return entries.flatMap((entry) =>
        entry.href === undefined
            ? []
            : [
                  {
                      label: entry.label,
                      footerLabel: entry.footerLabel ?? entry.label,
                      href: entry.href,
                      active: isActivePath(entry.href, currentPath),
                  },
              ],
    );
}
