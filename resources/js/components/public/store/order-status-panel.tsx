import { useState } from 'react';
import { LinkAction } from '@/components/public/link-action';
import { orderTotal } from '@/components/public/store/order-presentation';
import { PayButton } from '@/components/public/store/pay-button';
import type { PaymentWindow } from '@/components/public/store/pay-button';
import { StoreCard } from '@/components/public/store/store-card';
import { Button } from '@/components/ui/button';
import { Callout } from '@/components/ui/callout';
import { formatRupiah } from '@/lib/currency';
import { formatInstantDate, formatInstantDateTime } from '@/lib/date';
import { catalog } from '@/routes';
import type { StoreOrder } from '@/types/store';

function TrackingCard({
    courier,
    number,
}: {
    courier: string;
    number: string;
}) {
    const [feedback, setFeedback] = useState('');

    const copy = async () => {
        try {
            await navigator.clipboard.writeText(number);
            setFeedback('Resi disalin.');
        } catch {
            setFeedback('Resi tidak bisa disalin. Salin manual.');
        }
    };

    return (
        <StoreCard className="gap-2">
            <h2 className="text-caption text-content-muted">
                Nomor resi · {courier}
            </h2>
            <p className="text-h3 break-all text-content">{number}</p>
            <Button variant="outline" onClick={copy}>
                Salin resi
            </Button>
            <p role="status" className="text-caption text-content-muted">
                {feedback}
            </p>
        </StoreCard>
    );
}

/** The part of Detail Pesanan that changes with the order status. */
export function OrderStatusPanel({
    order,
    payment,
    openPayment,
}: {
    order: StoreOrder;
    payment: PaymentWindow | null;
    openPayment: boolean;
}) {
    const tracking =
        order.courier && order.trackingNumber ? (
            <TrackingCard
                courier={order.courier.name}
                number={order.trackingNumber}
            />
        ) : null;

    switch (order.status) {
        case 'menunggu_bayar':
            return (
                <StoreCard>
                    <Callout title="Selesaikan pembayaran" showIcon>
                        {order.expiresAt
                            ? `Bayar sebelum ${formatInstantDateTime(order.expiresAt)} WIB. Lewat dari itu pesanan kedaluwarsa.`
                            : 'Pesanan menunggu pembayaran.'}
                    </Callout>
                    <PayButton
                        orderCode={order.code}
                        payment={payment}
                        openNow={openPayment}
                    />
                </StoreCard>
            );
        case 'dibayar':
            return (
                <Callout showIcon>
                    Pembayaran diterima. Menunggu konfirmasi admin.
                </Callout>
            );
        case 'disiapkan':
            return <Callout showIcon>Pesanan sedang disiapkan.</Callout>;
        case 'siap_diambil':
            return (
                <Callout showIcon>
                    Bibit siap diambil. Kabari kami lewat WhatsApp untuk
                    jadwalnya.
                </Callout>
            );
        case 'dikirim':
            return tracking;
        case 'selesai':
            return (
                <>
                    <Callout showIcon>Pesanan selesai.</Callout>
                    {tracking}
                </>
            );
        case 'dibatalkan':
            return (
                <StoreCard>
                    <p className="text-body text-content">
                        Pesanan dibatalkan admin.
                        {order.refundedAt
                            ? ` Pengembalian ${formatRupiah(orderTotal(order))} dicatat ${formatInstantDate(order.refundedAt)}.`
                            : null}
                    </p>
                </StoreCard>
            );
        case 'kedaluwarsa':
            return (
                <StoreCard>
                    <p className="text-body text-content">
                        Batas pembayaran sudah lewat. Stok dikembalikan.
                    </p>
                    <LinkAction href={catalog().url} variant="outline">
                        Lihat katalog
                    </LinkAction>
                </StoreCard>
            );
    }
}
