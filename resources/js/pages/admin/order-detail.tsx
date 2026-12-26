import { Head, Link, useForm } from '@inertiajs/react';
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
import { formatInstant } from '@/components/admin/transactions/transaction-format';
import { orderStatusLabels } from '@/components/public/store/order-presentation';
import { StatusBadge } from '@/components/shared/status-badge';
import { WhatsAppButton } from '@/components/shared/whatsapp-button';
import { Button } from '@/components/ui/button';
import { Callout } from '@/components/ui/callout';
import { AdminLayout } from '@/layouts/admin-layout';
import { formatInstantDateTime } from '@/lib/date';
import { index as onlineOrders, update } from '@/routes/admin/orders';
import type { AdminStoreOrder, StoreOrderStatus } from '@/types/store';

/** A step that needs nothing but a click. */
function StepButton({
    code,
    status,
    children,
}: {
    code: string;
    status: StoreOrderStatus;
    children: ReactNode;
}) {
    const form = useForm({ status });
    const error = (form.errors as Record<string, string | undefined>).status;

    return (
        <div className="flex flex-col items-start gap-2">
            <Button
                disabled={form.processing}
                onClick={() =>
                    form.patch(update({ orderCode: code }).url, {
                        preserveScroll: true,
                    })
                }
            >
                {children}
            </Button>
            {error ? (
                <p role="alert" className="text-caption text-error">
                    {error}
                </p>
            ) : null}
        </div>
    );
}

/** The next step of each status; paying and expiring are the system's. */
function NextAction({
    order,
    onShip,
}: {
    order: AdminStoreOrder;
    onShip: () => void;
}) {
    switch (order.status) {
        case 'dibayar':
            return (
                <StepButton code={order.code} status="disiapkan">
                    Konfirmasi pesanan
                </StepButton>
            );
        case 'disiapkan':
            return order.method === 'delivery' ? (
                <Button aria-haspopup="dialog" onClick={onShip}>
                    Isi resi &amp; kirim
                </Button>
            ) : (
                <StepButton code={order.code} status="siap_diambil">
                    Tandai siap diambil
                </StepButton>
            );
        case 'siap_diambil':
        case 'dikirim':
            return (
                <StepButton code={order.code} status="selesai">
                    Tandai selesai
                </StepButton>
            );
        default:
            return null;
    }
}

export default function OnlineOrderDetail({
    order,
}: {
    order: AdminStoreOrder;
}) {
    const [dialog, setDialog] = useState<'ship' | 'cancel'>();
    const backHref = onlineOrders().url;
    const close = () => setDialog(undefined);
    const cancellation = order.cancellation;

    return (
        <>
            <Head title={`Pesanan ${order.code}`} />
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
                title={order.code}
                description={`Dibuat ${formatInstantDateTime(order.createdAt)}`}
            />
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
                <NextAction
                    key={order.status}
                    order={order}
                    onShip={() => setDialog('ship')}
                />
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
            {cancellation ? (
                <Callout showIcon title="Pesanan dibatalkan" className="mt-4">
                    {[
                        cancellation.reason,
                        cancellation.at
                            ? `Dibatalkan ${formatInstant(cancellation.at)}`
                            : null,
                        cancellation.by ? `oleh ${cancellation.by}` : null,
                    ]
                        .filter(Boolean)
                        .join(' · ')}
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
                            phone={order.whatsappPhone ?? undefined}
                            message={`Halo ${order.recipient.name}, kami dari DikaFarm mengenai pesanan ${order.code}.`}
                        >
                            Hubungi via WA
                        </WhatsAppButton>
                        {order.canCancel ? (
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
                    refundAmount={order.refundAmount}
                    onClose={close}
                />
            ) : null}
        </>
    );
}

OnlineOrderDetail.layout = (page: ReactNode) => (
    <AdminLayout>{page}</AdminLayout>
);
