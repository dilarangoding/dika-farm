import { Funnel } from 'lucide-react';
import { statusFilterOptions } from '@/components/public/catalog/catalog-content';
import type { StatusFilter } from '@/components/public/catalog/catalog-content';
import { ProductCard } from '@/components/public/product-card';
import { toProductCardProps } from '@/components/public/product-presentation';
import { Select } from '@/components/ui/select';
import type { ProductCardData } from '@/types/domain';

/**
 * Result count, "Status" filter and the 6-column product grid (190 px cards,
 * 12 px gaps in the 1200 px container). Each card links to its product detail. The empty result is a provisional
 * one-line message (no design exists for it). No pagination: the final has none.
 */
export function CatalogResults({
    products,
    status,
    onStatusChange,
}: {
    products: readonly ProductCardData[];
    status: StatusFilter;
    onStatusChange: (value: StatusFilter) => void;
}) {
    return (
        <section aria-label="Daftar bibit" className="layout-container pt-5">
            <div className="flex items-center justify-between gap-4">
                <p
                    aria-live="polite"
                    className="text-caption text-content-muted"
                >
                    {products.length} bibit ditemukan
                </p>
                <Select
                    aria-label="Filter status ketersediaan"
                    options={statusFilterOptions}
                    value={status}
                    onValueChange={(value) =>
                        onStatusChange(value as StatusFilter)
                    }
                    showChevron={false}
                    icon={
                        <span className="flex items-center gap-2">
                            <Funnel aria-hidden="true" className="size-5" />
                            <span>Status:</span>
                        </span>
                    }
                    className="h-9 w-auto gap-1 rounded-full text-label"
                />
            </div>
            {products.length > 0 ? (
                <ul className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-4 lg:grid-cols-6">
                    {products.map((product) => (
                        <li key={product.id} className="flex">
                            <ProductCard
                                className="flex-1"
                                {...toProductCardProps(product)}
                            />
                        </li>
                    ))}
                </ul>
            ) : (
                <p className="mt-4 rounded-card border border-line p-6 text-body text-content-muted">
                    Tidak ada bibit yang cocok dengan pencarian atau filter ini.
                </p>
            )}
        </section>
    );
}
