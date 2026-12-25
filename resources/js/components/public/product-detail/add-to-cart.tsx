import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { QuantityStepper } from '@/components/ui/quantity-stepper';
import type { OrderQuantityRules, ProductDetailData } from '@/types/domain';

const defaultRules: OrderQuantityRules = { min: 1, max: null, step: 1 };

function stockText(
    product: ProductDetailData,
    stock: number | undefined,
): string {
    if (stock === undefined) {
        return 'Stok belum tercatat.';
    }

    if (stock === 0) {
        return 'Stok habis.';
    }

    const amount = `Stok ${stock.toLocaleString('id-ID')} ${product.unit}`;

    return product.availability === 'terbatas'
        ? `${amount}. Konfirmasi dulu untuk jumlah besar.`
        : amount;
}

/**
 * Stock line, quantity and cart button. The button stays disabled until the
 * cart backend exists; `stock` is absent until products record one.
 */
export function AddToCart({
    product,
    stock,
    rules = defaultRules,
}: {
    product: ProductDetailData;
    stock?: number;
    rules?: OrderQuantityRules;
}) {
    const [quantity, setQuantity] = useState(rules.min);
    const isOrderable =
        product.availability === 'tersedia' ||
        product.availability === 'terbatas';
    const isOutOfStock = stock === 0;
    const limits = [rules.max, stock].filter(
        (limit) => typeof limit === 'number',
    );

    return (
        <>
            <p className="text-caption text-content-muted">
                {stockText(product, stock)}
            </p>
            {isOrderable && !isOutOfStock ? (
                <div>
                    <p
                        id="cart-quantity-label"
                        className="text-label text-content"
                    >
                        Jumlah ({product.unit})
                    </p>
                    <QuantityStepper
                        variant="square"
                        className="mt-2"
                        aria-labelledby="cart-quantity-label"
                        value={quantity}
                        onChange={setQuantity}
                        min={rules.min}
                        max={limits.length > 0 ? Math.min(...limits) : null}
                        step={rules.step}
                    />
                </div>
            ) : null}
            <Button className="w-full" disabled>
                {isOutOfStock ? 'Stok habis' : 'Tambah ke keranjang'}
            </Button>
        </>
    );
}
