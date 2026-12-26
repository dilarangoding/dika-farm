<?php

namespace App\Models;

use App\Enums\StockReason;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Carbon;

/**
 * One change of a product's stock. Rows are written by ApplyStock only and never edited.
 *
 * @property int $id
 * @property int $product_id
 * @property int $delta
 * @property int $balance_after
 * @property StockReason $reason
 * @property int|null $transaction_id
 * @property int|null $user_id null when the system made the change
 * @property string|null $note
 * @property string|null $submission_token
 * @property Carbon $created_at
 */
#[Fillable(['product_id', 'delta', 'balance_after', 'reason', 'transaction_id', 'user_id', 'note', 'submission_token'])]
class StockMovement extends Model
{
    public const UPDATED_AT = null;

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return ['reason' => StockReason::class, 'delta' => 'integer', 'balance_after' => 'integer'];
    }

    /** @return BelongsTo<Transaction, $this> */
    public function transaction(): BelongsTo
    {
        return $this->belongsTo(Transaction::class);
    }

    /** @return BelongsTo<User, $this> */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class)->withTrashed();
    }
}
