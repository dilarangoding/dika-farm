<?php

namespace App\Actions\Finance;

use App\Models\Payment;
use App\Models\Transaction;
use App\Models\User;
use App\Support\Rupiah;
use Illuminate\Database\UniqueConstraintViolationException;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

/**
 * Records money received. The transaction row is locked so concurrent
 * submissions serialize and cannot overpay; submission_token blocks an exact
 * resubmission.
 */
class RecordPayment
{
    /**
     * @throws ValidationException
     */
    public function execute(Transaction $transaction, int $amount, string $paidOn, ?string $note, ?string $token, User $actor): Payment
    {
        if ($token !== null && ($existing = Payment::query()->where('submission_token', $token)->first()) !== null) {
            return $existing;
        }

        try {
            return DB::transaction(function () use ($transaction, $amount, $paidOn, $note, $token, $actor): Payment {
                /** @var Transaction $locked */
                $locked = Transaction::query()->whereKey($transaction->id)->lockForUpdate()->firstOrFail();

                if ($locked->isCancelled()) {
                    throw ValidationException::withMessages(['amount' => 'Transaksi sudah dibatalkan dan tidak menerima pembayaran.']);
                }

                if ($amount < 1) {
                    throw ValidationException::withMessages(['amount' => 'Nominal pembayaran harus lebih dari nol.']);
                }

                $effectivePaid = $locked->lockedEffectivePaid();

                if ($effectivePaid + $amount > $locked->total_amount) {
                    $remaining = $locked->total_amount - $effectivePaid;

                    throw ValidationException::withMessages([
                        'amount' => 'Pembayaran melebihi sisa tagihan ('.Rupiah::format($remaining).').',
                    ]);
                }

                $payment = new Payment(['transaction_id' => $locked->id, 'amount' => $amount, 'paid_on' => $paidOn, 'note' => $note, 'submission_token' => $token]);
                $payment->created_by = $actor->id;
                $payment->save();

                return $payment;
            });
        } catch (UniqueConstraintViolationException $e) {
            if ($token !== null && ($existing = Payment::query()->where('submission_token', $token)->first()) !== null) {
                return $existing;
            }

            throw $e;
        }
    }
}
