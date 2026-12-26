import type { TransactionRow } from '@/components/admin/transactions/transaction-types';
import { orderStatusLabels } from '@/components/public/store/order-presentation';
import { StatusBadge } from '@/components/shared/status-badge';
import { Badge } from '@/components/ui/badge';

export function RowOrderBadge({ row }: { row: TransactionRow }) {
    const manual = row.orderStatus === 'selesai' ? 'Selesai' : 'Disiapkan';

    return (
        <StatusBadge
            domain="order"
            status={row.online ? orderStatusLabels[row.online.status] : manual}
        />
    );
}

export function OnlineMarker() {
    return <Badge tone="sky">Online</Badge>;
}
