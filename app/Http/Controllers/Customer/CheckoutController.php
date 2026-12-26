<?php

namespace App\Http\Controllers\Customer;

use App\Actions\Orders\ExpireOrder;
use App\Actions\Orders\PlaceOrder;
use App\Http\Controllers\Controller;
use App\Http\Requests\Customer\PlaceOrderRequest;
use App\Models\Customer;
use App\Support\CartContents;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class CheckoutController extends Controller
{
    public function show(Request $request, ExpireOrder $expire): Response|RedirectResponse
    {
        /** @var Customer $customer */
        $customer = $request->user('customer');
        // Releases the stock of an overdue order before the cart is checked against it.
        $expire->overdueFor($customer);

        $cart = CartContents::for($customer);

        // The cart page says what is wrong with each item.
        if ($cart['items'] === [] || $cart['hasProblem']) {
            return redirect()->route('cart');
        }

        return Inertia::render('public/checkout', [
            'items' => $cart['items'],
            'unpaidOrderCode' => $customer->unpaidOrder()?->order_code,
        ]);
    }

    public function store(PlaceOrderRequest $request, PlaceOrder $place): RedirectResponse
    {
        $order = $place->execute(
            $request->customer(),
            $request->string('submission_token')->toString(),
            $request->validated('note'),
        );

        return redirect()->route('customer.orders.show', $order->order_code)->with('success', 'Pesanan dibuat.');
    }
}
