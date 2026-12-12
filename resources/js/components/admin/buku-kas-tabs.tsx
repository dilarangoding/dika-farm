import { AdminMobileModuleHeader } from '@/components/admin/admin-mobile-header';
import { AdminTabNav } from '@/components/admin/admin-tab-nav';
import { expenses, reports, sales, transactions } from '@/routes/admin';

type BukuKasPage = 'transactions' | 'expenses' | 'reports';

/** The three Buku Kas pages as link tabs (shared by Riwayat, Pengeluaran and Laporan). `active` marks the current page. Short labels below `lg` (Riwayat, Pengeluaran, Laporan). */
export function BukuKasTabs({
    active,
    className,
}: {
    active: BukuKasPage;
    className?: string;
}) {
    return (
        <AdminTabNav
            label="Buku kas usaha"
            className={className}
            items={[
                {
                    label: 'Riwayat transaksi',
                    shortLabel: 'Riwayat',
                    href: transactions().url,
                    active: active === 'transactions',
                },
                {
                    label: 'Pengeluaran operasional',
                    shortLabel: 'Pengeluaran',
                    href: expenses().url,
                    active: active === 'expenses',
                },
                {
                    label: 'Laporan keuangan',
                    shortLabel: 'Laporan',
                    href: reports().url,
                    active: active === 'reports',
                },
            ]}
        />
    );
}

/** Mobile header of the three Buku kas pages: "Buku kas", the "+ Catat" action (Catat penjualan) and the tabs. */
export function BukuKasMobileHeader({ active }: { active: BukuKasPage }) {
    return (
        <AdminMobileModuleHeader
            title="Buku kas"
            action={{ label: '+ Catat', href: sales().url }}
            tabs={<BukuKasTabs active={active} />}
        />
    );
}
