import { AdminCard } from '@/components/admin/admin-card';
import { stockAttentionNotes } from '@/components/admin/dashboard/dashboard-types';
import type {
    DashboardStockItem,
    DashboardTopProduct,
} from '@/components/admin/dashboard/dashboard-types';
import { LinkAction } from '@/components/public/link-action';
import { availabilityLabels } from '@/components/public/product-presentation';
import { StatusBadge } from '@/components/shared/status-badge';
import { cn } from '@/lib/utils';

/** "Bibit terlaris bulan ini": ranked quantities with horizontal bars (decorative; the numbers carry the data). */
export function TopSeedlingsCard({
    products,
}: {
    products: readonly DashboardTopProduct[];
}) {
    const largest = Math.max(1, ...products.map((item) => item.quantity));

    return (
        <AdminCard aria-labelledby="top-seedlings-title">
            <h2 id="top-seedlings-title" className="text-h3 text-content">
                Bibit terlaris bulan ini
            </h2>
            <p className="mt-1 text-caption text-content-muted">
                Jumlah polybag terjual
            </p>
            {products.length > 0 ? (
                <ol className="mt-4 flex flex-col gap-3">
                    {products.map((item, index) => (
                        <li key={item.name}>
                            <div className="flex justify-between text-label text-content">
                                <span>
                                    {index + 1} {item.name}
                                </span>
                                <span>
                                    {item.quantity.toLocaleString('id-ID')}
                                </span>
                            </div>
                            <div
                                aria-hidden="true"
                                className="mt-1.5 h-2 rounded-full bg-surface-soft"
                            >
                                <div
                                    className={cn(
                                        'h-full rounded-full',
                                        index === 0 ? 'bg-forest' : 'bg-leaf',
                                    )}
                                    style={{
                                        width: `${(item.quantity / largest) * 100}%`,
                                    }}
                                />
                            </div>
                        </li>
                    ))}
                </ol>
            ) : (
                <p className="mt-4 text-body text-content-muted">
                    Belum ada penjualan bulan ini.
                </p>
            )}
        </AdminCard>
    );
}

/** "Stok perlu perhatian": availability alerts with the shared StatusBadge. */
export function StockAttentionCard({
    items,
    catalogHref,
}: {
    items: readonly DashboardStockItem[];
    catalogHref?: string;
}) {
    return (
        <AdminCard aria-labelledby="stock-title">
            <h2 id="stock-title" className="text-h3 text-content">
                Stok perlu perhatian
            </h2>
            <p className="mt-1 text-caption text-content-muted">
                Bibit berstatus Terbatas atau Habis di website
            </p>
            {items.length > 0 ? (
                <ul className="mt-4 border-t border-line">
                    {items.map((item) => (
                        <li
                            key={item.id}
                            className="flex items-center justify-between gap-3 border-b border-line py-3 last:border-b-0"
                        >
                            <div>
                                <p className="text-label text-content">
                                    {item.name}
                                </p>
                                {item.availability === 'terbatas' ||
                                item.availability === 'habis' ? (
                                    <p className="text-caption text-content-muted">
                                        {stockAttentionNotes[item.availability]}
                                    </p>
                                ) : null}
                            </div>
                            <StatusBadge
                                domain="availability"
                                status={availabilityLabels[item.availability]}
                            />
                        </li>
                    ))}
                </ul>
            ) : (
                <p className="mt-4 border-t border-line pt-4 text-body text-content-muted">
                    Semua bibit aktif tersedia.
                </p>
            )}
            <LinkAction
                href={catalogHref}
                variant="link"
                className="mt-1 h-auto"
            >
                Ubah status di Katalog bibit →
            </LinkAction>
        </AdminCard>
    );
}
