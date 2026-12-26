<?php

namespace App\Actions\Finance;

use App\Actions\Orders\CheckPayment;
use App\Actions\Stock\SyncTransactionStock;
use App\Enums\OrderStatus;
use App\Models\Payment;
use App\Models\PaymentRefund;
use App\Models\Transaction;
use App\Models\User;
use App\Support\Payments\GatewayException;
use App\Support\Payments\PaymentGateway;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class CancelTransaction
{
    public function __construct(
        private readonly RefundPayment $refunds,
        private readonly SyncTransactionStock $syncStock,
        private readonly PaymentGateway $gateway,
        private readonly CheckPayment $checkPayment,
    ) {}

    /**
     * @param  list<array{payment_id: int|string, action: string, refunded_on?: string|null, reason?: string|null}>  $resolutions
     *
     * @throws ValidationException
     */
    public function execute(Transaction $transaction, string $reason, array $resolutions, User $actor): Transaction
    {
        $wasUnpaid = false;

        $cancelled = DB::transaction(function () use ($transaction, $reason, $resolutions, $actor, &$wasUnpaid): Transaction {
            /** @var Transaction $locked */
            $locked = Transaction::query()->whereKey($transaction->id)->lockForUpdate()->firstOrFail();

            if ($locked->isCancelled()) {
                throw ValidationException::withMessages(['reason' => 'Transaksi sudah dibatalkan.']);
            }

            if ($locked->isOnline() && ! $locked->order_status->canBecome(OrderStatus::Dibatalkan, $locked->receiving_method)) {
                throw ValidationException::withMessages(['reason' => 'Pesanan dengan status ini tidak dapat dibatalkan.']);
            }

            $wasUnpaid = $locked->order_status === OrderStatus::MenungguBayar;

            $payments = Payment::query()->where('transaction_id', $locked->id)->whereNull('voided_at')->lockForUpdate()->get();
            $byPayment = collect($resolutions)->keyBy(fn (array $resolution) => (int) $resolution['payment_id']);

            foreach ($payments as $payment) {
                $resolution = $byPayment->get($payment->id);

                if ($resolution === null) {
                    throw ValidationException::withMessages(['resolutions' => 'Setiap pembayaran harus dibatalkan atau dikembalikan sebelum transaksi dibatalkan.']);
                }

                $this->resolve($payment, $resolution, $actor);
            }

            if ($locked->lockedEffectivePaid() !== 0) {
                throw ValidationException::withMessages(['resolutions' => 'Total pembayaran efektif harus nol sebelum transaksi dibatalkan.']);
            }

            $locked->forceFill([
                'order_status' => OrderStatus::Dibatalkan,
                'cancelled_at' => now(),
                'cancelled_by' => $actor->id,
                'cancellation_reason' => $reason,
                'updated_by' => $actor->id,
            ])->save();

            $this->syncStock->execute($locked, $actor);

            return $locked;
        });

        // After the commit, so a slow provider holds no locks.
        if ($wasUnpaid) {
            $this->closePayment($cancelled);
        }

        return $cancelled;
    }

    private function closePayment(Transaction $order): void
    {
        if (! $order->isOnline() || $order->snap_token === null) {
            return;
        }

        try {
            $this->gateway->close((string) $order->order_code);
        } catch (GatewayException) {
            // Already logged. A payment that still arrives is flagged for a manual refund.
            return;
        }

        // Paid in the meantime: this flags it.
        $this->checkPayment->executeIfStarted($order);
    }

    /**
     * @param  array{payment_id: int|string, action: string, refunded_on?: string|null, reason?: string|null}  $resolution
     */
    private function resolve(Payment $payment, array $resolution, User $actor): void
    {
        $reason = (string) ($resolution['reason'] ?? '');

        if ($reason === '') {
            throw ValidationException::withMessages(['resolutions' => 'Alasan untuk setiap pembayaran wajib diisi.']);
        }

        if ($resolution['action'] === 'refund') {
            $on = (string) ($resolution['refunded_on'] ?? '');

            if ($on === '') {
                throw ValidationException::withMessages(['resolutions' => 'Tanggal pengembalian wajib diisi.']);
            }

            $refundable = $this->refunds->refundable($payment);

            if ($refundable > 0) {
                $this->refunds->apply($payment, $refundable, $on, $reason, $actor);
            }

            return;
        }

        if ($payment->isFromGateway()) {
            throw ValidationException::withMessages(['resolutions' => 'Pembayaran online harus dicatat sebagai pengembalian.']);
        }

        $hasRefunds = PaymentRefund::query()->where('payment_id', $payment->id)->whereNull('voided_at')->exists();

        if ($hasRefunds) {
            throw ValidationException::withMessages(['resolutions' => 'Pembayaran yang sudah sebagian dikembalikan harus diselesaikan dengan pengembalian.']);
        }

        $payment->forceFill(['voided_at' => now(), 'voided_by' => $actor->id, 'void_reason' => $reason])->save();
    }
}
