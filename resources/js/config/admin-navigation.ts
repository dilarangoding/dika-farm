/**
 * Administrative navigation (Komponen Admin.pdf, desktop finals): groups,
 * labels and order as documented. `href` is undefined until the module's page
 * exists; such items are shown but unavailable (no fake routes, no `#`).
 * Connecting a module = setting its `href` here. Icons are mapped in the layout.
 */
import { articles, catalog, contactSettings, dashboard, gallery, expenses, reports, sales, transactions } from '@/routes/admin';

export type AdminIconName =
    | 'dashboard'
    | 'add'
    | 'transactions'
    | 'expenses'
    | 'reports'
    | 'catalog'
    | 'articles'
    | 'gallery'
    | 'contacts';

export type AdminNavigationEntry = {
    label: string;
    href?: string;
    icon: AdminIconName;
};

export type AdminNavigationGroupEntry = {
    title: string;
    items: readonly AdminNavigationEntry[];
};

export const adminNavigation: readonly AdminNavigationGroupEntry[] = [
    { title: 'Ringkasan', items: [{ label: 'Dashboard', href: dashboard().url, icon: 'dashboard' }] },
    {
        title: 'Buku kas usaha',
        items: [
            { label: 'Catat penjualan', href: sales().url, icon: 'add' },
            { label: 'Riwayat transaksi', href: transactions().url, icon: 'transactions' },
            { label: 'Pengeluaran', href: expenses().url, icon: 'expenses' },
            { label: 'Laporan keuangan', href: reports().url, icon: 'reports' },
        ],
    },
    {
        title: 'Konten website',
        items: [
            { label: 'Katalog bibit', href: catalog().url, icon: 'catalog' },
            { label: 'Artikel', href: articles().url, icon: 'articles' },
            { label: 'Galeri & testimoni', href: gallery().url, icon: 'gallery' },
            { label: 'Pengaturan kontak', href: contactSettings().url, icon: 'contacts' },
        ],
    },
];

/**
 * TEMPORARY presentation data for the sidebar account card (the finals show
 * "Pak Sutaryo / Pemilik"). There is no authentication or session yet: this
 * is not a user, and the logout button is not rendered.
 */
export const adminAccountPlaceholder = {
    name: 'Pak Sutaryo',
    role: 'Pemilik',
    initials: 'PS',
} as const;
