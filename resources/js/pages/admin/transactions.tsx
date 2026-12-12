import { Head, router } from '@inertiajs/react';
import { useCallback, useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { AdminCard } from '@/components/admin/admin-card';
import { AdminPageHeader } from '@/components/admin/admin-page-header';
import {
    BukuKasMobileHeader,
    BukuKasTabs,
} from '@/components/admin/buku-kas-tabs';
import { HistoryCards } from '@/components/admin/transactions/history-cards';
import { HistoryPagination } from '@/components/admin/transactions/history-pagination';
import { HistoryTable } from '@/components/admin/transactions/history-table';
import { HistoryToolbar } from '@/components/admin/transactions/history-toolbar';
import { PaymentDialog } from '@/components/admin/transactions/payment-dialog';
import { businessToday } from '@/components/admin/transactions/transaction-format';
import type {
    HistoryStatus,
    MonthOption,
    TransactionCounts,
    TransactionFilters,
    TransactionRow,
} from '@/components/admin/transactions/transaction-types';
import { LinkAction } from '@/components/public/link-action';
import { AdminLayout } from '@/layouts/admin-layout';
import { sales, transactions as transactionsRoute } from '@/routes/admin';
import type { Paginated } from '@/types/domain';

const searchDelay = 300;

/**
 * Riwayat transaksi (route `admin.transactions`), following Admin · Riwayat
 * Transaksi.png. Search, status chip, month and page are applied by the
 * server through query parameters (`router.get`, state and scroll preserved,
 * history replaced). Rows open the transaction detail; "Tandai lunas" opens
 * the payment dialog prefilled with the outstanding amount. Below `lg` the
 * table becomes transaction cards over the same rows.
 */
export default function Transactions({
    transactions,
    filters,
    counts,
    months,
}: {
    transactions: Paginated<TransactionRow>;
    filters: TransactionFilters;
    counts: TransactionCounts;
    months: MonthOption[];
}) {
    const [query, setQuery] = useState(filters.q);
    const [settling, setSettling] = useState<TransactionRow>();

    const visit = useCallback(
        (next: {
            q?: string;
            status?: HistoryStatus;
            month?: string;
            page?: number;
        }) => {
            const q = (next.q ?? query).trim();
            const status = next.status ?? filters.status;
            const month = next.month ?? filters.month;
            const params: Record<string, string | number> = {};

            if (q !== '') {
                params.q = q;
            }

            if (status !== 'semua') {
                params.status = status;
            }

            if (month !== '') {
                params.month = month;
            }

            if (next.page !== undefined && next.page > 1) {
                params.page = next.page;
            }

            router.get(transactionsRoute().url, params, {
                preserveState: true,
                preserveScroll: true,
                replace: true,
            });
        },
        [query, filters.status, filters.month],
    );

    useEffect(() => {
        if (query.trim() === filters.q) {
            return;
        }

        const timer = setTimeout(() => visit({ q: query }), searchDelay);

        return () => clearTimeout(timer);
    }, [query, filters.q, visit]);

    const page = transactions.page;
    const monthLabel =
        filters.month === ''
            ? 'Semua bulan'
            : (months.find((option) => option.value === filters.month)?.label ??
              filters.month);

    return (
        <>
            <Head title="Riwayat transaksi" />
            <BukuKasMobileHeader active="transactions" />
            <AdminPageHeader
                eyebrow="Buku kas usaha"
                title="Riwayat transaksi"
                description="Semua penjualan yang dicatat dari WhatsApp atau pembeli yang datang langsung."
                actions={
                    <LinkAction href={sales().url} variant="primary">
                        Catat penjualan baru
                    </LinkAction>
                }
            />
            <div className="mt-5 max-lg:hidden">
                <BukuKasTabs active="transactions" />
            </div>
            <HistoryToolbar
                query={query}
                onQueryChange={setQuery}
                status={filters.status}
                onStatusChange={(status) => visit({ status })}
                counts={counts}
                month={filters.month}
                months={months}
                onMonthChange={(month) => visit({ month })}
            />
            <HistoryCards
                transactions={transactions.data}
                total={page.total}
                monthLabel={monthLabel}
                onMarkPaid={setSettling}
            />
            <AdminCard
                className="mt-5 max-lg:hidden"
                aria-label="Daftar transaksi"
            >
                {transactions.data.length > 0 ? (
                    <HistoryTable
                        transactions={transactions.data}
                        onMarkPaid={setSettling}
                    />
                ) : (
                    <p className="py-6 text-center text-body text-content-muted">
                        Tidak ada transaksi yang cocok dengan pencarian atau
                        filter ini.
                    </p>
                )}
            </AdminCard>
            {settling ? (
                <PaymentDialog
                    key={settling.id}
                    transactionId={settling.id}
                    buyer={settling.buyer}
                    outstanding={settling.outstanding}
                    today={businessToday()}
                    onClose={() => setSettling(undefined)}
                />
            ) : null}
            <HistoryPagination
                shown={transactions.data.length}
                total={page.total}
                page={page.current}
                pageCount={page.last}
                onPageChange={(next) => visit({ page: next })}
            />
        </>
    );
}

Transactions.layout = (page: ReactNode) => <AdminLayout>{page}</AdminLayout>;
