import { Head } from '@inertiajs/react';
import { Search } from 'lucide-react';
import type { ReactNode } from 'react';
import { AdminCard } from '@/components/admin/admin-card';
import { AdminPageHeader } from '@/components/admin/admin-page-header';
import { AdminTable, AdminTd, AdminTh } from '@/components/admin/admin-table';
import { TokoMobileHeader } from '@/components/admin/toko-tabs';
import { HistoryPagination } from '@/components/admin/transactions/history-pagination';
import { WhatsAppButton } from '@/components/shared/whatsapp-button';
import { Input } from '@/components/ui/input';
import { AdminLayout } from '@/layouts/admin-layout';
import { formatInstantDate } from '@/lib/date';
import { useListSearch } from '@/lib/use-list-search';
import { customers as customersRoute } from '@/routes/admin/store';
import type { Paginated } from '@/types/domain';
import type { StoreCustomerRow } from '@/types/store';

function ContactAction({ customer }: { customer: StoreCustomerRow }) {
    return (
        <WhatsAppButton
            variant="link"
            className="h-11"
            phone={customer.whatsappPhone}
        >
            WA<span className="sr-only"> {customer.name}</span>
        </WhatsAppButton>
    );
}

export default function Customers({
    customers,
    filters,
}: {
    customers: Paginated<StoreCustomerRow>;
    filters: { q: string };
}) {
    const { query, setQuery, visit } = useListSearch(
        customersRoute().url,
        filters,
    );
    const { page } = customers;

    return (
        <>
            <Head title="Pelanggan" />
            <TokoMobileHeader active="customers" />
            <AdminPageHeader eyebrow="Toko online" title="Pelanggan" />
            <div className="relative mt-4 lg:mt-5 lg:w-90">
                <Search
                    aria-hidden="true"
                    className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-content"
                />
                <Input
                    type="search"
                    aria-label="Cari nama, email, atau nomor WA"
                    placeholder="Cari nama, email, atau nomor WA"
                    className="h-11 pl-12"
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                />
            </div>
            {customers.data.length === 0 ? (
                <p className="py-8 text-center text-body text-content-muted">
                    {filters.q === ''
                        ? 'Belum ada pelanggan.'
                        : 'Tidak ada pelanggan yang cocok dengan pencarian ini.'}
                </p>
            ) : (
                <>
                    <ul className="mt-4 flex flex-col gap-3 lg:hidden">
                        {customers.data.map((customer) => (
                            <li
                                key={customer.email}
                                className="rounded-card border border-line bg-surface p-4"
                            >
                                <div className="flex items-baseline justify-between gap-3">
                                    <p className="text-label text-content">
                                        {customer.name}
                                    </p>
                                    <p className="text-label whitespace-nowrap text-content">
                                        {customer.paidOrders} pesanan
                                    </p>
                                </div>
                                <p className="mt-1 text-caption break-all text-content-muted">
                                    {customer.email}
                                </p>
                                <p className="text-caption text-content-muted">
                                    {customer.phone}
                                </p>
                                <p className="text-caption text-content-muted">
                                    Terdaftar{' '}
                                    {formatInstantDate(customer.registeredAt)}
                                </p>
                                <ContactAction customer={customer} />
                            </li>
                        ))}
                    </ul>
                    <AdminCard
                        className="mt-5 max-lg:hidden"
                        aria-label="Daftar pelanggan"
                    >
                        <AdminTable aria-label="Pelanggan">
                            <thead>
                                <tr>
                                    <AdminTh>Nama</AdminTh>
                                    <AdminTh>Email</AdminTh>
                                    <AdminTh>Nomor WA</AdminTh>
                                    <AdminTh align="right">Pesanan</AdminTh>
                                    <AdminTh>Terdaftar</AdminTh>
                                    <AdminTh>
                                        <span className="sr-only">Aksi</span>
                                    </AdminTh>
                                </tr>
                            </thead>
                            <tbody>
                                {customers.data.map((customer) => (
                                    <tr key={customer.email}>
                                        <AdminTd className="text-label">
                                            {customer.name}
                                        </AdminTd>
                                        <AdminTd>{customer.email}</AdminTd>
                                        <AdminTd className="whitespace-nowrap">
                                            {customer.phone}
                                        </AdminTd>
                                        <AdminTd align="right">
                                            {customer.paidOrders}
                                        </AdminTd>
                                        <AdminTd className="whitespace-nowrap text-content-muted">
                                            {formatInstantDate(
                                                customer.registeredAt,
                                            )}
                                        </AdminTd>
                                        <AdminTd align="right" className="pr-0">
                                            <ContactAction
                                                customer={customer}
                                            />
                                        </AdminTd>
                                    </tr>
                                ))}
                            </tbody>
                        </AdminTable>
                    </AdminCard>
                </>
            )}
            <HistoryPagination
                shown={customers.data.length}
                total={page.total}
                page={page.current}
                pageCount={page.last}
                onPageChange={(next) => visit({ page: next })}
                unit="pelanggan"
                navLabel="Halaman pelanggan"
            />
        </>
    );
}

Customers.layout = (page: ReactNode) => <AdminLayout>{page}</AdminLayout>;
