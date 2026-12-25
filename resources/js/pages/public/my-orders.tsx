import { Head } from '@inertiajs/react';
import type { ReactNode } from 'react';
import { LinkAction } from '@/components/public/link-action';
import { OrderCard } from '@/components/public/store/order-card';
import { PageIntro } from '@/components/public/store/page-intro';
import { StoreCard } from '@/components/public/store/store-card';
import { storeLinks } from '@/config/store-links';
import { PublicLayout } from '@/layouts/public-layout';
import { sampleCustomer, sampleOrders } from '@/mocks/store';
import { useSampleState } from '@/mocks/use-sample-state';
import { catalog } from '@/routes';

export default function MyOrders() {
    const orders = useSampleState() === 'kosong' ? [] : sampleOrders;

    return (
        <>
            <Head title="Pesanan saya" />
            <PageIntro
                breadcrumb={[
                    { label: 'Akun', href: storeLinks.account },
                    { label: 'Pesanan' },
                ]}
                title="Pesanan saya"
            />
            <div className="layout-container pt-6 pb-10">
                <div className="mx-auto flex max-w-2xl flex-col gap-4">
                    {orders.length === 0 ? (
                        <StoreCard className="items-center text-center">
                            <p className="text-h3 text-content">
                                Belum ada pesanan
                            </p>
                            <LinkAction href={catalog().url} variant="primary">
                                Lihat katalog
                            </LinkAction>
                        </StoreCard>
                    ) : (
                        <ul className="flex flex-col gap-4">
                            {orders.map((order) => (
                                <li key={order.code}>
                                    <OrderCard order={order} />
                                </li>
                            ))}
                        </ul>
                    )}
                </div>
            </div>
        </>
    );
}

MyOrders.layout = (page: ReactNode) => (
    <PublicLayout customer={sampleCustomer} showFloatingWhatsApp={false}>
        {page}
    </PublicLayout>
);
