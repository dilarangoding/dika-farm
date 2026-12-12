import type { NavigationItem } from '@/components/public/navigation';
import { about, articles, catalog, contact, gallery, home } from '@/routes';

/**
 * One public navigation entry. `label` is the header/menu label;
 * `footerLabel` is used only where the footer differs ("Galeri" in the header
 * vs "Galeri & Testimoni" in the footer, per the public finals).
 *
 * `href` stays undefined until the page exists: connecting a page means
 * setting its `href` here, in that page's slicing task. Entries without an
 * `href` are not rendered by PublicLayout (no `#` links, no dead routes).
 */
export type PublicNavigationEntry = {
    label: string;
    footerLabel?: string;
    href?: string;
};

/** Labels and order as shown in the header of every public desktop final. */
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

/**
 * An entry is active when the current path equals its path or lies below it
 * (`/katalog` is active on `/katalog/abc`). Unresolved: whether a detail page
 * with a different path prefix belongs to a section (e.g. a product under
 * "Katalog Bibit"); decide when real routes exist.
 */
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
