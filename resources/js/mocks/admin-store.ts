/**
 * A design-reference row for the local preview of Riwayat transaksi. Not business data.
 */
import type { TransactionRow } from '@/components/admin/transactions/transaction-types';

/** Online orders as Riwayat transaksi would list them; each opens its sample detail. */
export const sampleOnlineRows: TransactionRow[] = [
    {
        id: 1,
        date: '2026-12-25',
        buyer: 'Budi Santoso',
        phone: '0812 3456 7890',
        items: [{ product: 'Kopi Arabika', quantity: 50, unit: 'polybag' }],
        receiving: 'delivery',
        total: 458000,
        paid: 458000,
        outstanding: 0,
        paymentStatus: 'lunas',
        orderStatus: 'disiapkan',
        online: { orderCode: 'DF-261225-7K3QXZ', status: 'dibayar' },
    },
];
