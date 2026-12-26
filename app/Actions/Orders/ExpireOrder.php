<?php

namespace App\Actions\Orders;

use App\Actions\Stock\SyncTransactionStock;
use App\Enums\OrderStatus;
use App\Models\Customer;
use App\Models\Transaction;
use Illuminate\Support\Facades\DB;

/** Ends an unpaid order whose payment deadline has passed and releases its stock. */
class ExpireOrder
{
    public function __construct(
        private readonly SyncTransactionStock $syncStock,
        private readonly CheckPayment $checkPayment,
    ) {}

    /** Run before counting a buyer's unpaid orders: a passed deadline must not block them. */
    public function overdueFor(Customer $customer): void
    {
        $customer->orders()
            ->where('order_status', OrderStatus::MenungguBayar->value)
            ->where('expires_at', '<=', now())
            ->get()
            ->each(fn (Transaction $order) => $this->execute($order));
    }

    /**
     * Safe to call on any order and any number of times; true when it expired the order.
     * The provider is asked first, and nothing changes while it cannot be reached.
     */
    public function execute(Transaction $transaction): bool
    {
        $current = Transaction::query()->findOrFail($transaction->id);

        if (! $this->isDue($current) || ! $this->checkPayment->executeIfStarted($current)) {
            return false;
        }

        return DB::transaction(function () use ($current): bool {
            // Read again: the check above may have found it paid.
            $order = Transaction::query()->whereKey($current->id)->lockForUpdate()->firstOrFail();

            if (! $this->isDue($order)) {
                return false;
            }

            // Money for an amount that does not match waits for the admin, with its stock.
            if ($order->attention_note === ApplyPaymentStatus::WRONG_AMOUNT) {
                return false;
            }

            $order->order_status = OrderStatus::Kedaluwarsa;
            $order->save();

            $this->syncStock->execute($order, null);

            return true;
        });
    }

    private function isDue(Transaction $order): bool
    {
        return $order->isOnline()
            && $order->order_status->canBecome(OrderStatus::Kedaluwarsa, $order->receiving_method)
            && $order->expires_at !== null
            && ! $order->expires_at->isFuture();
    }
}
