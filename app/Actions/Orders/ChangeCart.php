<?php

namespace App\Actions\Orders;

use App\Models\BusinessSettings;
use App\Models\CartItem;
use App\Models\Customer;
use App\Models\Product;
use App\Support\OnlinePurchase;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

/**
 * Every change to a cart locks the buyer's row first, as checkout does, so a cart can never
 * change halfway through placing an order.
 */
class ChangeCart
{
    /**
     * Adds on top of what is already in the cart, and only if the result can be bought.
     *
     * @throws ValidationException
     */
    public function add(Customer $customer, Product $product, int $quantity): void
    {
        DB::transaction(function () use ($customer, $product, $quantity): void {
            $this->lock($customer);

            $item = $customer->cartItems()->where('product_id', $product->id)->first();
            $held = $item->quantity ?? 0;
            $problem = OnlinePurchase::problem($product->refresh(), $held + $quantity, BusinessSettings::current());

            if ($problem !== null) {
                throw ValidationException::withMessages([
                    'quantity' => $held > 0 ? $problem.' Di keranjang sudah ada '.number_format($held, 0, ',', '.').'.' : $problem,
                ]);
            }

            CartItem::query()->updateOrCreate(
                ['customer_id' => $customer->id, 'product_id' => $product->id],
                ['quantity' => $held + $quantity],
            );
        });
    }

    /**
     * Sets quantities of items already in the cart. A quantity that cannot be bought is kept
     * and flagged in the cart, so it can be lowered step by step; checkout refuses it.
     *
     * @param  array<string, int>  $quantities  by product slug
     */
    public function update(Customer $customer, array $quantities): void
    {
        DB::transaction(function () use ($customer, $quantities): void {
            $this->lock($customer);

            foreach ($customer->cartItems()->with('product')->get() as $item) {
                if (isset($quantities[$item->product->slug])) {
                    $item->update(['quantity' => $quantities[$item->product->slug]]);
                }
            }
        });
    }

    public function remove(Customer $customer, Product $product): void
    {
        DB::transaction(function () use ($customer, $product): void {
            $this->lock($customer);
            $customer->cartItems()->where('product_id', $product->id)->delete();
        });
    }

    private function lock(Customer $customer): void
    {
        Customer::query()->whereKey($customer->id)->lockForUpdate()->firstOrFail();
    }
}
