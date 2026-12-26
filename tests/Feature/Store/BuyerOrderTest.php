<?php

use App\Actions\Orders\PlaceOrder;
use App\Enums\OrderStatus;
use App\Models\Customer;
use App\Models\Product;
use App\Models\StockMovement;
use App\Models\Transaction;
use Carbon\CarbonImmutable;
use Illuminate\Console\Scheduling\Event;
use Illuminate\Console\Scheduling\Schedule;
use Illuminate\Support\Str;
use Inertia\Testing\AssertableInertia as Assert;

afterEach(fn () => CarbonImmutable::setTestNow());

/** A real order through checkout, so its stock is held. */
function placedOrder(Customer $customer, Product $product, int $quantity = 2): Transaction
{
    $customer->cartItems()->create(['product_id' => $product->id, 'quantity' => $quantity]);

    return app(PlaceOrder::class)->execute($customer, (string) Str::uuid(), null);
}

test('a buyer sees only their own orders, newest first', function () {
    $product = sellable(stock: 100);
    $customer = Customer::factory()->create();
    $first = placedOrder($customer, $product);
    // Only one order may wait for payment, so the first is paid before the next.
    $first->forceFill(['order_status' => OrderStatus::Dibayar])->save();
    $second = placedOrder($customer, $product);
    placedOrder(Customer::factory()->create(), $product);
    actingAsBuyer($customer);

    $this->get(route('customer.orders.index'))->assertInertia(fn (Assert $page) => $page
        ->component('public/my-orders')
        ->has('orders', 2)
        ->where('orders.0.code', $second->order_code)
        ->where('orders.1.code', $first->order_code)
        ->where('orders.0.status', 'menunggu_bayar'));
});

test('another buyer\'s order, an unknown code and a manual sale are not found', function () {
    $order = placedOrder(Customer::factory()->create(), sellable());
    $manual = Transaction::factory()->withLines([[sellable(), 1, 5000]])->create();
    actingAsBuyer();

    $this->get(route('customer.orders.show', $order->order_code))->assertNotFound();
    $this->get(route('customer.orders.show', 'DF-261225-7K3QXZ'))->assertNotFound();
    expect($manual->order_code)->toBeNull();
});

test('the order detail shows what was ordered, at the price of that day', function () {
    $product = sellable(price: 5000);
    $customer = Customer::factory()->create(['phone' => '6281234567890']);
    $order = placedOrder($customer, $product, 3);
    $product->forceFill(['base_price' => 9000])->save();
    actingAsBuyer($customer);

    $this->get(route('customer.orders.show', $order->order_code))->assertInertia(fn (Assert $page) => $page
        ->component('public/my-order-detail')
        ->where('order.code', $order->order_code)
        ->where('order.method', 'pickup')
        ->where('order.recipient.phone', '0812 3456 7890')
        ->where('order.items.0', ['name' => $product->name, 'quantity' => 3, 'price' => 5000])
        ->where('order.shippingCost', 0)
        ->where('order.expiresAt', $order->expires_at->toIso8601String()));
});

test('opening an order past its deadline expires it and returns the stock once', function () {
    $product = sellable(stock: 10);
    $customer = Customer::factory()->create();
    $order = placedOrder($customer, $product, 4);
    actingAsBuyer($customer);

    CarbonImmutable::setTestNow(now()->addHours(25));

    foreach (range(1, 2) as $visit) {
        $this->get(route('customer.orders.show', $order->order_code))
            ->assertInertia(fn (Assert $page) => $page->where('order.status', 'kedaluwarsa'));
    }

    expect($product->fresh()->stock)->toBe(10)
        ->and(StockMovement::where('transaction_id', $order->id)->orderBy('id')->pluck('delta')->all())->toBe([-4, 4])
        ->and(StockMovement::latest('id')->first()->note)->toBe('kedaluwarsa');
});

test('orders:expire ends only unpaid orders past the deadline', function () {
    $product = sellable(stock: 20);
    $due = placedOrder(Customer::factory()->create(), $product, 3);
    $paid = placedOrder(Customer::factory()->create(), $product, 5);
    $paid->forceFill(['order_status' => OrderStatus::Dibayar, 'paid_at' => now()])->save();

    CarbonImmutable::setTestNow(now()->addHours(23));
    $this->artisan('orders:expire')->expectsOutput('Pesanan kedaluwarsa: 0.')->assertSuccessful();
    $fresh = placedOrder(Customer::factory()->create(), $product, 1);

    CarbonImmutable::setTestNow(now()->addHours(2));
    $this->artisan('orders:expire')->expectsOutput('Pesanan kedaluwarsa: 1.')->assertSuccessful();
    $this->artisan('orders:expire')->expectsOutput('Pesanan kedaluwarsa: 0.')->assertSuccessful();

    expect($due->fresh()->order_status)->toBe(OrderStatus::Kedaluwarsa)
        ->and($paid->fresh()->order_status)->toBe(OrderStatus::Dibayar)
        ->and($fresh->fresh()->order_status)->toBe(OrderStatus::MenungguBayar)
        ->and($product->fresh()->stock)->toBe(14);
});

test('orders:expire is scheduled every five minutes without overlapping', function () {
    $event = collect(app(Schedule::class)->events())
        ->first(fn (Event $event) => str_contains((string) $event->command, 'orders:expire'));

    expect($event?->expression)->toBe('*/5 * * * *')
        ->and($event->withoutOverlapping)->toBeTrue();
});

test('the stock history names the online order and the system', function () {
    $product = sellable(stock: 10);
    $order = placedOrder(Customer::factory()->create(), $product, 4);
    actingAsAdmin();

    $this->get(route('admin.store.stock'))->assertInertia(fn (Assert $page) => $page
        ->where('items.0.movements.0.label', 'Pesanan '.$order->order_code)
        ->where('items.0.movements.0.actor', 'Sistem')
        ->where('items.0.movements.0.delta', -4));
});
