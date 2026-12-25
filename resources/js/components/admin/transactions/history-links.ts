import { show } from '@/actions/App/Http/Controllers/Admin/TransactionController';
import type { TransactionRow } from '@/components/admin/transactions/transaction-types';
import { show as showOnlineOrder } from '@/routes/admin/orders';

/** Online orders are handled on their own detail page. */
export function transactionHref(row: TransactionRow): string {
    return row.online
        ? showOnlineOrder({ orderCode: row.online.orderCode }).url
        : show.url(row.id);
}
