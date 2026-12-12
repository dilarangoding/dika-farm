import { AdminTabNav } from '@/components/admin/admin-tab-nav';
import { expenses, reports, transactions } from '@/routes/admin';

/** The three Buku Kas pages as link tabs (shared by Riwayat, Pengeluaran and Laporan). `active` marks the current page. */
export function BukuKasTabs({ active }: { active: 'transactions' | 'expenses' | 'reports' }) {
    return (
        <AdminTabNav
            label="Buku kas usaha"
            items={[
                { label: 'Riwayat transaksi', href: transactions().url, active: active === 'transactions' },
                { label: 'Pengeluaran operasional', href: expenses().url, active: active === 'expenses' },
                { label: 'Laporan keuangan', href: reports().url, active: active === 'reports' },
            ]}
        />
    );
}
