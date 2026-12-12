/**
 * Administrative navigation (Komponen Admin.pdf, desktop finals): groups,
 * labels and order as documented. `href` is undefined until the module's page
 * exists; such items are shown but unavailable (no fake routes, no `#`).
 * Connecting a module = setting its `href` here. Icons are mapped in the layout.
 */
import {
    account,
    articles,
    catalog,
    contactSettings,
    dashboard,
    gallery,
    expenses,
    reports,
    sales,
    transactions,
} from '@/routes/admin';

export type AdminIconName =
    | 'dashboard'
    | 'add'
    | 'transactions'
    | 'expenses'
    | 'reports'
    | 'catalog'
    | 'articles'
    | 'gallery'
    | 'contacts'
    | 'account';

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
    {
        title: 'Ringkasan',
        items: [
            { label: 'Dashboard', href: dashboard().url, icon: 'dashboard' },
        ],
    },
    {
        title: 'Buku kas usaha',
        items: [
            { label: 'Catat penjualan', href: sales().url, icon: 'add' },
            {
                label: 'Riwayat transaksi',
                href: transactions().url,
                icon: 'transactions',
            },
            { label: 'Pengeluaran', href: expenses().url, icon: 'expenses' },
            { label: 'Laporan keuangan', href: reports().url, icon: 'reports' },
        ],
    },
    {
        title: 'Konten website',
        items: [
            { label: 'Katalog bibit', href: catalog().url, icon: 'catalog' },
            { label: 'Artikel', href: articles().url, icon: 'articles' },
            {
                label: 'Galeri & testimoni',
                href: gallery().url,
                icon: 'gallery',
            },
            {
                label: 'Pengaturan kontak',
                href: contactSettings().url,
                icon: 'contacts',
            },
        ],
    },
];

/**
 * Mobile bottom-navigation sections (Admin Mobile finals): four sections, each
 * grouping the desktop modules below it. `moduleHrefs` is the centralized
 * section-level mapping: the section containing the most specific active
 * module (the same one the desktop sidebar highlights) is the active section,
 * so nested routes (e.g. `/admin/katalog-bibit/aren/ubah`) activate "Konten".
 * `href` is where the section's icon leads. "Akun" leads to the account page.
 */
export type AdminSectionEntry = {
    label: string;
    href?: string;
    icon: AdminIconName;
    moduleHrefs: readonly string[];
};

export const adminSections: readonly AdminSectionEntry[] = [
    {
        label: 'Ringkasan',
        href: dashboard().url,
        icon: 'dashboard',
        moduleHrefs: [dashboard().url],
    },
    {
        label: 'Buku kas',
        href: transactions().url,
        icon: 'transactions',
        moduleHrefs: [
            sales().url,
            transactions().url,
            expenses().url,
            reports().url,
        ],
    },
    {
        label: 'Konten',
        href: catalog().url,
        icon: 'catalog',
        moduleHrefs: [
            catalog().url,
            articles().url,
            gallery().url,
            contactSettings().url,
        ],
    },
    {
        label: 'Akun',
        href: account().url,
        icon: 'account',
        moduleHrefs: [account().url],
    },
];
