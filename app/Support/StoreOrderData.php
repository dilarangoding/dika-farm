<?php

namespace App\Support;

use App\Models\Payment;
use App\Models\Transaction;
use App\Models\TransactionItem;

/** An online order as the buyer pages show it (`StoreOrder`). */
final class StoreOrderData
{
    /**
     * Eager load `items` and `payments.refunds`.
     *
     * @return array<string, mixed>
     */
    public static function from(Transaction $order): array
    {
        $refundedOn = $order->payments
            ->filter(fn (Payment $payment) => $payment->voided_at === null)
            ->flatMap(fn (Payment $payment) => $payment->refunds->whereNull('voided_at'))
            ->max('refunded_on');

        return [
            'code' => $order->order_code,
            'status' => $order->order_status->value,
            'createdAt' => $order->created_at?->toIso8601String(),
            'expiresAt' => $order->expires_at?->toIso8601String(),
            'refundedAt' => $refundedOn,
            'method' => $order->receiving_method->value,
            'recipient' => ['name' => $order->buyer_name, 'phone' => PhoneNumber::display($order->buyer_phone)],
            'address' => $order->delivery_address,
            'courier' => $order->courier_label === null ? null : ['name' => $order->courier_label],
            'trackingNumber' => $order->tracking_number,
            'items' => $order->items->map(fn (TransactionItem $item) => [
                'name' => $item->product_name,
                'quantity' => $item->quantity,
                'price' => $item->unit_price,
            ])->all(),
            'shippingCost' => $order->delivery_charge,
        ];
    }
}
