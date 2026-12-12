import { Head } from '@inertiajs/react';
import { useState } from 'react';
import type { ReactNode } from 'react';
import { AdminPageHeader } from '@/components/admin/admin-page-header';
import { BukuKasMobileHeader, BukuKasTabs } from '@/components/admin/buku-kas-tabs';
import { ExpenseFormCard, ExpenseFormSheet, useExpenseDraft } from '@/components/admin/expenses/expense-form-card';
import { ExpenseSummaryCard } from '@/components/admin/expenses/expense-summary-card';
import { ExpenseTableCard } from '@/components/admin/expenses/expense-table-card';
import { Button } from '@/components/ui/button';
import { AdminLayout } from '@/layouts/admin-layout';

/**
 * Pengeluaran operasional (route `admin.expenses`, `/admin/pengeluaran`, local
 * development preview only), following Admin · Pengeluaran Operasional.png:
 * summary card and expense table on the left, the "Catat pengeluaran" panel on
 * the right. Below `lg` the panel becomes a bottom sheet opened by the
 * "Catat pengeluaran" button (Admin Mobile · Pengeluaran.png); both edit the
 * same draft. Presentation data and local state only; nothing is saved.
 */
export default function Expenses() {
    const draft = useExpenseDraft();
    const [entering, setEntering] = useState(false);

    return (
        <>
            <Head title="Pengeluaran operasional" />
            <BukuKasMobileHeader active="expenses" />
            <AdminPageHeader
                eyebrow="Buku kas usaha"
                title="Pengeluaran operasional"
                description="Catat biaya kebun supaya laba bersih di laporan selalu tepat."
            />
            <div className="mt-5 max-lg:hidden"><BukuKasTabs active="expenses" /></div>
            <div className="mt-4 flex flex-col gap-4 lg:mt-5 lg:flex-row lg:items-start">
                <div className="flex w-full min-w-0 flex-1 flex-col gap-4">
                    <ExpenseSummaryCard />
                    <Button className="w-full lg:hidden" onClick={() => setEntering(true)} aria-haspopup="dialog">Catat pengeluaran</Button>
                    <ExpenseTableCard />
                </div>
                <ExpenseFormCard draft={draft} />
            </div>
            <ExpenseFormSheet draft={draft} open={entering} onOpenChange={setEntering} />
        </>
    );
}

Expenses.layout = (page: ReactNode) => <AdminLayout>{page}</AdminLayout>;
