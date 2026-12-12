import type { ReactNode } from 'react';

/**
 * One administrative destination, supplied by the consuming layout/page. It
 * differs from the public NavigationItem by carrying an icon, so the two are
 * kept as separate types. The sidebar and the bottom navigation both accept
 * it and may be given different subsets of destinations.
 */
export type AdminNavigationItem = {
    label: string;
    /** Destination; an item without one is shown but unavailable (not a link, `aria-disabled`), e.g. a module whose page does not exist yet. */
    href?: string;
    /** Icon element, e.g. `<LayoutDashboard />` (24px, stroke from the global rule). */
    icon: ReactNode;
    active?: boolean;
};

/** A titled group of sidebar items ("Ringkasan", "Buku kas usaha", …). */
export type AdminNavigationGroup = {
    /** Section label; omit for an untitled group. */
    title?: string;
    items: readonly AdminNavigationItem[];
};
