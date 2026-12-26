<?php

namespace App\Models;

use Database\Factories\PaymentFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Carbon;

/**
 * Money received. Amount is immutable; rows are voided (incorrect record), never deleted.
 *
 * @property int $id
 * @property int $transaction_id
 * @property int $amount
 * @property string $paid_on
 * @property string|null $note
 * @property string|null $submission_token
 * @property Carbon|null $voided_at
 * @property int|null $voided_by
 * @property string|null $void_reason
 * @property string|null $gateway set when a payment gateway received the money
 * @property string|null $gateway_reference
 * @property int|null $created_by null for gateway payments
 */
#[Fillable(['transaction_id', 'amount', 'paid_on', 'note', 'submission_token'])]
class Payment extends Model
{
    /** @use HasFactory<PaymentFactory> */
    use HasFactory;

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return ['amount' => 'integer', 'voided_at' => 'datetime'];
    }

    /** @return BelongsTo<Transaction, $this> */
    public function transaction(): BelongsTo
    {
        return $this->belongsTo(Transaction::class);
    }

    /** @return HasMany<PaymentRefund, $this> */
    public function refunds(): HasMany
    {
        return $this->hasMany(PaymentRefund::class)->orderBy('refunded_on')->orderBy('id');
    }

    public function isVoided(): bool
    {
        return $this->voided_at !== null;
    }

    public function isFromGateway(): bool
    {
        return $this->gateway !== null;
    }
}
