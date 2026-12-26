import { Head } from '@inertiajs/react';
import type { ReactNode } from 'react';
import { AdminCard } from '@/components/admin/admin-card';
import { AdminListToolbar } from '@/components/admin/admin-list-toolbar';
import { AdminPageHeader } from '@/components/admin/admin-page-header';
import {
    OnlineOrderCards,
    OnlineOrderTable,
} from '@/components/admin/online-orders/online-order-list';
import { TokoMobileHeader } from '@/components/admin/toko-tabs';
import { HistoryPagination } from '@/components/admin/transactions/history-pagination';
import { AdminLayout } from '@/layouts/admin-layout';
import { useListSearch } from '@/lib/use-list-search';
import { index } from '@/routes/admin/orders';
import type { Paginated } from '@/types/domain';
import type { AdminOrderFilter, AdminOrderRow } from '@/types/store';

const filterLabels: Record<AdminOrderFilter, string> = {
    semua: 'Semua',
    dibayar: 'Dibayar',
    disiapkan: 'Disiapkan',
    menunggu: 'Menunggu',
    perhatian: 'Perlu perhatian',
};

export default function OnlineOrders({
    orders,
    filters,
    counts,
}: {
    orders: Paginated<AdminOrderRow>;
    filters: { q: string; status: AdminOrderFilter };
    counts: Record<AdminOrderFilter, number>;
}) {
    const { query, setQuery, visit } = useListSearch(index().url, filters);
    const { page } = orders;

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
                chips={(Object.keys(filterLabels) as AdminOrderFilter[]).map(
                    (value) => ({
                        value,
                        label: filterLabels[value],
                        count: counts[value],
                    }),
                )}
                selected={filters.status}
                onSelect={(status) => visit({ status })}
                chipsLabel="Status pesanan"
            />
            {orders.data.length === 0 ? (
                <p className="py-8 text-center text-body text-content-muted">
                    {counts.semua === 0 && filters.q === ''
                        ? 'Belum ada pesanan online.'
                        : 'Tidak ada pesanan yang cocok dengan pencarian atau filter ini.'}
                </p>
            ) : (
                <>
                    <div className="mt-4 lg:hidden">
                        <OnlineOrderCards orders={orders.data} />
                    </div>
                    <AdminCard
                        className="mt-5 max-lg:hidden"
                        aria-label="Daftar pesanan online"
                    >
                        <OnlineOrderTable orders={orders.data} />
                    </AdminCard>
                </>
            )}
            <HistoryPagination
                shown={orders.data.length}
                total={page.total}
                page={page.current}
                pageCount={page.last}
                onPageChange={(next) => visit({ page: next })}
                unit="pesanan"
                navLabel="Halaman pesanan"
            />
        </>
    );
}

OnlineOrders.layout = (page: ReactNode) => <AdminLayout>{page}</AdminLayout>;
