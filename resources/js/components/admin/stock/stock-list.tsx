import { AdminTable, AdminTd, AdminTh } from '@/components/admin/admin-table';
import { availabilityLabels } from '@/components/public/product-presentation';
import { StatusBadge } from '@/components/shared/status-badge';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import type { StockItem } from '@/types/store';

type StockListProps = {
    items: readonly StockItem[];
    onAdjust: (item: StockItem) => void;
    onHistory: (item: StockItem) => void;
};

function StockAmount({ stock }: { stock: number }) {
    return (
        <span
            className={cn(
                'text-label',
                stock <= 0 ? 'text-error' : 'text-content',
            )}
        >
            {stock.toLocaleString('id-ID')}
        </span>
    );
}

function weightLabel(item: StockItem): string {
    return item.weightGrams === null
        ? '—'
        : `${item.weightGrams.toLocaleString('id-ID')} g`;
}

function StockActions({
    item,
    onAdjust,
    onHistory,
}: { item: StockItem } & Omit<StockListProps, 'items'>) {
    return (
        <div className="flex justify-end gap-4">
            <Button
                variant="link"
                className="h-11"
                aria-haspopup="dialog"
                aria-label={`Atur stok ${item.name}`}
                onClick={() => onAdjust(item)}
            >
                Atur stok
            </Button>
            <Button
                variant="link"
                className="h-11"
                aria-haspopup="dialog"
                aria-label={`Riwayat stok ${item.name}`}
                onClick={() => onHistory(item)}
            >
                Riwayat
            </Button>
        </div>
    );
}

export function StockTable({ items, ...actions }: StockListProps) {
    return (
        <AdminTable aria-label="Stok bibit">
            <thead>
                <tr>
                    <AdminTh>Bibit</AdminTh>
                    <AdminTh align="right">Stok</AdminTh>
                    <AdminTh>Ketersediaan</AdminTh>
                    <AdminTh>Berat</AdminTh>
                    <AdminTh>
                        <span className="sr-only">Aksi</span>
                    </AdminTh>
                </tr>
            </thead>
            <tbody>
                {items.map((item) => (
                    <tr key={item.slug}>
                        <AdminTd className="text-label">{item.name}</AdminTd>
                        <AdminTd align="right">
                            <StockAmount stock={item.stock} />
                        </AdminTd>
                        <AdminTd>
                            <StatusBadge
                                domain="availability"
                                status={availabilityLabels[item.availability]}
                            />
                        </AdminTd>
                        <AdminTd className="whitespace-nowrap text-content-muted">
                            {weightLabel(item)}
                        </AdminTd>
                        <AdminTd className="pr-0">
                            <StockActions item={item} {...actions} />
                        </AdminTd>
                    </tr>
                ))}
            </tbody>
        </AdminTable>
    );
}

export function StockCards({ items, ...actions }: StockListProps) {
    return (
        <ul className="flex flex-col gap-3">
            {items.map((item) => (
                <li
                    key={item.slug}
                    className="rounded-card border border-line bg-surface p-4"
                >
                    <div className="flex items-baseline justify-between gap-3">
                        <p className="text-label text-content">{item.name}</p>
                        <StockAmount stock={item.stock} />
                    </div>
                    <p className="mt-1 text-caption text-content-muted">
                        Berat {weightLabel(item)}
                    </p>
                    <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                        <StatusBadge
                            domain="availability"
                            status={availabilityLabels[item.availability]}
                        />
                        <StockActions item={item} {...actions} />
                    </div>
                </li>
            ))}
        </ul>
    );
}
