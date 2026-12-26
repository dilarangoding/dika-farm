<?php

namespace App\Actions\Orders;

use App\Actions\Stock\SyncTransactionStock;
use App\Enums\OrderStatus;
use App\Models\Payment;
use App\Models\Transaction;
use App\Support\Payments\GatewayStatus;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

/**
 * The only way a gateway result changes an order. The status must come from asking the
 * provider, never from a notification or the browser. Safe to repeat.
 */
class ApplyPaymentStatus
{
    public const PAID_LATE = 'Dibayar setelah batas waktu, cek stok.';

    public const PAID_CANCELLED = 'Dana masuk untuk pesanan batal, perlu dikembalikan manual.';

    public const PAID_TWICE = 'Ada pembayaran kedua di Midtrans, cek dan kembalikan dananya.';

    public const WRONG_AMOUNT = 'Nominal di Midtrans tidak sama dengan total pesanan, cek dashboard Midtrans.';

    public const REVERSED = 'Midtrans mencatat pengembalian dana atau chargeback, cek dashboard Midtrans.';

    public function __construct(private readonly SyncTransactionStock $syncStock) {}

    public function execute(Transaction $transaction, GatewayStatus $status): void
    {
        DB::transaction(function () use ($transaction, $status): void {
            $order = Transaction::query()->whereKey($transaction->id)->lockForUpdate()->firstOrFail();

            if (! $order->isOnline()) {
                return;
            }

            if ($status->isPaid()) {
                $this->pay($order, $status);
            } elseif ($status->isReversed()) {
                $this->flag($order, self::REVERSED);
            } elseif ($status->isDead() && $order->order_status === OrderStatus::MenungguBayar) {
                $order->order_status = OrderStatus::Kedaluwarsa;
                $order->save();

                $this->syncStock->execute($order, null);
            }
        });
    }

    private function pay(Transaction $order, GatewayStatus $status): void
    {
        if ($status->amount !== $order->total_amount) {
            Log::warning('Payment amount does not match the order.', ['order' => $order->order_code]);
            $this->flag($order, self::WRONG_AMOUNT);

            return;
        }

        // Already in the books: a repeated notification changes nothing.
        if (Payment::query()->where('gateway_reference', $status->reference)->exists()) {
            return;
        }

        if ($order->order_status === OrderStatus::Dibatalkan) {
            $this->flag($order, self::PAID_CANCELLED);

            return;
        }

        $wasExpired = $order->order_status === OrderStatus::Kedaluwarsa;

        if (! $order->order_status->canBecome(OrderStatus::Dibayar, $order->receiving_method)) {
            $this->flag($order, self::PAID_TWICE);

            return;
        }

        $paidAt = $status->paidAt ?? now();
        $paidOn = $paidAt->setTimezone('Asia/Jakarta')->toDateString();

        $payment = new Payment(['transaction_id' => $order->id, 'amount' => $order->total_amount, 'paid_on' => $paidOn]);
        $payment->forceFill(['gateway' => 'midtrans', 'gateway_reference' => $status->reference])->save();

        // The sale belongs to the day the money arrived.
        $order->forceFill([
            'order_status' => OrderStatus::Dibayar,
            'paid_at' => $paidAt,
            'transaction_date' => $paidOn,
        ])->save();

        if ($wasExpired) {
            // The stock was released; take it again even if that leaves it below zero.
            $this->syncStock->execute($order, null);
            $this->flag($order, self::PAID_LATE);
        }
    }

    private function flag(Transaction $order, string $note): void
    {
        $order->forceFill(['attention_note' => $note])->save();
    }
}
