import { Head, usePage } from '@inertiajs/react';
import type { ReactNode } from 'react';
import {
    AccountMenuCard,
    PasswordCard,
    ProfileCard,
} from '@/components/public/store/account-cards';
import { AddressCard } from '@/components/public/store/address-card';
import { PageIntro } from '@/components/public/store/page-intro';
import { Callout } from '@/components/ui/callout';
import { PublicLayout } from '@/layouts/public-layout';
import { home } from '@/routes';
import type { Customer } from '@/types/store';

export default function Account({
    customer,
    canSearchArea,
}: {
    customer: Pick<
        Customer,
        'name' | 'email' | 'phone' | 'address' | 'areaId'
    > & { areaLabel: string | null };
    canSearchArea: boolean;
}) {
    const { flash } = usePage().props;

    return (
        <>
            <Head title="Akun saya" />
            <PageIntro
                breadcrumb={[
                    { label: 'Beranda', href: home().url },
                    { label: 'Akun' },
                ]}
                title="Akun saya"
            />
            <div className="layout-container grid items-start gap-6 pt-6 pb-10 lg:grid-cols-[minmax(0,1fr)_22rem]">
                <div className="flex min-w-0 flex-col gap-4">
                    {flash.success ? (
                        <Callout role="status" showIcon>
                            {flash.success}
                        </Callout>
                    ) : null}
                    {/* Remounted after a save, so the fields show the stored values. */}
                    <ProfileCard
                        key={`${customer.name}|${customer.email}|${customer.phone}`}
                        customer={customer}
                    />
                    <AddressCard
                        key={`${customer.address}|${customer.areaId}`}
                        address={customer.address}
                        area={
                            customer.areaId && customer.areaLabel
                                ? {
                                      value: customer.areaId,
                                      label: customer.areaLabel,
                                  }
                                : null
                        }
                        canSearch={canSearchArea}
                    />
                    <PasswordCard />
                </div>
                <AccountMenuCard />
            </div>
        </>
    );
}

Account.layout = (page: ReactNode) => (
    <PublicLayout showFloatingWhatsApp={false}>{page}</PublicLayout>
);
