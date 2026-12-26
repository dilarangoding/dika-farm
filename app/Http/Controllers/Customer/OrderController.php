<?php

namespace App\Http\Controllers\Customer;

use App\Actions\Orders\CheckPayment;
use App\Actions\Orders\ExpireOrder;
use App\Actions\Orders\StartPayment;
use App\Enums\OrderStatus;
use App\Http\Controllers\Controller;
use App\Models\Customer;
use App\Models\Transaction;
use App\Support\Payments\PaymentGateway;
use App\Support\StoreOrderData;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\RateLimiter;
use Inertia\Inertia;
use Inertia\Response;

/** Orders are always read through the buyer, so another buyer's code is simply not found. */
class OrderController extends Controller
{
    private const CHECKS_PER_MINUTE = 6;

    public function index(Request $request): Response
    {
        $orders = $this->customer($request)->orders()->with(['items', 'payments.refunds'])->latest('id')->get();

        return Inertia::render('public/my-orders', [
            'orders' => $orders->map(fn (Transaction $order) => StoreOrderData::from($order))->all(),
        ]);
    }

    public function show(Request $request, string $orderCode, ExpireOrder $expire, CheckPayment $check, PaymentGateway $gateway): Response
    {
        $order = $this->customer($request)->orders()->where('order_code', $orderCode)->firstOrFail();

        if ($order->order_status === OrderStatus::MenungguBayar) {
            // The scheduler or the notification may not have arrived yet: ask now.
            if ($order->expires_at?->isFuture()) {
                RateLimiter::attempt('payment-check:'.$order->id, self::CHECKS_PER_MINUTE, fn () => $check->executeIfStarted($order));
            } else {
                $expire->execute($order);
            }

            $order->refresh();
        }

        $isPayable = $order->order_status === OrderStatus::MenungguBayar && $order->expires_at?->isFuture();

        return Inertia::render('public/my-order-detail', [
            'order' => StoreOrderData::from($order->load(['items', 'payments.refunds'])),
            'payment' => $isPayable && $gateway->isConfigured() ? $gateway->clientConfig() : null,
            // Set once, right after checkout.
            'openPayment' => (bool) $request->session()->get('openPayment'),
        ]);
    }

    /** The token for the payment window. */
    public function pay(Request $request, string $orderCode, ExpireOrder $expire, StartPayment $start): JsonResponse
    {
        $order = $this->customer($request)->orders()->where('order_code', $orderCode)->firstOrFail();

        if ($expire->execute($order)) {
            $order->refresh();
        }

        return response()->json(['token' => $start->execute($order)]);
    }

    private function customer(Request $request): Customer
    {
        /** @var Customer $customer */
        $customer = $request->user('customer');

        return $customer;
    }
}
