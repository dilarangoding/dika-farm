<?php

namespace App\Support;

use App\Models\BusinessSettings;
use App\Models\Product;

/**
 * The one rule for what a buyer may order online, used by the cart and by checkout.
 * Messages are shown to buyers as they are.
 */
final class OnlinePurchase
{
    public static function problem(Product $product, int $quantity, BusinessSettings $rules): ?string
    {
        $min = $rules->order_min_quantity;
        $max = $rules->order_max_quantity;
        $step = $rules->order_quantity_step;

        return match (true) {
            ! $product->isSoldOnline() => 'Tidak bisa dibeli online saat ini. Hapus dari keranjang.',
            $product->stock <= 0 => 'Stok habis. Hapus dari keranjang.',
            $product->stock < $min => 'Stok tinggal '.self::number($product->stock).', di bawah jumlah minimal pesanan. Hapus dari keranjang.',
            $quantity > $product->stock => 'Stok tinggal '.self::number($product->stock).'. Kurangi jumlahnya.',
            $quantity < $min => 'Jumlah minimal '.self::number($min).'.',
            $max !== null && $quantity > $max => 'Jumlah maksimal '.self::number($max).'.',
            $step > 1 && ($quantity - $min) % $step !== 0 => 'Jumlah harus kelipatan '.self::number($step).' (mulai dari '.self::number($min).').',
            default => null,
        };
    }

    private static function number(int $value): string
    {
        return number_format($value, 0, ',', '.');
    }
}
