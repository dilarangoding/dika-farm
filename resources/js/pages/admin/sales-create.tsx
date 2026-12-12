import { Head, Link } from '@inertiajs/react';
import type { ReactNode } from 'react';
import { AdminMobileTaskHeader } from '@/components/admin/admin-mobile-header';
import { AdminPageHeader } from '@/components/admin/admin-page-header';
import { SaleForm } from '@/components/admin/sales/sale-form';
import { AdminLayout } from '@/layouts/admin-layout';
import { transactions } from '@/routes/admin';

/** Destinations used by this page; set when the target page exists. */
const destinations: { transactions?: string } = { transactions: transactions().url };

/**
 * Catat penjualan baru (route `admin.sales`, `/admin/penjualan/baru`, local
 * development preview only), following Admin · Catat Penjualan Baru.png: four
 * numbered cards (Pembeli, Bibit yang dibeli, Penerimaan, Pembayaran & status
 * pesanan) and the Ringkasan card. Below `lg` it is the mobile task screen
 * (Admin Mobile · Catat Penjualan.png): back header, no bottom navigation, a
 * sticky total / submit bar. Local React state only; nothing is saved.
 */
export default function SalesCreate() {
    return (
        <>
            <Head title="Catat penjualan baru" />
            {destinations.transactions ? <AdminMobileTaskHeader title="Catat penjualan" backHref={destinations.transactions} backLabel="Kembali ke Riwayat transaksi" /> : null}
            <AdminPageHeader
                eyebrow={
                    <nav aria-label="Breadcrumb">
                        Buku kas usaha /{' '}
                        {destinations.transactions ? (
                            <Link href={destinations.transactions} className="rounded-thumb focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest">Riwayat transaksi</Link>
                        ) : (
                            'Riwayat transaksi'
                        )}
                    </nav>
                }
                title="Catat penjualan baru"
                description="Isi setelah harga disepakati di WhatsApp atau saat pembeli datang ke kebun."
            />
            <SaleForm cancelHref={destinations.transactions} />
        </>
    );
}

SalesCreate.layout = (page: ReactNode) => <AdminLayout mobileNavigation={false}>{page}</AdminLayout>;
