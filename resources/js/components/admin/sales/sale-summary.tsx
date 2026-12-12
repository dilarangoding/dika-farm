import { AdminCard } from '@/components/admin/admin-card';
import { AdminMobileActionBar } from '@/components/admin/admin-mobile-header';
import { saleSubtotal } from '@/components/admin/sales/sale-content';
import type {
    SaleFormItem,
    SaleFormMode,
    SaleProductOption,
} from '@/components/admin/transactions/transaction-types';
import { LinkAction } from '@/components/public/link-action';
import { Button } from '@/components/ui/button';
import { formatRupiah } from '@/lib/currency';

const submitLabels: Record<SaleFormMode, string> = {
    create: 'Simpan transaksi',
    edit: 'Simpan perubahan',
    correct: 'Simpan koreksi',
};

/**
 * Display figures of the summary. They are arithmetic previews of what was
 * typed; the server computes and stores every total and status.
 */
export type SaleSummaryFigures = {
    total: number;
    /** Amount received so far; `undefined` hides the received / outstanding lines. */
    paid?: number;
    /** Label of the received line ("Sudah dibayar (DP)" / "Sudah dibayar"). */
    paidLabel?: string;
};

/**
 * "Ringkasan" card (360 px, from `lg`): item lines, delivery charge, total, a
 * Harvest box with the received amount and the outstanding balance (when
 * `paid` is known), the submit button and "Batal".
 */
export function SaleSummary({
    items,
    products,
    deliveryCharge,
    figures,
    mode,
    processing,
    cancelHref,
}: {
    items: readonly SaleFormItem[];
    products: readonly SaleProductOption[];
    deliveryCharge: number;
    figures: SaleSummaryFigures;
    mode: SaleFormMode;
    processing: boolean;
    cancelHref?: string;
}) {
    return (
        <AdminCard
            aria-labelledby="sale-summary-title"
            className="hidden w-full shrink-0 lg:block lg:w-90"
        >
            <h2 id="sale-summary-title" className="text-h3 text-content">
                Ringkasan
            </h2>
            <ul className="mt-3 flex flex-col gap-2 border-b border-line pb-4 text-body text-content-muted">
                {items.map((item) => (
                    <li key={item.key} className="flex justify-between gap-3">
                        <span>
                            {products.find(
                                (product) =>
                                    String(product.id) === item.product_id,
                            )?.name ?? 'Bibit belum dipilih'}{' '}
                            ×{' '}
                            {Number.isFinite(item.quantity)
                                ? item.quantity.toLocaleString('id-ID')
                                : 0}
                        </span>
                        <span>{formatRupiah(saleSubtotal(item))}</span>
                    </li>
                ))}
                <li className="flex justify-between gap-3">
                    <span>Ongkos kirim</span>
                    <span>{formatRupiah(deliveryCharge)}</span>
                </li>
            </ul>
            <p className="mt-4 flex items-center justify-between gap-3">
                <span className="text-label text-content">Total</span>
                <span className="text-h1 text-forest">
                    {formatRupiah(figures.total)}
                </span>
            </p>
            {figures.paid !== undefined && figures.total > figures.paid ? (
                <dl className="mt-4 flex flex-col gap-1 rounded-control bg-harvest-light p-4 text-body text-harvest-ink">
                    {figures.paid > 0 ? (
                        <div className="flex justify-between">
                            <dt>{figures.paidLabel ?? 'Sudah dibayar'}</dt>
                            <dd>{formatRupiah(figures.paid)}</dd>
                        </div>
                    ) : null}
                    <div className="flex justify-between font-semibold">
                        <dt>Sisa tagihan</dt>
                        <dd>
                            {formatRupiah(
                                Math.max(0, figures.total - figures.paid),
                            )}
                        </dd>
                    </div>
                </dl>
            ) : null}
            <Button type="submit" className="mt-4 w-full" disabled={processing}>
                {submitLabels[mode]}
            </Button>
            <div className="mt-2 flex justify-center">
                <LinkAction href={cancelHref} variant="link" className="h-12">
                    Batal
                </LinkAction>
            </div>
            {mode === 'create' ? (
                <p className="mt-2 text-center text-caption text-content-muted">
                    Transaksi masih bisa diubah dari Riwayat transaksi.
                </p>
            ) : null}
        </AdminCard>
    );
}

/**
 * Mobile summary and submit bar (below `lg`): sticks to the viewport bottom in
 * place of the bottom navigation.
 */
export function SaleMobileBar({
    figures,
    mode,
    processing,
}: {
    figures: SaleSummaryFigures;
    mode: SaleFormMode;
    processing: boolean;
}) {
    return (
        <AdminMobileActionBar>
            <dl className="flex flex-col gap-0.5">
                <div className="flex items-baseline justify-between gap-3">
                    <dt className="text-body text-content-muted">Total</dt>
                    <dd className="text-h3 text-content">
                        {formatRupiah(figures.total)}
                    </dd>
                </div>
                {figures.paid !== undefined && figures.total > figures.paid ? (
                    <div className="flex items-baseline justify-between gap-3">
                        <dt className="text-caption text-content-muted">
                            Sisa tagihan
                        </dt>
                        <dd className="text-label text-harvest-ink">
                            {formatRupiah(
                                Math.max(0, figures.total - figures.paid),
                            )}
                        </dd>
                    </div>
                ) : null}
            </dl>
            <Button type="submit" className="mt-3 w-full" disabled={processing}>
                {submitLabels[mode]}
            </Button>
        </AdminMobileActionBar>
    );
}
