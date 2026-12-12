import { Head, Link } from '@inertiajs/react';
import type { ReactNode } from 'react';
import { AdminMobileTaskHeader } from '@/components/admin/admin-mobile-header';
import { AdminPageHeader } from '@/components/admin/admin-page-header';
import { SaleForm } from '@/components/admin/sales/sale-form';
import type { SaleProductOption } from '@/components/admin/transactions/transaction-types';
import { AdminLayout } from '@/layouts/admin-layout';
import { transactions } from '@/routes/admin';
import type { IsoDate } from '@/types/domain';

/**
 * Catat penjualan baru (route `admin.sales`), following Admin · Catat
 * Penjualan Baru.png: four numbered cards (Pembeli, Bibit yang dibeli,
 * Penerimaan, Pembayaran & status pesanan) and the Ringkasan card. Below `lg`
 * it is the mobile task screen (Admin Mobile · Catat Penjualan.png): back
 * header, no bottom navigation, a sticky total / submit bar. The form starts
 * empty; the server validates, computes totals and redirects to the detail.
 */
export default function SalesCreate({
    products,
    today,
}: {
    products: SaleProductOption[];
    today: IsoDate;
}) {
    const backHref = transactions().url;

    return (
        <>
            <Head title="Catat penjualan baru" />
            <AdminMobileTaskHeader
                title="Catat penjualan"
                backHref={backHref}
                backLabel="Kembali ke Riwayat transaksi"
            />
            <AdminPageHeader
                eyebrow={
                    <nav aria-label="Breadcrumb">
                        Buku kas usaha /{' '}
                        <Link
                            href={backHref}
                            className="rounded-thumb focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
                        >
                            Riwayat transaksi
                        </Link>
                    </nav>
                }
                title="Catat penjualan baru"
                description="Isi setelah harga disepakati di WhatsApp atau saat pembeli datang ke kebun."
            />
            <SaleForm
                mode="create"
                products={products}
                today={today}
                cancelHref={backHref}
            />
        </>
    );
}

SalesCreate.layout = (page: ReactNode) => (
    <AdminLayout mobileNavigation={false}>{page}</AdminLayout>
);
