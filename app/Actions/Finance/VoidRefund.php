<?php

namespace App\Actions\Finance;

use App\Models\Payment;
use App\Models\PaymentRefund;
use App\Models\Transaction;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

/**
 * Voids a mistakenly recorded refund. Effective paid rises by the refund
 * amount, so it must still fit within the transaction total.
 */
class VoidRefund
{
    /**
     * @throws ValidationException
     */
    public function execute(PaymentRefund $refund, string $reason, User $actor): PaymentRefund
    {
        return DB::transaction(function () use ($refund, $reason, $actor): PaymentRefund {
            $payment = Payment::query()->findOrFail($refund->payment_id);
            $transaction = Transaction::query()->whereKey($payment->transaction_id)->lockForUpdate()->firstOrFail();
            Payment::query()->whereKey($payment->id)->lockForUpdate()->firstOrFail();
            /** @var PaymentRefund $locked */
            $locked = PaymentRefund::query()->whereKey($refund->id)->lockForUpdate()->firstOrFail();

            if ($transaction->isCancelled()) {
                throw ValidationException::withMessages(['reason' => 'Transaksi sudah dibatalkan.']);
            }

            if ($locked->voided_at !== null) {
                throw ValidationException::withMessages(['reason' => 'Catatan pengembalian ini sudah dibatalkan.']);
            }

            if ($transaction->lockedEffectivePaid() + $locked->amount > $transaction->total_amount) {
                throw ValidationException::withMessages(['reason' => 'Membatalkan pengembalian ini membuat total pembayaran melebihi tagihan.']);
            }

            $locked->forceFill(['voided_at' => now(), 'voided_by' => $actor->id, 'void_reason' => $reason])->save();

            return $locked;
        });
    }
}
