import type { ReactNode } from 'react';
import { AdminCard } from '@/components/admin/admin-card';
import {
    orderLineLabel,
    orderTotal,
} from '@/components/public/store/order-presentation';
import { formatRupiah } from '@/lib/currency';
import { formatInstantDate, formatInstantDateTime } from '@/lib/date';
import type { AdminStoreOrder } from '@/types/store';

function Card({
    id,
    title,
    children,
}: {
    id: string;
    title: string;
    children: ReactNode;
}) {
    return (
        <AdminCard aria-labelledby={id}>
            <h2 id={id} className="text-h3 text-content">
                {title}
            </h2>
            <div className="mt-4">{children}</div>
        </AdminCard>
    );
}

function Details({ rows }: { rows: readonly [string, string][] }) {
    return (
        <dl className="grid gap-4 md:grid-cols-2">
            {rows.map(([label, value]) => (
                <div key={label}>
                    <dt className="text-caption text-content-muted">{label}</dt>
                    <dd className="mt-0.5 text-body break-words text-content">
                        {value}
                    </dd>
                </div>
            ))}
        </dl>
    );
}

export function ShippingCard({ order }: { order: AdminStoreOrder }) {
    const receiving: [string, string][] =
        order.method === 'delivery'
            ? [
                  ['Metode', 'Kirim ke Alamat'],
                  ['Alamat', order.address ?? '-'],
                  [
                      'Kurir',
                      [
                          order.courier?.name,
                          order.courier?.service,
                          order.weightKg === null
                              ? undefined
                              : `${order.weightKg.toLocaleString('id-ID')} kg`,
                      ]
                          .filter(Boolean)
                          .join(' · ') || '-',
                  ],
                  ['Nomor resi', order.trackingNumber ?? '-'],
              ]
            : [
                  ['Metode', 'Ambil di Lokasi'],
                  ['Lokasi', 'Kebun Cilongok'],
              ];

    return (
        <Card
            id="order-shipping-title"
            title={order.method === 'delivery' ? 'Pengiriman' : 'Pengambilan'}
        >
            <Details
                rows={[
                    ['Pembeli', order.recipient.name],
                    ['Nomor WhatsApp', order.recipient.phone],
                    ['Email', order.email ?? '-'],
                    ...receiving,
                    ['Catatan pembeli', order.note ?? '-'],
                ]}
            />
        </Card>
    );
}

export function ItemsCard({ order }: { order: AdminStoreOrder }) {
    return (
        <Card id="order-items-title" title="Bibit">
            <dl className="flex flex-col gap-2 text-body">
                {order.items.map((item) => (
                    <div key={item.name} className="flex justify-between gap-4">
                        <dt className="text-content-muted">
                            {orderLineLabel(item)} @ {formatRupiah(item.price)}
                        </dt>
                        <dd className="whitespace-nowrap text-content">
                            {formatRupiah(item.price * item.quantity)}
                        </dd>
                    </div>
                ))}
                <div className="flex justify-between gap-4">
                    <dt className="text-content-muted">Ongkos kirim</dt>
                    <dd className="whitespace-nowrap text-content">
                        {formatRupiah(order.shippingCost)}
                    </dd>
                </div>
                <div className="mt-2 flex items-center justify-between gap-4 border-t border-line pt-3">
                    <dt className="text-label text-content">Total</dt>
                    <dd className="text-h2 text-forest">
                        {formatRupiah(orderTotal(order))}
                    </dd>
                </div>
            </dl>
        </Card>
    );
}

export function PaymentCard({ order }: { order: AdminStoreOrder }) {
    const { payment } = order;
    const rows: [string, string][] =
        payment === null
            ? [['Status', 'Belum dibayar']]
            : [
                  ...(payment.reference
                      ? ([['Referensi', payment.reference]] as [
                            string,
                            string,
                        ][])
                      : []),
                  ...(payment.paidAt
                      ? ([
                            ['Dibayar', formatInstantDateTime(payment.paidAt)],
                        ] as [string, string][])
                      : []),
                  ...(payment.recorded
                      ? []
                      : ([['Tercatat di pembukuan', 'Tidak']] as [
                            string,
                            string,
                        ][])),
                  ...(order.refundedAt
                      ? ([
                            [
                                'Dana dikembalikan',
                                formatInstantDate(order.refundedAt),
                            ],
                        ] as [string, string][])
                      : []),
              ];

    return (
        <Card id="order-payment-title" title="Pembayaran">
            <dl className="flex flex-col gap-2 text-body">
                {[['Metode', 'Midtrans'] as const, ...rows].map(
                    ([label, value]) => (
                        <div key={label} className="flex justify-between gap-4">
                            <dt className="text-content-muted">{label}</dt>
                            <dd className="text-right text-content">{value}</dd>
                        </div>
                    ),
                )}
            </dl>
        </Card>
    );
}
