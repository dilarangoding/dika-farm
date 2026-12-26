<?php

namespace App\Http\Controllers\Customer;

use App\Actions\Orders\ExpireOrder;
use App\Actions\Orders\PlaceOrder;
use App\Actions\Orders\StartPayment;
use App\Http\Controllers\Controller;
use App\Http\Requests\Customer\PlaceOrderRequest;
use App\Models\BusinessSettings;
use App\Models\Customer;
use App\Support\CartContents;
use App\Support\PhoneNumber;
use App\Support\Shipping\DeliveryQuoter;
use App\Support\Shipping\ShippingException;
use App\Support\Shipping\ShippingRate;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class CheckoutController extends Controller
{
    public function show(Request $request, ExpireOrder $expire, DeliveryQuoter $quoter): Response|RedirectResponse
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

        $settings = BusinessSettings::current();
        $lines = $customer->cartItems()->with('product')->get();
        $reason = $quoter->unavailableReason($settings, $lines);
        $unpaid = $customer->unpaidOrder();

        return Inertia::render('public/checkout', [
            'items' => $cart['items'],
            'unpaidOrderCode' => $unpaid?->order_code,
            'delivery' => ['isOn' => $settings->deliveryReady(), 'problem' => $settings->deliveryReady() ? $reason : null],
            'recipient' => [
                'name' => $customer->name,
                'phone' => PhoneNumber::display($customer->phone),
                'address' => $customer->address ?? '',
                'areaLabel' => $customer->areaLabel(),
                'isComplete' => $customer->deliveryAddress() !== null,
            ],
            // Only asked for once the buyer picks delivery, because each new quote costs money.
            'rates' => Inertia::optional(function () use ($customer, $quoter, $settings, $lines, $reason): array {
                if ($reason !== null || $customer->deliveryAddress() === null) {
                    return ['options' => [], 'message' => $reason];
                }

                try {
                    $quote = $quoter->quote($customer, $settings, $lines);
                } catch (ShippingException $exception) {
                    return ['options' => [], 'message' => $exception->getMessage()];
                }

                return [
                    'options' => array_map(fn (ShippingRate $rate) => [
                        'value' => $rate->courierCode.':'.$rate->serviceCode,
                        'courierCode' => $rate->courierCode,
                        'serviceCode' => $rate->serviceCode,
                        'courier' => $rate->courierName,
                        'service' => $rate->serviceName,
                        'estimate' => $rate->estimate(),
                        'price' => $rate->price,
                    ], $quote->rates),
                    'message' => null,
                ];
            }),
        ]);
    }

    public function store(PlaceOrderRequest $request, PlaceOrder $place, StartPayment $start): RedirectResponse
    {
        $order = $place->execute(
            $request->customer(),
            $request->string('submission_token')->toString(),
            $request->validated('note'),
            $request->deliveryChoice(),
        );

        $response = redirect()->route('customer.orders.show', $order->order_code)->with('success', 'Pesanan dibuat.');

        try {
            $start->execute($order);
        } catch (ValidationException) {
            // The order stands; its page offers "Bayar sekarang" to try again.
            return $response;
        }

        return $response->with('openPayment', true);
    }
}
