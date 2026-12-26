import type { ReactNode } from 'react';
import { StoreCard } from '@/components/public/store/store-card';
import { formatRupiah } from '@/lib/currency';
import type { Rupiah } from '@/types/domain';

export type SummaryRow = { label: string; value: string };

/** Price breakdown of the cart, checkout and order detail. */
export function SummaryCard({
    title,
    rows,
    total,
    children,
}: {
    title: string;
    rows: readonly SummaryRow[];
    /** `null` while the total cannot be known. */
    total?: Rupiah | null;
    children?: ReactNode;
}) {
    return (
        <StoreCard title={title}>
            <dl className="flex flex-col gap-2 text-body">
                {rows.map((row) => (
                    <div key={row.label} className="flex justify-between gap-4">
                        <dt className="text-content-muted">{row.label}</dt>
                        <dd className="text-right text-content">{row.value}</dd>
                    </div>
                ))}
                {total === undefined ? null : (
                    <div className="mt-2 flex justify-between gap-4 border-t border-line pt-3">
                        <dt className="text-label text-content">Total</dt>
                        <dd className="text-h3 text-forest">
                            {total === null ? '—' : formatRupiah(total)}
                        </dd>
                    </div>
                )}
            </dl>
            {children}
        </StoreCard>
    );
}
