<?php

namespace App\Actions\Orders;

use App\Enums\OrderStatus;
use App\Models\Transaction;
use App\Support\Payments\GatewayException;
use App\Support\Payments\PaymentGateway;
use Illuminate\Validation\ValidationException;

/** The token that opens the payment window. Runs outside any database transaction. */
class StartPayment
{
    public function __construct(private readonly PaymentGateway $gateway) {}

    /**
     * One token per order: asked for once, then reused until the deadline.
     *
     * @throws ValidationException
     */
    public function execute(Transaction $order): string
    {
        if (! $order->isOnline() || $order->order_status !== OrderStatus::MenungguBayar || ! $order->expires_at?->isFuture()) {
            throw ValidationException::withMessages(['payment' => 'Pesanan ini sudah tidak bisa dibayar.']);
        }

        if ($order->snap_token !== null) {
            return $order->snap_token;
        }

        try {
            $token = $this->gateway->createToken($order->loadMissing(['items', 'customer']));
        } catch (GatewayException $exception) {
            throw ValidationException::withMessages(['payment' => $exception->getMessage()]);
        }

        // Two requests at once: the first token stored is the one both use.
        Transaction::query()->whereKey($order->id)->whereNull('snap_token')->update(['snap_token' => $token]);

        return (string) Transaction::query()->whereKey($order->id)->value('snap_token');
    }
}
