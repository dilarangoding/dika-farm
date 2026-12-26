<?php

namespace App\Actions\Stock;

use App\Enums\StockReason;
use App\Models\Product;
use App\Models\StockMovement;
use App\Models\Transaction;
use App\Models\User;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Support\Facades\DB;

/**
 * The only writer of `products.stock`: every change locks the product and records a movement.
 */
class ApplyStock
{
    /**
     * Locks the products in id order so two writers cannot deadlock. Call it before inserting
     * rows that reference them: their foreign key check takes a shared lock that cannot be
     * upgraded safely afterwards.
     *
     * @param  array<int>  $productIds
     * @return Collection<int, Product>
     */
    public function lock(array $productIds): Collection
    {
        return Product::query()->whereKey($productIds)->orderBy('id')->lockForUpdate()->get();
    }

    /**
     * @param  array<int, int>  $deltas  signed change by product id; zero changes are skipped
     */
    public function execute(
        array $deltas,
        StockReason $reason,
        ?User $actor,
        ?Transaction $transaction = null,
        ?string $note = null,
        ?string $token = null,
    ): void {
        $deltas = array_filter($deltas);

        if ($deltas === []) {
            return;
        }

        DB::transaction(function () use ($deltas, $reason, $actor, $transaction, $note, $token): void {
            foreach ($this->lock(array_keys($deltas)) as $product) {
                $balance = $product->stock + $deltas[$product->id];

                // A stock change is not a catalog edit: keep "last updated" as it was.
                $product->timestamps = false;
                $product->forceFill(['stock' => $balance])->save();

                StockMovement::query()->create([
                    'product_id' => $product->id,
                    'delta' => $deltas[$product->id],
                    'balance_after' => $balance,
                    'reason' => $reason,
                    'transaction_id' => $transaction?->id,
                    'user_id' => $actor?->id,
                    'note' => $note,
                    'submission_token' => $token,
                ]);
            }
        });
    }
}
