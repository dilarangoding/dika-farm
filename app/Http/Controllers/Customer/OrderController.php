<?php

namespace App\Http\Controllers\Customer;

use App\Actions\Orders\ExpireOrder;
use App\Http\Controllers\Controller;
use App\Models\Customer;
use App\Models\Transaction;
use App\Support\StoreOrderData;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

/** Orders are always read through the buyer, so another buyer's code is simply not found. */
class OrderController extends Controller
{
    public function index(Request $request): Response
    {
        /** @var Customer $customer */
        $customer = $request->user('customer');

        $orders = $customer->orders()->with(['items', 'payments.refunds'])->latest('id')->get();

        return Inertia::render('public/my-orders', [
            'orders' => $orders->map(fn (Transaction $order) => StoreOrderData::from($order))->all(),
        ]);
    }

    public function show(Request $request, string $orderCode, ExpireOrder $expire): Response
    {
        /** @var Customer $customer */
        $customer = $request->user('customer');

        $order = $customer->orders()->where('order_code', $orderCode)->firstOrFail();

        // The scheduler may not have run yet: never show a passed deadline as still payable.
        if ($expire->execute($order)) {
            $order->refresh();
        }

        return Inertia::render('public/my-order-detail', [
            'order' => StoreOrderData::from($order->load(['items', 'payments.refunds'])),
        ]);
    }
}
