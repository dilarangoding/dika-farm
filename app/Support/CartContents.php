<?php

namespace App\Support;

use App\Models\BusinessSettings;
use App\Models\CartItem;
use App\Models\Customer;

/** The buyer's cart as the cart and checkout pages show it, priced from the current products. */
final class CartContents
{
    /**
     * @return array{items: list<array<string, mixed>>, rules: array{min: int, max: int|null, step: int}, hasProblem: bool}
     */
    public static function for(Customer $customer): array
    {
        $rules = BusinessSettings::current();

        $items = $customer->cartItems()->with('product.images')->get()->map(fn (CartItem $item) => [
            'slug' => $item->product->slug,
            'name' => $item->product->name,
            'unit' => $item->product->unit,
            'price' => $item->product->base_price,
            'quantity' => $item->quantity,
            'stock' => max(0, $item->product->stock),
            'imageUrl' => MediaStorage::url($item->product->images->first()?->path),
            'problem' => OnlinePurchase::problem($item->product, $item->quantity, $rules),
        ])->values()->all();

        return [
            'items' => array_values($items),
            'rules' => $rules->orderQuantityRules(),
            'hasProblem' => array_filter(array_column($items, 'problem')) !== [],
        ];
    }
}
