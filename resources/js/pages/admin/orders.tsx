import { Head } from '@inertiajs/react';
import { useState } from 'react';
import type { ReactNode } from 'react';
import { AdminCard } from '@/components/admin/admin-card';
import { AdminListToolbar } from '@/components/admin/admin-list-toolbar';
import { AdminPageHeader } from '@/components/admin/admin-page-header';
import {
    OnlineOrderCards,
    OnlineOrderTable,
} from '@/components/admin/online-orders/online-order-list';
import { TokoMobileHeader } from '@/components/admin/toko-tabs';
import { AdminLayout } from '@/layouts/admin-layout';
import { adminSampleOrders } from '@/mocks/admin-store';
import type { AdminStoreOrder } from '@/types/store';

const filters: {
    value: string;
    label: string;
    matches: (order: AdminStoreOrder) => boolean;
}[] = [
    { value: 'semua', label: 'Semua', matches: () => true },
    {
        value: 'dibayar',
        label: 'Dibayar',
        matches: (order) => order.status === 'dibayar',
    },
    {
        value: 'disiapkan',
        label: 'Disiapkan',
        matches: (order) => order.status === 'disiapkan',
    },
    {
        value: 'menunggu',
        label: 'Menunggu',
        matches: (order) => order.status === 'menunggu_bayar',
    },
    {
        value: 'perhatian',
        label: 'Perlu perhatian',
        matches: (order) => order.attentionNote !== undefined,
    },
];

function matchesQuery(order: AdminStoreOrder, query: string): boolean {
    const needle = query.trim().toLocaleLowerCase('id-ID');
    const digits = needle.replace(/\D/g, '');

    return (
        needle === '' ||
        order.code.toLocaleLowerCase('id-ID').includes(needle) ||
        order.recipient.name.toLocaleLowerCase('id-ID').includes(needle) ||
        (/^[\d\s]+$/.test(needle) &&
            order.recipient.phone.replace(/\D/g, '').includes(digits))
    );
}

export default function OnlineOrders() {
    const [query, setQuery] = useState('');
    const [selected, setSelected] = useState('semua');
    const filter =
        filters.find((entry) => entry.value === selected) ?? filters[0];
    const orders = adminSampleOrders.filter(
        (order) => filter.matches(order) && matchesQuery(order, query),
    );

    return (
        <>
            <Head title="Pesanan online" />
            <TokoMobileHeader active="orders" />
            <AdminPageHeader
                eyebrow="Toko online"
                title="Pesanan online"
                description="Pesanan yang dibuat pembeli lewat website."
            />
            <AdminListToolbar
                searchLabel="Cari kode, nama, atau nomor WA"
                query={query}
                onQueryChange={setQuery}
                chips={filters.map((entry) => ({
                    value: entry.value,
                    label: entry.label,
                    count: adminSampleOrders.filter(entry.matches).length,
                }))}
                selected={selected}
                onSelect={setSelected}
                chipsLabel="Status pesanan"
            />
            {orders.length === 0 ? (
                <p className="py-8 text-center text-body text-content-muted">
                    Tidak ada pesanan yang cocok dengan pencarian atau filter
                    ini.
                </p>
            ) : (
                <>
                    <div className="mt-4 lg:hidden">
                        <OnlineOrderCards orders={orders} />
                    </div>
                    <AdminCard
                        className="mt-5 max-lg:hidden"
                        aria-label="Daftar pesanan online"
                    >
                        <OnlineOrderTable orders={orders} />
                    </AdminCard>
                </>
            )}
        </>
    );
}

OnlineOrders.layout = (page: ReactNode) => <AdminLayout>{page}</AdminLayout>;
