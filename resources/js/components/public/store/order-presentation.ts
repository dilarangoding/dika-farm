import type { StatusBadgeProps } from '@/components/shared/status-badge';
import type { StoreOrder, StoreOrderStatus } from '@/types/store';

export const orderStatusLabels: Record<
    StoreOrderStatus,
    StatusBadgeProps<'order'>['status']
> = {
    menunggu_bayar: 'Menunggu Bayar',
    dibayar: 'Dibayar',
    disiapkan: 'Disiapkan',
    siap_diambil: 'Siap Diambil',
    dikirim: 'Dikirim',
    selesai: 'Selesai',
    dibatalkan: 'Dibatalkan',
    kedaluwarsa: 'Kedaluwarsa',
};

export function orderTotal(order: StoreOrder): number {
    return order.items.reduce(
        (sum, item) => sum + item.price * item.quantity,
        order.shippingCost,
    );
}

/** "Kopi Arabika × 50" */
export function orderLineLabel(item: StoreOrder['items'][number]): string {
    return `${item.name.replace(/^Bibit /, '')} × ${item.quantity.toLocaleString('id-ID')}`;
}
