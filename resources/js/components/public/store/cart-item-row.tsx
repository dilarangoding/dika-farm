import { samplePhoto } from '@/components/public/placeholder-photo';
import { Button } from '@/components/ui/button';
import { QuantityStepper } from '@/components/ui/quantity-stepper';
import { formatRupiah } from '@/lib/currency';
import type { CartItem } from '@/types/store';

export function CartItemRow({
    item,
    onQuantityChange,
}: {
    item: CartItem;
    onQuantityChange: (quantity: number) => void;
}) {
    const isShort = item.quantity > item.stock;

    return (
        <li className="grid grid-cols-[4rem_minmax(0,1fr)] gap-x-3 gap-y-2 border-b border-line py-4 first:pt-0 last:border-b-0 last:pb-0 sm:grid-cols-[5rem_minmax(0,1fr)_auto] sm:gap-x-4">
            <img
                src={samplePhoto}
                alt=""
                className="aspect-square w-full rounded-control object-cover"
            />
            <div className="flex min-w-0 flex-col items-start gap-1">
                <p className="text-label text-content">{item.name}</p>
                <p className="text-caption text-content-muted">
                    {formatRupiah(item.price)} / {item.unit}
                </p>
                {isShort ? (
                    <p className="text-caption text-error">
                        Stok tinggal {item.stock.toLocaleString('id-ID')}.
                        Kurangi jumlahnya.
                    </p>
                ) : null}
                <QuantityStepper
                    className="mt-1 w-44 max-w-full"
                    aria-label={`Jumlah ${item.name}`}
                    aria-invalid={isShort}
                    value={item.quantity}
                    onChange={onQuantityChange}
                    min={1}
                    // An over-stock quantity must still be reducible one by one.
                    max={Math.max(item.stock, item.quantity)}
                />
            </div>
            <div className="col-start-2 flex items-center justify-between gap-2 sm:col-start-3 sm:flex-col sm:items-end sm:justify-start">
                <p className="text-label text-content">
                    {formatRupiah(item.price * (item.quantity || 0))}
                </p>
                <Button
                    variant="link"
                    className="h-11 text-error"
                    aria-label={`Hapus ${item.name}`}
                    disabled
                >
                    Hapus
                </Button>
            </div>
        </li>
    );
}
