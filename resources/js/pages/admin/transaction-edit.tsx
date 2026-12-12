import { Head, Link } from '@inertiajs/react';
import type { ReactNode } from 'react';
import { show } from '@/actions/App/Http/Controllers/Admin/TransactionController';
import { AdminMobileTaskHeader } from '@/components/admin/admin-mobile-header';
import { AdminPageHeader } from '@/components/admin/admin-page-header';
import { formatIsoMedium } from '@/components/admin/transactions/transaction-format';
import { SaleForm } from '@/components/admin/sales/sale-form';
import type {
    SaleFormMode,
    SaleProductOption,
    TransactionDetail,
} from '@/components/admin/transactions/transaction-types';
import { AdminLayout } from '@/layouts/admin-layout';
import type { IsoDate } from '@/types/domain';

/**
 * Ubah transaksi (route `admin.transactions.edit`). No design reference: it
 * reuses the sale form. `edit` (no active payments) changes everything;
 * `correct` (payments exist) only the date, delivery charge and lines, with a
 * required reason.
 */
export default function TransactionEdit({
    transaction,
    products,
    mode,
    today,
}: {
    transaction: TransactionDetail;
    products: SaleProductOption[];
    mode: Exclude<SaleFormMode, 'create'>;
    today: IsoDate;
}) {
    const backHref = show.url(transaction.id);
    const title = mode === 'correct' ? 'Koreksi transaksi' : 'Ubah transaksi';

    return (
        <>
            <Head title={`${title} ${transaction.buyer}`} />
            <AdminMobileTaskHeader
                title={title}
                backHref={backHref}
                backLabel="Kembali ke detail transaksi"
            />
            <AdminPageHeader
                eyebrow={
                    <nav aria-label="Breadcrumb">
                        Buku kas usaha /{' '}
                        <Link
                            href={backHref}
                            className="rounded-thumb focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
                        >
                            {transaction.buyer}
                        </Link>
                    </nav>
                }
                title={title}
                description={`${transaction.buyer} · transaksi ${formatIsoMedium(transaction.date)}`}
            />
            <SaleForm
                mode={mode}
                products={products}
                today={today}
                transaction={transaction}
                cancelHref={backHref}
            />
        </>
    );
}

TransactionEdit.layout = (page: ReactNode) => (
    <AdminLayout mobileNavigation={false}>{page}</AdminLayout>
);
