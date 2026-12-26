<?php

namespace App\Actions\Stock;

use App\Enums\OrderStatus;
use App\Enums\StockReason;
use App\Models\StockMovement;
use App\Models\Transaction;
use App\Models\TransactionItem;
use App\Models\User;
use Illuminate\Support\Facades\DB;

/**
 * Brings the stock a transaction holds in line with its items. Running it twice changes nothing.
 * The caller holds the lock on the transaction row (or has just inserted it).
 */
class SyncTransactionStock
{
    public function __construct(private readonly ApplyStock $stock) {}

    public function execute(Transaction $transaction, ?User $actor): void
    {
        if (! $transaction->stock_applied) {
            return;
        }

        DB::transaction(function () use ($transaction, $actor): void {
            $held = $this->held($transaction);
            $wanted = $transaction->order_status->releasesStock() ? [] : TransactionItem::query()
                ->where('transaction_id', $transaction->id)
                ->groupBy('product_id')
                ->selectRaw('product_id, sum(quantity) as quantity')
                ->pluck('quantity', 'product_id')
                ->all();

            $sold = [];
            $released = [];

            foreach (array_keys($held + $wanted) as $productId) {
                $change = ($held[$productId] ?? 0) - (int) ($wanted[$productId] ?? 0);

                if ($change < 0) {
                    $sold[$productId] = $change;
                } else {
                    $released[$productId] = $change;
                }
            }

            $this->stock->lock(array_keys($sold + $released));
            $this->stock->execute($sold, StockReason::Sale, $actor, $transaction);
            $this->stock->execute($released, StockReason::Release, $actor, $transaction, match ($transaction->order_status) {
                OrderStatus::Dibatalkan => 'dibatalkan',
                OrderStatus::Kedaluwarsa => 'kedaluwarsa',
                default => 'transaksi diubah',
            });
        });
    }

    /**
     * Quantity this transaction currently takes out of stock, by product id.
     *
     * @return array<int, int>
     */
    public function held(Transaction $transaction): array
    {
        return StockMovement::query()
            ->where('transaction_id', $transaction->id)
            ->groupBy('product_id')
            ->selectRaw('product_id, -sum(delta) as quantity')
            ->pluck('quantity', 'product_id')
            ->map(fn (mixed $quantity): int => (int) $quantity)
            ->all();
    }
}
