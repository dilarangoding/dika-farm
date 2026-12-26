import { Link, useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';
import { Button } from '@/components/ui/button';
import { buttonClassName } from '@/components/ui/button-styles';
import { Callout } from '@/components/ui/callout';
import { QuantityStepper } from '@/components/ui/quantity-stepper';
import { cart } from '@/routes';
import { store } from '@/routes/cart';
import type { OrderQuantityRules, ProductDetailData } from '@/types/domain';

function isSoldOut(product: ProductDetailData, stock: number): boolean {
    return product.availability === 'habis' || stock < 1;
}

/** Whether a buyer can put this product in the cart at all; the server checks again. */
export function isOrderableOnline(
    product: ProductDetailData,
    stock: number,
    rules: OrderQuantityRules,
): boolean {
    return (
        (product.availability === 'tersedia' ||
            product.availability === 'terbatas') &&
        product.price > 0 &&
        stock >= rules.min
    );
}

function stockText(
    product: ProductDetailData,
    stock: number,
    rules: OrderQuantityRules,
): string {
    if (isSoldOut(product, stock)) {
        return 'Stok habis.';
    }

    const text = `Stok ${stock.toLocaleString('id-ID')} ${product.unit}`;

    return stock < rules.min
        ? `${text}. Minimal pesanan ${rules.min.toLocaleString('id-ID')}.`
        : text;
}

/** Stock line, quantity and cart button. A guest is sent to the login and back. */
export function AddToCart({
    product,
    stock,
    rules,
}: {
    product: ProductDetailData;
    stock: number;
    rules: OrderQuantityRules;
}) {
    const form = useForm({ product_id: product.id, quantity: rules.min });
    const isOrderable = isOrderableOnline(product, stock, rules);
    const error = form.errors.quantity ?? form.errors.product_id;

    const submit = (event: FormEvent) => {
        event.preventDefault();
        form.post(store().url, { preserveScroll: true });
    };

    return (
        <form onSubmit={submit} noValidate className="flex flex-col gap-3">
            <p className="text-caption text-content-muted">
                {stockText(product, stock, rules)}
            </p>
            {isOrderable ? (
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
                        aria-invalid={Boolean(error)}
                        aria-describedby={
                            error ? 'cart-quantity-error' : undefined
                        }
                        value={form.data.quantity}
                        onChange={(quantity) =>
                            form.setData('quantity', quantity)
                        }
                        min={rules.min}
                        max={Math.min(stock, rules.max ?? stock)}
                        step={rules.step}
                    />
                </div>
            ) : null}
            {error ? (
                <p
                    id="cart-quantity-error"
                    role="alert"
                    className="text-caption text-error"
                >
                    {error}
                </p>
            ) : null}
            <Button
                type="submit"
                className="w-full"
                disabled={
                    !isOrderable ||
                    form.processing ||
                    !Number.isInteger(form.data.quantity)
                }
            >
                {isSoldOut(product, stock)
                    ? 'Stok habis'
                    : 'Tambah ke keranjang'}
            </Button>
            {form.recentlySuccessful ? (
                <Callout
                    role="status"
                    showIcon
                    title="Ditambahkan ke keranjang."
                >
                    <Link
                        href={cart().url}
                        className={buttonClassName('link', 'h-11')}
                    >
                        Lihat keranjang
                    </Link>
                </Callout>
            ) : null}
        </form>
    );
}
