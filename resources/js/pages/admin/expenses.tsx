import { Head } from '@inertiajs/react';
import type { ReactNode } from 'react';
import { AdminPageHeader } from '@/components/admin/admin-page-header';
import { BukuKasTabs } from '@/components/admin/buku-kas-tabs';
import { ExpenseFormCard } from '@/components/admin/expenses/expense-form-card';
import { ExpenseSummaryCard } from '@/components/admin/expenses/expense-summary-card';
import { ExpenseTableCard } from '@/components/admin/expenses/expense-table-card';
import { AdminLayout } from '@/layouts/admin-layout';

/**
 * Pengeluaran operasional (route `admin.expenses`, `/admin/pengeluaran`, local
 * development preview only), following Admin · Pengeluaran Operasional.png:
 * summary card and expense table on the left, the "Catat pengeluaran" panel on
 * the right. Presentation data and local state only; nothing is saved.
 */
export default function Expenses() {
    return (
        <>
            <Head title="Pengeluaran operasional" />
            <AdminPageHeader
                eyebrow="Buku kas usaha"
                title="Pengeluaran operasional"
                description="Catat biaya kebun supaya laba bersih di laporan selalu tepat."
            />
            <div className="mt-5"><BukuKasTabs active="expenses" /></div>
            <div className="mt-5 flex flex-col items-start gap-4 lg:flex-row">
                <div className="flex w-full min-w-0 flex-1 flex-col gap-4">
                    <ExpenseSummaryCard />
                    <ExpenseTableCard />
                </div>
                <ExpenseFormCard />
            </div>
        </>
    );
}

Expenses.layout = (page: ReactNode) => <AdminLayout>{page}</AdminLayout>;
