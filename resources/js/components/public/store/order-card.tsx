import { Link } from '@inertiajs/react';
import { ArrowRight } from 'lucide-react';
import {
    orderLineLabel,
    orderStatusLabels,
    orderTotal,
} from '@/components/public/store/order-presentation';
import { StoreCard } from '@/components/public/store/store-card';
import { StatusBadge } from '@/components/shared/status-badge';
import { buttonClassName } from '@/components/ui/button-styles';
import { formatRupiah } from '@/lib/currency';
import { formatInstantDate } from '@/lib/date';
import { show } from '@/routes/customer/orders';
import type { StoreOrder } from '@/types/store';

export function OrderCard({ order }: { order: StoreOrder }) {
    return (
        <StoreCard className="gap-2">
            <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                <h2 className="text-label text-content">{order.code}</h2>
                <p className="text-label text-content">
                    {formatRupiah(orderTotal(order))}
                </p>
            </div>
            <p className="text-caption text-content-muted">
                {formatInstantDate(order.createdAt)} ·{' '}
                {order.items.map(orderLineLabel).join(', ')}
            </p>
            <div className="flex items-center justify-between gap-4">
                <StatusBadge
                    domain="order"
                    status={orderStatusLabels[order.status]}
                />
                <Link
                    href={show({ orderCode: order.code }).url}
                    aria-label={`Lihat detail ${order.code}`}
                    className={buttonClassName('link', 'h-11')}
                >
                    Lihat detail
                    <ArrowRight aria-hidden="true" className="size-5" />
                </Link>
            </div>
        </StoreCard>
    );
}
