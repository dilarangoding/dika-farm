<?php

namespace App\Actions\Orders;

use App\Models\Transaction;
use App\Support\Payments\GatewayException;
use App\Support\Payments\PaymentGateway;

/** Asks the provider about one order and applies the answer, so a lost notification loses nothing. */
class CheckPayment
{
    public function __construct(
        private readonly PaymentGateway $gateway,
        private readonly ApplyPaymentStatus $apply,
    ) {}

    /**
     * An order whose payment window never opened cannot have been paid, so it is not
     * asked about.
     */
    public function executeIfStarted(Transaction $order): bool
    {
        return $order->snap_token === null || $this->execute($order);
    }

    /** True when the provider answered. */
    public function execute(Transaction $order): bool
    {
        if (! $order->isOnline()) {
            return true;
        }

        try {
            $status = $this->gateway->status((string) $order->order_code);
        } catch (GatewayException) {
            return false;
        }

        if ($status !== null) {
            $this->apply->execute($order, $status);
        }

        return true;
    }
}
