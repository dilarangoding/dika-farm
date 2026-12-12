<?php

namespace App\Models;

use App\Enums\OrderStatus;
use App\Enums\PaymentStatus;
use App\Enums\ReceivingMethod;
use Database\Factories\TransactionFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Carbon;

/**
 * Dates (transaction_date, scheduled_date) are Asia/Jakarta calendar dates kept as "Y-m-d" strings.
 *
 * @property int $id
 * @property string $transaction_date
 * @property string $buyer_name
 * @property string|null $buyer_phone
 * @property ReceivingMethod $receiving_method
 * @property string|null $delivery_address
 * @property string|null $scheduled_date
 * @property int $items_total
 * @property int $delivery_charge
 * @property int $total_amount
 * @property OrderStatus $order_status
 * @property string|null $note
 * @property string|null $submission_token
 * @property Carbon|null $cancelled_at
 * @property int|null $cancelled_by
 * @property string|null $cancellation_reason
 * @property int $created_by
 * @property int|null $updated_by
 * @property int|string|null $paid_amount present with withPaidAmounts()
 * @property int|string|null $refunded_amount present with withPaidAmounts()
 */
#[Fillable([
    'transaction_date', 'buyer_name', 'buyer_phone', 'receiving_method', 'delivery_address',
    'scheduled_date', 'order_status', 'note',
])]
class Transaction extends Model
{
    /** @use HasFactory<TransactionFactory> */
    use HasFactory;

    /**
     * @return array<string, mixed>
     */
    protected function casts(): array
    {
        return [
            'receiving_method' => ReceivingMethod::class,
            'order_status' => OrderStatus::class,
            'items_total' => 'integer',
            'delivery_charge' => 'integer',
            'total_amount' => 'integer',
            'cancelled_at' => 'datetime',
        ];
    }

    /** @return HasMany<TransactionItem, $this> */
    public function items(): HasMany
    {
        return $this->hasMany(TransactionItem::class)->orderBy('position');
    }

    /** @return HasMany<Payment, $this> */
    public function payments(): HasMany
    {
        return $this->hasMany(Payment::class)->orderBy('paid_on')->orderBy('id');
    }

    /** @return HasMany<TransactionCorrection, $this> */
    public function corrections(): HasMany
    {
        return $this->hasMany(TransactionCorrection::class)->orderBy('id');
    }

    /** @return BelongsTo<User, $this> */
    public function canceller(): BelongsTo
    {
        return $this->belongsTo(User::class, 'cancelled_by')->withTrashed();
    }

    public function isCancelled(): bool
    {
        return $this->order_status === OrderStatus::Dibatalkan;
    }

    /**
     * SQL: Σ active payments (decimal, never null).
     *
     * @return literal-string
     */
    public static function paidAmountSql(): string
    {
        return '(select coalesce(sum(p.amount), 0) from payments p where p.transaction_id = transactions.id and p.voided_at is null)';
    }

    /**
     * SQL: Σ active refunds of the transaction's payments (decimal, never null).
     *
     * @return literal-string
     */
    public static function refundedAmountSql(): string
    {
        return '(select coalesce(sum(r.amount), 0) from payment_refunds r join payments rp on rp.id = r.payment_id where rp.transaction_id = transactions.id and r.voided_at is null)';
    }

    /**
     * Adds paid_amount and refunded_amount (correlated subqueries). Derived
     * effective paid and payment status are exposed by the accessors below.
     *
     * @param  Builder<Transaction>  $query
     * @return Builder<Transaction>
     */
    public function scopeWithPaidAmounts(Builder $query): Builder
    {
        return $query->select('transactions.*')
            ->selectRaw(self::paidAmountSql().' as paid_amount')
            ->selectRaw(self::refundedAmountSql().' as refunded_amount');
    }

    /**
     * Restrict to a derived payment status. Cancelled transactions never match.
     *
     * @param  Builder<Transaction>  $query
     * @return Builder<Transaction>
     */
    public function scopeWherePaymentStatus(Builder $query, PaymentStatus $status): Builder
    {
        $effective = '('.self::paidAmountSql().' - '.self::refundedAmountSql().')';
        $query->where('order_status', '!=', OrderStatus::Dibatalkan->value);

        return match ($status) {
            PaymentStatus::Belum => $query->whereRaw("$effective <= 0"),
            PaymentStatus::Sebagian => $query->whereRaw("$effective > 0 and $effective < total_amount"),
            PaymentStatus::Lunas => $query->whereRaw("$effective >= total_amount"),
        };
    }

    /** Effective paid: valid payments minus valid refunds (requires withPaidAmounts()). */
    public function effectivePaid(): int
    {
        return (int) $this->paid_amount - (int) $this->refunded_amount;
    }

    public function outstanding(): int
    {
        return max(0, $this->total_amount - $this->effectivePaid());
    }

    /** Derived payment status; null for cancelled transactions. */
    public function paymentStatus(): ?PaymentStatus
    {
        return $this->isCancelled() ? null : PaymentStatus::derive($this->effectivePaid(), $this->total_amount);
    }

    /**
     * Effective paid computed from locked rows. Call only inside a database
     * transaction, after locking this transaction row (order: transactions →
     * payments → payment_refunds).
     */
    public function lockedEffectivePaid(): int
    {
        $payments = Payment::query()->where('transaction_id', $this->id)->whereNull('voided_at')->lockForUpdate()->get(['id', 'amount']);

        if ($payments->isEmpty()) {
            return 0;
        }

        $refunded = PaymentRefund::query()->whereIn('payment_id', $payments->pluck('id'))->whereNull('voided_at')->lockForUpdate()->get(['id', 'amount'])->sum('amount');

        return (int) $payments->sum('amount') - (int) $refunded;
    }

    public function hasActivePayments(): bool
    {
        return $this->payments()->whereNull('voided_at')->exists();
    }
}
