import { Head } from '@inertiajs/react';
import type { ReactNode } from 'react';
import {
    AccountMenuCard,
    PasswordCard,
    ProfileCard,
} from '@/components/public/store/account-cards';
import { AddressCard } from '@/components/public/store/address-card';
import { PageIntro } from '@/components/public/store/page-intro';
import { PublicLayout } from '@/layouts/public-layout';
import { sampleAreas, sampleCustomer } from '@/mocks/store';
import { home } from '@/routes';

export default function Account() {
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
                    <ProfileCard customer={sampleCustomer} />
                    <AddressCard
                        customer={sampleCustomer}
                        areas={sampleAreas}
                    />
                    <PasswordCard />
                </div>
                <AccountMenuCard />
            </div>
        </>
    );
}

Account.layout = (page: ReactNode) => (
    <PublicLayout customer={sampleCustomer} showFloatingWhatsApp={false}>
        {page}
    </PublicLayout>
);
