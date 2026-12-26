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
    public function __construct(private readonly SyncTransactionStock $syncStock) {}

    /** Run before counting a buyer's unpaid orders: a passed deadline must not block them. */
    public function overdueFor(Customer $customer): void
    {
        $customer->orders()
            ->where('order_status', OrderStatus::MenungguBayar->value)
            ->where('expires_at', '<=', now())
            ->get()
            ->each(fn (Transaction $order) => $this->execute($order));
    }

    /** Safe to call on any order and any number of times; true when it expired the order. */
    public function execute(Transaction $transaction): bool
    {
        return DB::transaction(function () use ($transaction): bool {
            $order = Transaction::query()->whereKey($transaction->id)->lockForUpdate()->firstOrFail();

            if (! $order->isOnline()
                || ! $order->order_status->canBecome(OrderStatus::Kedaluwarsa, $order->receiving_method)
                || $order->expires_at === null
                || $order->expires_at->isFuture()) {
                return false;
            }

            $order->order_status = OrderStatus::Kedaluwarsa;
            $order->save();

            $this->syncStock->execute($order, null);

            return true;
        });
    }
}
