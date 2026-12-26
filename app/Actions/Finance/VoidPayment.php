<?php

namespace App\Actions\Finance;

use App\Models\Payment;
use App\Models\PaymentRefund;
use App\Models\Transaction;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class VoidPayment
{
    /**
     * @throws ValidationException
     */
    public function execute(Payment $payment, string $reason, User $actor): Payment
    {
        return DB::transaction(function () use ($payment, $reason, $actor): Payment {
            $transaction = Transaction::query()->whereKey($payment->transaction_id)->lockForUpdate()->firstOrFail();
            /** @var Payment $locked */
            $locked = Payment::query()->whereKey($payment->id)->lockForUpdate()->firstOrFail();

            if ($transaction->isCancelled()) {
                throw ValidationException::withMessages(['reason' => 'Transaksi sudah dibatalkan.']);
            }

            if ($locked->isFromGateway()) {
                throw ValidationException::withMessages(['reason' => 'Pembayaran dari sistem pembayaran tidak dapat dibatalkan.']);
            }

            if ($locked->isVoided()) {
                throw ValidationException::withMessages(['reason' => 'Pembayaran ini sudah dibatalkan.']);
            }

            $hasRefunds = PaymentRefund::query()->where('payment_id', $locked->id)->whereNull('voided_at')->lockForUpdate()->exists();

            if ($hasRefunds) {
                throw ValidationException::withMessages(['reason' => 'Pembayaran yang sudah dikembalikan tidak dapat dibatalkan. Batalkan catatan pengembalian terlebih dahulu.']);
            }

            $locked->forceFill(['voided_at' => now(), 'voided_by' => $actor->id, 'void_reason' => $reason])->save();

            return $locked;
        });
    }
}
