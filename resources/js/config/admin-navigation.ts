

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
import { index as onlineOrders } from '@/routes/admin/orders';
import {
    customers as storeCustomers,
    shipping as storeShipping,
    stock as storeStock,
} from '@/routes/admin/store';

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
    | 'account'
    | 'orders'
    | 'stock'
    | 'customers'
    | 'shipping';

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
        title: 'Toko online',
        items: [
            {
                label: 'Pesanan online',
                href: onlineOrders().url,
                icon: 'orders',
            },
            { label: 'Stok', href: storeStock().url, icon: 'stock' },
            {
                label: 'Pelanggan',
                href: storeCustomers().url,
                icon: 'customers',
            },
            {
                label: 'Pengaturan pengiriman',
                href: storeShipping().url,
                icon: 'shipping',
            },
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
        label: 'Toko',
        href: onlineOrders().url,
        icon: 'orders',
        moduleHrefs: [
            onlineOrders().url,
            storeStock().url,
            storeCustomers().url,
            storeShipping().url,
        ],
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
