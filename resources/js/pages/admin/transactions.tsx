import { Head } from '@inertiajs/react';
import { useState } from 'react';
import type { ReactNode } from 'react';
import { AdminCard } from '@/components/admin/admin-card';
import { AdminPageHeader } from '@/components/admin/admin-page-header';
import { BukuKasMobileHeader, BukuKasTabs } from '@/components/admin/buku-kas-tabs';
import { sampleTransactions } from '@/components/admin/sample-transactions';
import { filterHistory, historyPageSize, monthOptions } from '@/components/admin/transactions/history-content';
import type { StatusChip } from '@/components/admin/transactions/history-content';
import { HistoryCards } from '@/components/admin/transactions/history-cards';
import { HistoryPagination } from '@/components/admin/transactions/history-pagination';
import { HistoryTable } from '@/components/admin/transactions/history-table';
import { HistoryToolbar } from '@/components/admin/transactions/history-toolbar';
import { MarkPaidModal } from '@/components/admin/transactions/mark-paid-modal';
import type { SampleTransaction } from '@/components/admin/sample-transactions';
import { LinkAction } from '@/components/public/link-action';
import { AdminLayout } from '@/layouts/admin-layout';
import { sales } from '@/routes/admin';

/**
 * Riwayat transaksi (route `admin.transactions`, `/admin/transaksi`, local
 * development preview only), following Admin · Riwayat Transaksi.png. Search,
 * status chip and page are local state (provisional); the visible rows are
 * derived from the shared `sampleTransactions`. No row opens a detail view:
 * the finals draw none (only an unavailable edit icon). Below `lg` the table
 * becomes transaction cards (Admin Mobile · Riwayat Transaksi.png) over the
 * same filtered rows; unpaid cards open the Tandai lunas sheet (saves nothing).
 */
export default function Transactions() {
    const [query, setQuery] = useState('');
    const [chip, setChip] = useState<StatusChip>('Semua');
    const [month, setMonth] = useState('12');
    const [page, setPage] = useState(1);
    const [settling, setSettling] = useState<SampleTransaction>();

    const filtered = filterHistory(sampleTransactions, query, chip);
    const pageCount = Math.max(1, Math.ceil(filtered.length / historyPageSize));
    const currentPage = Math.min(page, pageCount);
    const visible = filtered.slice((currentPage - 1) * historyPageSize, currentPage * historyPageSize);

    return (
        <>
            <Head title="Riwayat transaksi" />
            <BukuKasMobileHeader active="transactions" />
            <AdminPageHeader
                eyebrow="Buku kas usaha"
                title="Riwayat transaksi"
                description="Semua penjualan yang dicatat dari WhatsApp atau pembeli yang datang langsung."
                actions={<LinkAction href={sales().url} variant="primary">Catat penjualan baru</LinkAction>}
            />
            <div className="mt-5 max-lg:hidden"><BukuKasTabs active="transactions" /></div>
            <HistoryToolbar
                all={sampleTransactions}
                query={query}
                onQueryChange={(value) => { setQuery(value); setPage(1); }}
                chip={chip}
                onChipChange={(value) => { setChip(value); setPage(1); }}
                month={month}
                onMonthChange={setMonth}
            />
            <HistoryCards
                transactions={visible}
                total={filtered.length}
                monthLabel={monthOptions.find((option) => option.value === month)?.label ?? ''}
                onMarkPaid={setSettling}
            />
            <AdminCard className="mt-5 max-lg:hidden" aria-label="Daftar transaksi">
                {visible.length > 0 ? (
                    <HistoryTable transactions={visible} />
                ) : (
                    <p className="py-6 text-center text-body text-content-muted">Tidak ada transaksi yang cocok dengan pencarian atau filter ini.</p>
                )}
            </AdminCard>
            <MarkPaidModal transaction={settling} onClose={() => setSettling(undefined)} />
            <HistoryPagination shown={visible.length} total={filtered.length} page={currentPage} pageCount={pageCount} onPageChange={setPage} />
        </>
    );
}

Transactions.layout = (page: ReactNode) => <AdminLayout>{page}</AdminLayout>;
