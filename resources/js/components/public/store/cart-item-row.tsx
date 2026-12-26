import { samplePhoto } from '@/components/public/placeholder-photo';
import { Button } from '@/components/ui/button';
import { QuantityStepper } from '@/components/ui/quantity-stepper';
import { formatRupiah } from '@/lib/currency';
import type { OrderQuantityRules } from '@/types/domain';
import type { CartItem } from '@/types/store';

export function CartItemRow({
    item,
    quantity,
    rules,
    removing,
    onQuantityChange,
    onQuantityBlur,
    onRemove,
}: {
    item: CartItem;
    /** What the buyer has typed; `NaN` while the field is empty. */
    quantity: number;
    rules: OrderQuantityRules;
    removing: boolean;
    onQuantityChange: (quantity: number) => void;
    onQuantityBlur: () => void;
    onRemove: () => void;
}) {
    const available = Math.min(item.stock, rules.max ?? item.stock);

    return (
        <li className="grid grid-cols-[4rem_minmax(0,1fr)] gap-x-3 gap-y-2 border-b border-line py-4 first:pt-0 last:border-b-0 last:pb-0 sm:grid-cols-[5rem_minmax(0,1fr)_auto] sm:gap-x-4">
            <img
                src={item.imageUrl ?? samplePhoto}
                alt=""
                className="aspect-square w-full rounded-control object-cover"
            />
            <div className="flex min-w-0 flex-col items-start gap-1">
                <p className="text-label text-content">{item.name}</p>
                <p className="text-caption text-content-muted">
                    {formatRupiah(item.price)} / {item.unit}
                </p>
                {item.problem ? (
                    <p className="text-caption text-error">{item.problem}</p>
                ) : null}
                <QuantityStepper
                    className="mt-1 w-44 max-w-full"
                    aria-label={`Jumlah ${item.name}`}
                    aria-invalid={item.problem !== null}
                    value={quantity}
                    onChange={onQuantityChange}
                    onBlur={onQuantityBlur}
                    min={rules.min}
                    // An over-stock quantity must still be reducible step by step.
                    max={Math.max(available, item.quantity, rules.min)}
                    step={rules.step}
                />
            </div>
            <div className="col-start-2 flex items-center justify-between gap-2 sm:col-start-3 sm:flex-col sm:items-end sm:justify-start">
                <p className="text-label text-content">
                    {formatRupiah(item.price * (quantity || 0))}
                </p>
                <Button
                    variant="link"
                    className="h-11 text-error"
                    aria-label={`Hapus ${item.name}`}
                    disabled={removing}
                    onClick={onRemove}
                >
                    Hapus
                </Button>
            </div>
        </li>
    );
}
