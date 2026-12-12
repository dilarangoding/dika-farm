<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Carbon;

/**
 * Append-only audit snapshot of a financial correction.
 *
 * @property int $id
 * @property int $transaction_id
 * @property string $reason
 * @property array<string, mixed> $before_snapshot
 * @property int $before_total
 * @property int $after_total
 * @property int $corrected_by
 * @property Carbon $created_at
 */
#[Fillable(['transaction_id', 'reason', 'before_snapshot', 'before_total', 'after_total', 'corrected_by', 'created_at'])]
class TransactionCorrection extends Model
{
    public $timestamps = false;

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return ['before_snapshot' => 'array', 'before_total' => 'integer', 'after_total' => 'integer', 'created_at' => 'datetime'];
    }

    /** @return BelongsTo<User, $this> */
    public function corrector(): BelongsTo
    {
        return $this->belongsTo(User::class, 'corrected_by')->withTrashed();
    }
}
