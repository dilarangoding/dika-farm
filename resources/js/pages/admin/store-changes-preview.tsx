import { Head } from '@inertiajs/react';
import { useState } from 'react';
import type { ReactNode } from 'react';
import { AdminCard } from '@/components/admin/admin-card';
import { AdminMobileTaskHeader } from '@/components/admin/admin-mobile-header';
import { AdminPageHeader } from '@/components/admin/admin-page-header';
import { ItemsCard } from '@/components/admin/sales/sale-cards';
import { HistoryCards } from '@/components/admin/transactions/history-cards';
import { HistoryTable } from '@/components/admin/transactions/history-table';
import { businessToday } from '@/components/admin/transactions/transaction-format';
import type {
    SaleFormData,
    TransactionRow,
} from '@/components/admin/transactions/transaction-types';
import { AdminLayout } from '@/layouts/admin-layout';
import { sampleSaleProducts, sampleOnlineRows } from '@/mocks/admin-store';
import { dashboard } from '@/routes/admin';

const sampleSale: SaleFormData = {
    submission_token: '',
    transaction_date: businessToday(),
    buyer_name: '',
    buyer_phone: '',
    receiving_method: 'pickup',
    delivery_address: '',
    scheduled_date: '',
    order_status: 'disiapkan',
    payment_status: 'lunas',
    deposit_amount: 0,
    paid_on: businessToday(),
    note: '',
    delivery_charge: 0,
    items: [{ key: 'sample', product_id: '1', quantity: 20, unit_price: 8000 }],
    reason: '',
};

const noRowActions = (_row: TransactionRow) => {};

/**
 * Local-only preview of the changes to Catat penjualan and Riwayat transaksi.
 * The real pages cannot show them yet: no stock and no online order exists.
 * Nothing here submits.
 */
export default function StoreChangesPreview() {
    const [data, setData] = useState(sampleSale);

    return (
        <>
            <Head title="Contoh perubahan halaman lama" />
            <AdminMobileTaskHeader
                title="Contoh perubahan"
                backHref={dashboard().url}
                backLabel="Kembali ke Dashboard"
            />
            <AdminPageHeader
                eyebrow="Contoh tampilan"
                title="Perubahan halaman lama"
                description="Peringatan stok di Catat penjualan dan penanda Online di Riwayat transaksi."
            />
            <div className="mt-4 flex flex-col gap-4 lg:mt-6">
                <ItemsCard
                    data={data}
                    setField={(key, value) =>
                        setData((current) => ({ ...current, [key]: value }))
                    }
                    errors={{}}
                    today={businessToday()}
                    products={sampleSaleProducts}
                />
                <div>
                    <HistoryCards
                        transactions={sampleOnlineRows}
                        total={sampleOnlineRows.length}
                        monthLabel="Desember 2026"
                        onMarkPaid={noRowActions}
                    />
                    <AdminCard
                        className="max-lg:hidden"
                        aria-label="Riwayat transaksi"
                    >
                        <HistoryTable
                            transactions={sampleOnlineRows}
                            onMarkPaid={noRowActions}
                        />
                    </AdminCard>
                </div>
            </div>
        </>
    );
}

StoreChangesPreview.layout = (page: ReactNode) => (
    <AdminLayout>{page}</AdminLayout>
);
