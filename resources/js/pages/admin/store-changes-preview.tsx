import { Head } from '@inertiajs/react';
import type { ReactNode } from 'react';
import { AdminCard } from '@/components/admin/admin-card';
import { AdminMobileTaskHeader } from '@/components/admin/admin-mobile-header';
import { AdminPageHeader } from '@/components/admin/admin-page-header';
import { HistoryCards } from '@/components/admin/transactions/history-cards';
import { HistoryTable } from '@/components/admin/transactions/history-table';
import type { TransactionRow } from '@/components/admin/transactions/transaction-types';
import { AdminLayout } from '@/layouts/admin-layout';
import { sampleOnlineRows } from '@/mocks/admin-store';
import { dashboard } from '@/routes/admin';

const noRowActions = (_row: TransactionRow) => {};

/**
 * Local-only preview of the change to Riwayat transaksi.
 * The real page cannot show it yet: no online order exists. Nothing here submits.
 */
export default function StoreChangesPreview() {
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
                description="Penanda Online di Riwayat transaksi."
            />
            <div className="mt-4 flex flex-col gap-4 lg:mt-6">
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
