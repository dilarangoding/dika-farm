<?php

namespace App\Actions\Finance;

use App\Models\Product;
use Illuminate\Validation\ValidationException;

/**
 * Builds sale lines with server-computed line totals and product snapshots.
 * Totals are never taken from the client.
 */
final class TransactionLines
{
    public const MAX_AMOUNT = 9_999_999_999_999;

    /**
     * @param  list<array{product_id: int|string, quantity: int|string, unit_price: int|string}>  $items
     * @param  array<int, array{name: string, unit: string}>  $keepSnapshots  existing snapshots by product id, preserved on edit/correction
     * @return array{rows: list<array<string, int|string>>, items_total: int}
     *
     * @throws ValidationException
     */
    public static function build(array $items, array $keepSnapshots = []): array
    {
        $products = Product::query()->whereIn('id', array_column($items, 'product_id'))->get()->keyBy('id');
        $rows = [];
        $itemsTotal = 0;

        foreach (array_values($items) as $index => $item) {
            $product = $products->get((int) $item['product_id']);

            if ($product === null) {
                throw ValidationException::withMessages(["items.$index.product_id" => 'Bibit tidak ditemukan.']);
            }

            $quantity = (int) $item['quantity'];
            $unitPrice = (int) $item['unit_price'];
            $lineTotal = $quantity * $unitPrice;

            if ($quantity < 1 || $unitPrice < 1 || $lineTotal > self::MAX_AMOUNT) {
                throw ValidationException::withMessages(["items.$index.unit_price" => 'Jumlah atau harga di luar batas yang diizinkan.']);
            }

            $snapshot = $keepSnapshots[$product->id] ?? ['name' => $product->name, 'unit' => $product->unit];

            $rows[] = [
                'product_id' => $product->id,
                'product_name' => $snapshot['name'],
                'unit' => $snapshot['unit'],
                'quantity' => $quantity,
                'unit_price' => $unitPrice,
                'line_total' => $lineTotal,
                'position' => $index + 1,
            ];
            $itemsTotal += $lineTotal;
        }

        return ['rows' => $rows, 'items_total' => $itemsTotal];
    }

    /**
     * @throws ValidationException
     */
    public static function assertTotalWithinLimit(int $itemsTotal, int $deliveryCharge): int
    {
        $total = $itemsTotal + $deliveryCharge;

        if ($total > self::MAX_AMOUNT) {
            throw ValidationException::withMessages(['delivery_charge' => 'Total transaksi melebihi batas yang diizinkan.']);
        }

        return $total;
    }
}
