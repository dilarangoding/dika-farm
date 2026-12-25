import { Link, router } from '@inertiajs/react';
import { AdminTable, AdminTd, AdminTh } from '@/components/admin/admin-table';
import {
    formatOrderDay,
    maskPhone,
    shortReceivingLabels,
} from '@/components/admin/online-orders/online-order-format';
import {
    orderLineLabel,
    orderStatusLabels,
    orderTotal,
} from '@/components/public/store/order-presentation';
import { StatusBadge } from '@/components/shared/status-badge';
import { formatRupiah } from '@/lib/currency';
import { show } from '@/routes/admin/orders';
import type { AdminStoreOrder } from '@/types/store';

function itemSummary(order: AdminStoreOrder): string {
    return order.items.map(orderLineLabel).join(', ');
}

export function OnlineOrderTable({
    orders,
}: {
    orders: readonly AdminStoreOrder[];
}) {
    return (
        <AdminTable aria-label="Pesanan online">
            <thead>
                <tr>
                    <AdminTh>Tanggal</AdminTh>
                    <AdminTh>Kode</AdminTh>
                    <AdminTh>Pembeli</AdminTh>
                    <AdminTh>Bibit</AdminTh>
                    <AdminTh>Penerimaan</AdminTh>
                    <AdminTh align="right">Total</AdminTh>
                    <AdminTh>Status</AdminTh>
                </tr>
            </thead>
            <tbody>
                {orders.map((order) => {
                    const href = show({ orderCode: order.code }).url;

                    return (
                        <tr
                            key={order.code}
                            className="cursor-pointer hover:bg-surface-alt"
                            onClick={() => router.visit(href)}
                        >
                            <AdminTd className="whitespace-nowrap">
                                {formatOrderDay(order.createdAt)}
                            </AdminTd>
                            <AdminTd>
                                <Link
                                    href={href}
                                    onClick={(event) => event.stopPropagation()}
                                    className="rounded-thumb text-label whitespace-nowrap text-content focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
                                >
                                    {order.code}
                                </Link>
                                {order.attentionNote ? (
                                    <p className="mt-1 text-caption text-error">
                                        Perlu perhatian
                                    </p>
                                ) : null}
                            </AdminTd>
                            <AdminTd>
                                <p className="text-content">
                                    {order.recipient.name}
                                </p>
                                <p className="text-caption whitespace-nowrap text-content-muted">
                                    {maskPhone(order.recipient.phone)}
                                </p>
                            </AdminTd>
                            <AdminTd className="max-w-52">
                                {itemSummary(order)}
                            </AdminTd>
                            <AdminTd className="text-content-muted">
                                {shortReceivingLabels[order.method]}
                            </AdminTd>
                            <AdminTd
                                align="right"
                                className="text-label whitespace-nowrap"
                            >
                                {formatRupiah(orderTotal(order))}
                            </AdminTd>
                            <AdminTd className="pr-0">
                                <StatusBadge
                                    domain="order"
                                    status={orderStatusLabels[order.status]}
                                />
                            </AdminTd>
                        </tr>
                    );
                })}
            </tbody>
        </AdminTable>
    );
}

export function OnlineOrderCards({
    orders,
}: {
    orders: readonly AdminStoreOrder[];
}) {
    return (
        <ul className="flex flex-col gap-3">
            {orders.map((order) => (
                <li
                    key={order.code}
                    className="rounded-card border border-line bg-surface p-4"
                >
                    <Link
                        href={show({ orderCode: order.code }).url}
                        className="block rounded-thumb focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
                    >
                        <span className="flex items-baseline justify-between gap-3">
                            <span className="text-label text-content">
                                {order.recipient.name}
                            </span>
                            <span className="text-label whitespace-nowrap text-content">
                                {formatRupiah(orderTotal(order))}
                            </span>
                        </span>
                        <span className="mt-1 block text-caption text-content-muted">
                            {order.code}
                        </span>
                        <span className="mt-1 block text-body text-content">
                            {itemSummary(order)}
                        </span>
                        <span className="mt-1 block text-body text-content-muted">
                            {formatOrderDay(order.createdAt)} ·{' '}
                            {shortReceivingLabels[order.method]}
                        </span>
                        {order.attentionNote ? (
                            <span className="mt-1 block text-caption text-error">
                                {order.attentionNote}
                            </span>
                        ) : null}
                        <span className="mt-2 flex">
                            <StatusBadge
                                domain="order"
                                status={orderStatusLabels[order.status]}
                            />
                        </span>
                    </Link>
                </li>
            ))}
        </ul>
    );
}
