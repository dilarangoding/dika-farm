import { Head } from '@inertiajs/react';
import type { ReactNode } from 'react';
import { LinkAction } from '@/components/public/link-action';
import {
    orderLineLabel,
    orderStatusLabels,
    orderTotal,
} from '@/components/public/store/order-presentation';
import { OrderStatusPanel } from '@/components/public/store/order-status-panel';
import { PageIntro } from '@/components/public/store/page-intro';
import { StoreCard } from '@/components/public/store/store-card';
import { SummaryCard } from '@/components/public/store/summary-card';
import { StatusBadge } from '@/components/shared/status-badge';
import { WhatsAppButton } from '@/components/shared/whatsapp-button';
import { primaryWhatsAppPhone, useSite } from '@/config/public-site';
import { storeLinks } from '@/config/store-links';
import { PublicLayout } from '@/layouts/public-layout';
import { formatRupiah } from '@/lib/currency';
import { formatInstantDateTime } from '@/lib/date';
import { sampleCustomer, sampleOrders } from '@/mocks/store';
import type { StoreOrder } from '@/types/store';

function receivingRows(order: StoreOrder) {
    const recipient = {
        label: 'Penerima',
        value: `${order.recipient.name} · ${order.recipient.phone}`,
    };

    return order.method === 'delivery'
        ? [
              { label: 'Metode', value: 'Kirim ke Alamat' },
              recipient,
              {
                  label: 'Kurir',
                  value: order.courier
                      ? `${order.courier.name} · ${order.courier.service}`
                      : '—',
              },
              { label: 'Alamat', value: order.address ?? '—' },
          ]
        : [
              { label: 'Metode', value: 'Ambil di Lokasi' },
              recipient,
              { label: 'Lokasi', value: 'Kebun Cilongok' },
          ];
}

export default function MyOrderDetail({ orderCode }: { orderCode: string }) {
    const site = useSite();
    const order = sampleOrders.find((entry) => entry.code === orderCode);
    const breadcrumb = [
        { label: 'Pesanan saya', href: storeLinks.orders },
        { label: order?.code ?? 'Tidak ditemukan' },
    ];

    if (order === undefined) {
        return (
            <>
                <Head title="Pesanan tidak ditemukan" />
                <PageIntro
                    breadcrumb={breadcrumb}
                    title="Pesanan tidak ditemukan"
                />
                <div className="layout-container pt-6 pb-10">
                    {storeLinks.orders ? (
                        <LinkAction href={storeLinks.orders} variant="primary">
                            Lihat pesanan saya
                        </LinkAction>
                    ) : null}
                </div>
            </>
        );
    }

    return (
        <>
            <Head title={`Pesanan ${order.code}`} />
            <PageIntro breadcrumb={breadcrumb} title={order.code}>
                <p className="mt-2 flex flex-wrap items-center gap-3">
                    <StatusBadge
                        domain="order"
                        status={orderStatusLabels[order.status]}
                    />
                    <span className="text-caption text-content-muted">
                        Dibuat {formatInstantDateTime(order.createdAt)}
                    </span>
                </p>
            </PageIntro>
            <div className="layout-container grid items-start gap-6 pt-6 pb-10 lg:grid-cols-[minmax(0,1fr)_22rem]">
                <div className="flex min-w-0 flex-col gap-4">
                    <OrderStatusPanel key={order.code} order={order} />
                    <StoreCard title="Penerimaan">
                        <dl className="flex flex-col gap-2 text-body">
                            {receivingRows(order).map((row) => (
                                <div
                                    key={row.label}
                                    className="flex justify-between gap-4"
                                >
                                    <dt className="text-content-muted">
                                        {row.label}
                                    </dt>
                                    <dd className="text-right text-content">
                                        {row.value}
                                    </dd>
                                </div>
                            ))}
                        </dl>
                    </StoreCard>
                </div>
                <div className="flex min-w-0 flex-col gap-4">
                    <SummaryCard
                        title="Rincian"
                        rows={[
                            ...order.items.map((item) => ({
                                label: orderLineLabel(item),
                                value: formatRupiah(item.price * item.quantity),
                            })),
                            {
                                label: 'Ongkos kirim',
                                value: formatRupiah(order.shippingCost),
                            },
                        ]}
                        total={orderTotal(order)}
                    />
                    <StoreCard>
                        <p className="text-caption text-content-muted">
                            Ada pertanyaan atau mau membatalkan?
                        </p>
                        <WhatsAppButton
                            phone={primaryWhatsAppPhone(site)}
                            message={`Halo DikaFarm, saya ingin menanyakan pesanan ${order.code}.`}
                        >
                            Hubungi via WhatsApp
                        </WhatsAppButton>
                    </StoreCard>
                </div>
            </div>
        </>
    );
}

MyOrderDetail.layout = (page: ReactNode) => (
    <PublicLayout customer={sampleCustomer} showFloatingWhatsApp={false}>
        {page}
    </PublicLayout>
);
