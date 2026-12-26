<?php

namespace App\Actions\Finance;

use App\Models\Payment;
use App\Models\PaymentRefund;
use App\Models\Transaction;
use App\Models\User;
use App\Support\Rupiah;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class RefundPayment
{
    /**
     * @throws ValidationException
     */
    public function execute(Payment $payment, int $amount, string $refundedOn, string $reason, User $actor): PaymentRefund
    {
        return DB::transaction(function () use ($payment, $amount, $refundedOn, $reason, $actor): PaymentRefund {
            $transaction = Transaction::query()->whereKey($payment->transaction_id)->lockForUpdate()->firstOrFail();

            if ($transaction->isCancelled()) {
                throw ValidationException::withMessages(['amount' => 'Transaksi sudah dibatalkan.']);
            }

            /** @var Payment $locked */
            $locked = Payment::query()->whereKey($payment->id)->lockForUpdate()->firstOrFail();

            if ($locked->isFromGateway()) {
                throw ValidationException::withMessages(['amount' => 'Pembayaran online hanya dikembalikan lewat pembatalan pesanan.']);
            }

            return $this->apply($locked, $amount, $refundedOn, $reason, $actor);
        });
    }

    /**
     * Insert a refund. The caller already holds the transaction and payment locks.
     *
     * @throws ValidationException
     */
    public function apply(Payment $locked, int $amount, string $refundedOn, string $reason, User $actor): PaymentRefund
    {
        if ($locked->isVoided()) {
            throw ValidationException::withMessages(['amount' => 'Pembayaran yang dibatalkan tidak dapat dikembalikan.']);
        }

        if ($amount < 1) {
            throw ValidationException::withMessages(['amount' => 'Nominal pengembalian harus lebih dari nol.']);
        }

        if ($refundedOn < $locked->paid_on) {
            throw ValidationException::withMessages(['refunded_on' => 'Tanggal pengembalian tidak boleh sebelum tanggal pembayaran.']);
        }

        $alreadyRefunded = (int) PaymentRefund::query()->where('payment_id', $locked->id)->whereNull('voided_at')->lockForUpdate()->get(['id', 'amount'])->sum('amount');
        $refundable = $locked->amount - $alreadyRefunded;

        if ($amount > $refundable) {
            throw ValidationException::withMessages([
                'amount' => 'Pengembalian melebihi sisa yang dapat dikembalikan ('.Rupiah::format($refundable).').',
            ]);
        }

        $refund = new PaymentRefund(['payment_id' => $locked->id, 'amount' => $amount, 'refunded_on' => $refundedOn, 'reason' => $reason]);
        $refund->created_by = $actor->id;
        $refund->save();

        return $refund;
    }

    public function refundable(Payment $locked): int
    {
        $refunded = (int) PaymentRefund::query()->where('payment_id', $locked->id)->whereNull('voided_at')->lockForUpdate()->get(['id', 'amount'])->sum('amount');

        return $locked->amount - $refunded;
    }
}
