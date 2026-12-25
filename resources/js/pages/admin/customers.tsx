import { Head } from '@inertiajs/react';
import { Search } from 'lucide-react';
import { useState } from 'react';
import type { ReactNode } from 'react';
import { AdminCard } from '@/components/admin/admin-card';
import { AdminPageHeader } from '@/components/admin/admin-page-header';
import { AdminTable, AdminTd, AdminTh } from '@/components/admin/admin-table';
import { TokoMobileHeader } from '@/components/admin/toko-tabs';
import { WhatsAppButton } from '@/components/shared/whatsapp-button';
import { Input } from '@/components/ui/input';
import { AdminLayout } from '@/layouts/admin-layout';
import { formatInstantDate } from '@/lib/date';
import { sampleCustomers } from '@/mocks/admin-store';
import type { StoreCustomerRow } from '@/types/store';

function matchesQuery(customer: StoreCustomerRow, query: string): boolean {
    const needle = query.trim().toLocaleLowerCase('id-ID');

    return (
        needle === '' ||
        customer.name.toLocaleLowerCase('id-ID').includes(needle) ||
        customer.email.toLocaleLowerCase('id-ID').includes(needle) ||
        (/^[\d\s]+$/.test(needle) &&
            customer.phone
                .replace(/\D/g, '')
                .includes(needle.replace(/\D/g, '')))
    );
}

/** Sample numbers are never dialled: without a phone the button stays inert. */
function ContactAction({ name }: { name: string }) {
    return (
        <WhatsAppButton variant="link" className="h-11">
            WA<span className="sr-only"> {name}</span>
        </WhatsAppButton>
    );
}

export default function Customers() {
    const [query, setQuery] = useState('');
    const customers = sampleCustomers.filter((customer) =>
        matchesQuery(customer, query),
    );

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
            {customers.length === 0 ? (
                <p className="py-8 text-center text-body text-content-muted">
                    Tidak ada pelanggan yang cocok dengan pencarian ini.
                </p>
            ) : (
                <>
                    <ul className="mt-4 flex flex-col gap-3 lg:hidden">
                        {customers.map((customer) => (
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
                                <ContactAction name={customer.name} />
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
                                {customers.map((customer) => (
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
                                                name={customer.name}
                                            />
                                        </AdminTd>
                                    </tr>
                                ))}
                            </tbody>
                        </AdminTable>
                    </AdminCard>
                </>
            )}
        </>
    );
}

Customers.layout = (page: ReactNode) => <AdminLayout>{page}</AdminLayout>;
