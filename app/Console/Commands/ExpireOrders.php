<?php

namespace App\Console\Commands;

use App\Actions\Orders\ExpireOrder;
use App\Enums\OrderStatus;
use App\Enums\TransactionSource;
use App\Models\Transaction;
use Illuminate\Console\Command;

class ExpireOrders extends Command
{
    protected $signature = 'orders:expire';

    protected $description = 'Expire unpaid online orders past their payment deadline and release their stock';

    public function handle(ExpireOrder $expire): int
    {
        $due = Transaction::query()
            ->where('order_status', OrderStatus::MenungguBayar->value)
            ->where('source', TransactionSource::Online->value)
            ->where('expires_at', '<=', now())
            ->orderBy('id')
            ->get();

        // One database transaction per order: a failure leaves the others expired.
        $expired = $due->filter(fn (Transaction $order) => $expire->execute($order))->count();

        $this->info("Pesanan kedaluwarsa: $expired.");

        return self::SUCCESS;
    }
}
