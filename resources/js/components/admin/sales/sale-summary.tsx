import { AdminCard } from '@/components/admin/admin-card';
import { AdminMobileActionBar } from '@/components/admin/admin-mobile-header';
import { findSampleProduct } from '@/components/public/sample-products';
import { saleSubtotal } from '@/components/admin/sales/sale-content';
import type { SaleItem } from '@/components/admin/sales/sale-content';
import type { PaymentStatus } from '@/components/admin/sample-transactions';
import { LinkAction } from '@/components/public/link-action';
import { Button } from '@/components/ui/button';
import { formatRupiah } from '@/lib/currency';

/**
 * "Ringkasan" card (360 px): item lines, shipping, total, a Harvest box with
 * the received amount and the outstanding balance (shown unless the sale is
 * paid in full), "Simpan transaksi" and "Batal". **Nothing is saved**: the
 * save button is disabled (no persistence, no simulated success) until the
 * backend phase defines the submission. All figures are provisional display
 * arithmetic.
 */
export function SaleSummary({
    items,
    shipping,
    total,
    payment,
    paid,
    cancelHref,
}: {
    items: readonly SaleItem[];
    shipping: number;
    total: number;
    payment: PaymentStatus;
    paid: number;
    cancelHref?: string;
}) {
    return (
        <AdminCard aria-labelledby="sale-summary-title" className="hidden w-full shrink-0 lg:block lg:w-90">
            <h2 id="sale-summary-title" className="text-h3 text-content">Ringkasan</h2>
            <ul className="mt-3 flex flex-col gap-2 border-b border-line pb-4 text-body text-content-muted">
                {items.map((item) => (
                    <li key={item.id} className="flex justify-between gap-3">
                        <span>{findSampleProduct(item.slug)?.name.replace(/^Bibit /, '')} × {item.quantity.toLocaleString('id-ID')}</span>
                        <span>{formatRupiah(saleSubtotal(item))}</span>
                    </li>
                ))}
                <li className="flex justify-between gap-3"><span>Ongkos kirim</span><span>{formatRupiah(shipping)}</span></li>
            </ul>
            <p className="mt-4 flex items-center justify-between gap-3">
                <span className="text-label text-content">Total</span>
                <span className="text-h1 text-forest">{formatRupiah(total)}</span>
            </p>
            {payment !== 'Lunas' ? (
                <dl className="mt-4 flex flex-col gap-1 rounded-control bg-harvest-light p-4 text-body text-harvest-ink">
                    {payment === 'DP' ? (
                        <div className="flex justify-between"><dt>Sudah dibayar (DP)</dt><dd>{formatRupiah(paid)}</dd></div>
                    ) : null}
                    <div className="flex justify-between font-semibold"><dt>Sisa tagihan</dt><dd>{formatRupiah(Math.max(0, total - paid))}</dd></div>
                </dl>
            ) : null}
            <Button className="mt-4 w-full" disabled>Simpan transaksi</Button>
            <div className="mt-2 flex justify-center">
                <LinkAction href={cancelHref} variant="link" className="h-12">Batal</LinkAction>
            </div>
            <p className="mt-2 text-center text-caption text-content-muted">Transaksi masih bisa diubah dari Riwayat transaksi.</p>
        </AdminCard>
    );
}

/**
 * Mobile summary and submit bar of "Catat penjualan" (final: "Total",
 * "Sisa setelah DP", full-width "Simpan transaksi"): sticks to the viewport
 * bottom in place of the bottom navigation. The outstanding line is shown
 * unless the sale is paid in full (it reads "Sisa tagihan" when nothing was
 * paid). **Nothing is saved**: the save button is disabled.
 */
export function SaleMobileBar({ total, payment, paid }: { total: number; payment: PaymentStatus; paid: number }) {
    return (
        <AdminMobileActionBar>
            <dl className="flex flex-col gap-0.5">
                <div className="flex items-baseline justify-between gap-3">
                    <dt className="text-body text-content-muted">Total</dt>
                    <dd className="text-h3 text-content">{formatRupiah(total)}</dd>
                </div>
                {payment !== 'Lunas' ? (
                    <div className="flex items-baseline justify-between gap-3">
                        <dt className="text-caption text-content-muted">{payment === 'DP' ? 'Sisa setelah DP' : 'Sisa tagihan'}</dt>
                        <dd className="text-label text-harvest-ink">{formatRupiah(Math.max(0, total - paid))}</dd>
                    </div>
                ) : null}
            </dl>
            <Button className="mt-3 w-full" disabled>Simpan transaksi</Button>
        </AdminMobileActionBar>
    );
}
