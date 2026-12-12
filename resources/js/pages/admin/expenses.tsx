import { Head, router } from '@inertiajs/react';
import { useState } from 'react';
import type { ReactNode } from 'react';
import { index } from '@/actions/App/Http/Controllers/Admin/ExpenseController';
import { AdminPageHeader } from '@/components/admin/admin-page-header';
import {
    BukuKasMobileHeader,
    BukuKasTabs,
} from '@/components/admin/buku-kas-tabs';
import { DeleteExpenseModal } from '@/components/admin/expenses/delete-expense-modal';
import {
    ExpenseFormCard,
    ExpenseFormSheet,
    useExpenseForm,
} from '@/components/admin/expenses/expense-form-card';
import { ExpenseSummaryCard } from '@/components/admin/expenses/expense-summary-card';
import { ExpenseTableCard } from '@/components/admin/expenses/expense-table-card';
import type {
    ExpenseRow,
    ExpensesPageProps,
} from '@/components/admin/expenses/expense-types';
import { Button } from '@/components/ui/button';
import { AdminLayout } from '@/layouts/admin-layout';

/**
 * Pengeluaran operasional (route `admin.expenses`, `/admin/pengeluaran`),
 * following Admin · Pengeluaran Operasional.png: summary card and expense table
 * on the left, the "Catat pengeluaran" panel on the right. Below `lg` the panel
 * becomes a bottom sheet opened by the "Catat pengeluaran" button; both edit
 * the same form. The month and page are query filters (server pagination);
 * rows can be edited in the panel and deleted with a required reason.
 */
export default function Expenses({
    summary,
    expenses,
    filters,
    categories,
    today,
}: ExpensesPageProps) {
    const state = useExpenseForm({ categories, today });
    const [entering, setEntering] = useState(false);
    const [deleting, setDeleting] = useState<ExpenseRow | null>(null);

    const visit = (month: string, page: number) => {
        router.get(
            index().url,
            { month, page: page > 1 ? page : undefined },
            { preserveState: true, preserveScroll: true, replace: true },
        );
    };

    return (
        <>
            <Head title="Pengeluaran operasional" />
            <BukuKasMobileHeader active="expenses" />
            <AdminPageHeader
                eyebrow="Buku kas usaha"
                title="Pengeluaran operasional"
                description="Catat biaya kebun supaya laba bersih di laporan selalu tepat."
            />
            <div className="mt-5 max-lg:hidden">
                <BukuKasTabs active="expenses" />
            </div>
            <div className="mt-4 flex flex-col gap-4 lg:mt-5 lg:flex-row lg:items-start">
                <div className="flex w-full min-w-0 flex-1 flex-col gap-4">
                    <ExpenseSummaryCard summary={summary} />
                    <Button
                        className="w-full lg:hidden"
                        onClick={() => {
                            if (state.editing) {
                                state.reset();
                            }
                            setEntering(true);
                        }}
                        aria-haspopup="dialog"
                    >
                        Catat pengeluaran
                    </Button>
                    <ExpenseTableCard
                        expenses={expenses}
                        month={filters.month}
                        today={today}
                        onMonthChange={(month) => visit(month, 1)}
                        onPageChange={(page) => visit(filters.month, page)}
                        onEdit={state.startEdit}
                        onEditMobile={(expense) => {
                            state.startEdit(expense);
                            setEntering(true);
                        }}
                        onDelete={setDeleting}
                    />
                </div>
                <ExpenseFormCard state={state} />
            </div>
            <ExpenseFormSheet
                state={state}
                open={entering}
                onOpenChange={(open) => {
                    setEntering(open);

                    if (!open && state.editing) {
                        state.reset();
                    }
                }}
            />
            {deleting ? (
                <DeleteExpenseModal
                    expense={deleting}
                    onClose={() => setDeleting(null)}
                    onDeleted={() => {
                        if (state.editing?.id === deleting.id) {
                            state.reset();
                        }
                    }}
                />
            ) : null}
        </>
    );
}

Expenses.layout = (page: ReactNode) => <AdminLayout>{page}</AdminLayout>;
