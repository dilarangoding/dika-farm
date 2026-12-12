import { AdminCard } from '@/components/admin/admin-card';
import { stockAttention, topSeedlings } from '@/components/admin/dashboard/dashboard-content';
import { LinkAction } from '@/components/public/link-action';
import { StatusBadge } from '@/components/shared/status-badge';
import { cn } from '@/lib/utils';

/** "Bibit terlaris bulan ini": ranked quantities with horizontal bars (decorative; the numbers carry the data). */
export function TopSeedlingsCard() {
    return (
        <AdminCard aria-labelledby="top-seedlings-title">
            <h2 id="top-seedlings-title" className="text-h3 text-content">Bibit terlaris bulan ini</h2>
            <p className="mt-1 text-caption text-content-muted">Jumlah polybag terjual</p>
            <ol className="mt-4 flex flex-col gap-3">
                {topSeedlings.map((item, index) => (
                    <li key={item.name}>
                        <div className="flex justify-between text-label text-content">
                            <span>{index + 1} {item.name}</span>
                            <span>{item.quantity.toLocaleString('id-ID')}</span>
                        </div>
                        <div aria-hidden="true" className="mt-1.5 h-2 rounded-full bg-surface-soft">
                            <div className={cn('h-full rounded-full', index === 0 ? 'bg-forest' : 'bg-leaf')} style={{ width: `${item.bar}%` }} />
                        </div>
                    </li>
                ))}
            </ol>
        </AdminCard>
    );
}

/** "Stok perlu perhatian": availability alerts with the shared StatusBadge; the catalog link is unavailable until that module exists. */
export function StockAttentionCard({ catalogHref }: { catalogHref?: string }) {
    return (
        <AdminCard aria-labelledby="stock-title">
            <h2 id="stock-title" className="text-h3 text-content">Stok perlu perhatian</h2>
            <p className="mt-1 text-caption text-content-muted">Bibit berstatus Terbatas atau Habis di website</p>
            <ul className="mt-4 border-t border-line">
                {stockAttention.map((item) => (
                    <li key={item.name} className="flex items-center justify-between gap-3 border-b border-line py-3 last:border-b-0">
                        <div>
                            <p className="text-label text-content">{item.name}</p>
                            <p className="text-caption text-content-muted">{item.note}</p>
                        </div>
                        <StatusBadge domain="availability" status={item.status} />
                    </li>
                ))}
            </ul>
            <LinkAction href={catalogHref} variant="link" className="mt-1 h-auto">Ubah status di Katalog bibit →</LinkAction>
        </AdminCard>
    );
}
