import { Head, Link } from '@inertiajs/react';
import { useState } from 'react';
import type { ReactNode } from 'react';
import { AdminCard } from '@/components/admin/admin-card';
import { AdminMobileTaskHeader } from '@/components/admin/admin-mobile-header';
import { AdminPageHeader } from '@/components/admin/admin-page-header';
import {
    ItemsCard,
    PaymentCard,
    ShippingCard,
} from '@/components/admin/online-orders/online-order-cards';
import {
    CancelOrderDialog,
    ShipOrderDialog,
} from '@/components/admin/online-orders/online-order-dialogs';
import {
    orderStatusLabels,
    orderTotal,
} from '@/components/public/store/order-presentation';
import { StatusBadge } from '@/components/shared/status-badge';
import { WhatsAppButton } from '@/components/shared/whatsapp-button';
import { Button } from '@/components/ui/button';
import { Callout } from '@/components/ui/callout';
import { AdminLayout } from '@/layouts/admin-layout';
import { formatInstantDateTime } from '@/lib/date';
import { adminSampleOrders } from '@/mocks/admin-store';
import { index as onlineOrders } from '@/routes/admin/orders';
import type { AdminStoreOrder } from '@/types/store';

/** The next step of each status. Only shipping opens a form; the rest wait for the backend. */
function NextAction({
    order,
    onShip,
}: {
    order: AdminStoreOrder;
    onShip: () => void;
}) {
    switch (order.status) {
        case 'dibayar':
            return <Button disabled>Konfirmasi pesanan</Button>;
        case 'disiapkan':
            return order.method === 'delivery' ? (
                <Button aria-haspopup="dialog" onClick={onShip}>
                    Isi resi &amp; kirim
                </Button>
            ) : (
                <Button disabled>Tandai siap diambil</Button>
            );
        case 'siap_diambil':
        case 'dikirim':
            return <Button disabled>Tandai selesai</Button>;
        default:
            return null;
    }
}

const cancellable: AdminStoreOrder['status'][] = [
    'menunggu_bayar',
    'dibayar',
    'disiapkan',
];

export default function OnlineOrderDetail({
    orderCode,
}: {
    orderCode: string;
}) {
    const [dialog, setDialog] = useState<'ship' | 'cancel'>();
    const order = adminSampleOrders.find((entry) => entry.code === orderCode);
    const backHref = onlineOrders().url;
    const close = () => setDialog(undefined);
    const header = (title: string, description?: ReactNode) => (
        <>
            <AdminMobileTaskHeader
                title="Detail pesanan"
                backHref={backHref}
                backLabel="Kembali ke Pesanan online"
            />
            <AdminPageHeader
                eyebrow={
                    <nav aria-label="Breadcrumb">
                        Toko online /{' '}
                        <Link
                            href={backHref}
                            className="rounded-thumb focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
                        >
                            Pesanan
                        </Link>
                    </nav>
                }
                title={title}
                description={description}
            />
        </>
    );

    if (order === undefined) {
        return (
            <>
                <Head title="Pesanan tidak ditemukan" />
                {header('Pesanan tidak ditemukan')}
                <p className="mt-4 text-body text-content-muted">
                    Kode pesanan ini tidak ada.
                </p>
            </>
        );
    }

    return (
        <>
            <Head title={`Pesanan ${order.code}`} />
            {header(
                order.code,
                `Dibuat ${formatInstantDateTime(order.createdAt)}`,
            )}
            <p className="mt-4 flex flex-wrap items-center gap-3 lg:mt-3">
                <span className="text-h3 text-content lg:hidden">
                    {order.code}
                </span>
                <StatusBadge
                    domain="order"
                    status={orderStatusLabels[order.status]}
                />
            </p>
            <div className="mt-4 flex flex-wrap gap-2 empty:hidden">
                <NextAction order={order} onShip={() => setDialog('ship')} />
            </div>
            {order.attentionNote ? (
                <Callout
                    tone="warning"
                    showIcon
                    title="Perlu perhatian"
                    className="mt-4"
                >
                    {order.attentionNote}
                </Callout>
            ) : null}
            <div className="mt-4 flex flex-col gap-4 lg:flex-row lg:items-start">
                <div className="flex min-w-0 flex-1 flex-col gap-4">
                    <ShippingCard order={order} />
                    <ItemsCard order={order} />
                </div>
                <div className="flex w-full shrink-0 flex-col gap-4 lg:w-90">
                    <PaymentCard order={order} />
                    <AdminCard
                        aria-label="Kontak pembeli"
                        className="flex flex-col gap-2"
                    >
                        <WhatsAppButton
                            phone={`62${order.recipient.phone.replace(/\D/g, '').slice(1)}`}
                            message={`Halo ${order.recipient.name}, ini DikaFarm soal pesanan ${order.code}.`}
                        >
                            Hubungi via WA
                        </WhatsAppButton>
                        {cancellable.includes(order.status) ? (
                            <Button
                                variant="link"
                                className="text-error"
                                aria-haspopup="dialog"
                                onClick={() => setDialog('cancel')}
                            >
                                Batalkan pesanan
                            </Button>
                        ) : null}
                    </AdminCard>
                </div>
            </div>
            {dialog === 'ship' ? (
                <ShipOrderDialog code={order.code} onClose={close} />
            ) : null}
            {dialog === 'cancel' ? (
                <CancelOrderDialog
                    code={order.code}
                    refundAmount={
                        order.payment === null ? null : orderTotal(order)
                    }
                    onClose={close}
                />
            ) : null}
        </>
    );
}

OnlineOrderDetail.layout = (page: ReactNode) => (
    <AdminLayout>{page}</AdminLayout>
);
