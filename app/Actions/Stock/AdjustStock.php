<?php

namespace App\Actions\Stock;

use App\Enums\StockReason;
use App\Models\Product;
use App\Models\StockMovement;
use App\Models\User;
use Illuminate\Database\UniqueConstraintViolationException;

class AdjustStock
{
    public function __construct(private readonly ApplyStock $stock) {}

    /** A repeated submission token changes nothing. */
    public function execute(Product $product, int $delta, ?string $note, string $token, User $actor): void
    {
        if (StockMovement::query()->where('submission_token', $token)->exists()) {
            return;
        }

        try {
            $this->stock->execute([$product->id => $delta], StockReason::Adjustment, $actor, note: $note, token: $token);
        } catch (UniqueConstraintViolationException $e) {
            if (StockMovement::query()->where('submission_token', $token)->first() === null) {
                throw $e;
            }
        }
    }
}
