<?php

use App\Enums\OrderStatus;
use App\Enums\TransactionSource;
use App\Models\Customer;
use App\Models\Product;
use App\Models\StockMovement;
use App\Models\Transaction;
use Carbon\CarbonImmutable;
use Illuminate\Support\Str;

afterEach(fn () => CarbonImmutable::setTestNow());

/**
 * @param  array<string, mixed>  $overrides
 * @return array<string, mixed>
 */
function checkoutPayload(array $overrides = []): array
{
    return ['submission_token' => (string) Str::uuid(), 'receiving_method' => 'pickup', 'note' => null, ...$overrides];
}

/**
 * A logged-in buyer whose cart holds the given lines.
 *
 * @param  list<array{0: Product, 1: int}>  $lines
 */
function buyerWithCart(array $lines): Customer
{
    $customer = actingAsBuyer();

    foreach ($lines as [$product, $quantity]) {
        $customer->cartItems()->create(['product_id' => $product->id, 'quantity' => $quantity]);
    }

    return $customer;
}

test('checkout makes an unpaid order at server prices and holds its stock', function () {
    CarbonImmutable::setTestNow('2026-12-25 18:30:00'); // 26 December in Jakarta
    $kopi = sellable(stock: 100, price: 5000);
    $aren = sellable(stock: 40, price: 8000);
    $customer = buyerWithCart([[$kopi, 30], [$aren, 10]]);

    $response = $this->post(route('checkout.store'), checkoutPayload([
        'note' => 'Bibit yang tinggi ya',
        // Everything about money is ignored.
        'delivery_charge' => 1, 'total_amount' => 1, 'items' => [['product_id' => $kopi->id, 'quantity' => 1, 'unit_price' => 1]],
    ]));

    $order = Transaction::sole();
    $response->assertRedirect(route('customer.orders.show', $order->order_code));

    expect($order->source)->toBe(TransactionSource::Online)
        ->and($order->order_status)->toBe(OrderStatus::MenungguBayar)
        ->and($order->customer_id)->toBe($customer->id)
        ->and($order->order_code)->toMatch('/^DF-261226-[2-9A-HJ-NP-Z]{6}$/')
        ->and($order->transaction_date)->toBe('2026-12-26')
        ->and($order->expires_at->toDateTimeString())->toBe('2026-12-26 18:30:00')
        ->and($order->paid_at)->toBeNull()
        ->and($order->created_by)->toBeNull()
        ->and([$order->buyer_name, $order->buyer_phone])->toBe([$customer->name, $customer->phone])
        ->and($order->note)->toBe('Bibit yang tinggi ya')
        ->and([$order->items_total, $order->delivery_charge, $order->total_amount])->toBe([230000, 0, 230000])
        ->and($order->items->pluck('unit_price')->all())->toBe([5000, 8000])
        ->and([$kopi->fresh()->stock, $aren->fresh()->stock])->toBe([70, 30])
        ->and(StockMovement::where('transaction_id', $order->id)->whereNull('user_id')->count())->toBe(2)
        ->and($customer->cartItems()->count())->toBe(0)
        ->and($order->payments()->count())->toBe(0);
});

test('submitting the same checkout twice makes one order', function () {
    $product = sellable(stock: 10);
    $customer = buyerWithCart([[$product, 4]]);
    $payload = checkoutPayload();

    $this->post(route('checkout.store'), $payload)->assertSessionHasNoErrors();
    // Even with something new in the cart, the old submission only finds its order.
    $customer->cartItems()->create(['product_id' => $product->id, 'quantity' => 1]);
    $this->post(route('checkout.store'), $payload)
        ->assertRedirect(route('customer.orders.show', Transaction::sole()->order_code));

    expect($product->fresh()->stock)->toBe(6)->and($customer->cartItems()->count())->toBe(1);
});

test('stock that ran out after it was put in the cart cannot be ordered', function () {
    $product = sellable(stock: 10);
    $other = sellable(stock: 10);
    $customer = buyerWithCart([[$other, 1], [$product, 8]]);
    $product->forceFill(['stock' => 5])->save();

    $this->post(route('checkout.store'), checkoutPayload())
        ->assertSessionHasErrors(['cart' => $product->name.': Stok tinggal 5. Kurangi jumlahnya.']);

    expect(Transaction::count())->toBe(0)
        ->and($other->fresh()->stock)->toBe(10)
        ->and($customer->cartItems()->count())->toBe(2);
});

test('an empty cart and delivery are refused', function () {
    $customer = actingAsBuyer();

    $this->get(route('checkout'))->assertRedirect(route('cart'));
    $this->post(route('checkout.store'), checkoutPayload())->assertSessionHasErrors('cart');

    $customer->cartItems()->create(['product_id' => sellable()->id, 'quantity' => 1]);

    $delivery = ['receiving_method' => 'delivery', 'courier_code' => 'jne', 'courier_service_code' => 'reg', 'shipping_price' => 48000];
    $this->post(route('checkout.store'), checkoutPayload($delivery))
        ->assertSessionHasErrors(['receiving_method' => 'Pengiriman belum tersedia. Pilih ambil di kebun.']);
    $this->post(route('checkout.store'), checkoutPayload(['submission_token' => 'bukan-uuid']))
        ->assertSessionHasErrors('submission_token');

    expect(Transaction::count())->toBe(0);
});

test('a buyer with an unpaid order cannot make a second one', function () {
    $product = sellable(stock: 10);
    $customer = buyerWithCart([[$product, 4]]);
    $this->post(route('checkout.store'), checkoutPayload())->assertSessionHasNoErrors();
    $first = Transaction::sole();
    $customer->cartItems()->create(['product_id' => $product->id, 'quantity' => 2]);

    $this->get(route('checkout'))->assertInertia(fn ($page) => $page->where('unpaidOrderCode', $first->order_code));
    $this->post(route('checkout.store'), checkoutPayload())->assertSessionHasErrors([
        'unpaid' => 'Masih ada pesanan '.$first->order_code.' yang belum dibayar. Selesaikan pesanan itu dulu.',
    ]);

    expect(Transaction::count())->toBe(1)
        ->and($product->fresh()->stock)->toBe(6)
        ->and($customer->cartItems()->count())->toBe(1);

    // Somebody else is not held back by it.
    buyerWithCart([[$product, 1]]);
    $this->post(route('checkout.store'), checkoutPayload())->assertSessionHasNoErrors();
});

test('a paid order no longer counts as unpaid', function () {
    $product = sellable(stock: 10);
    $customer = buyerWithCart([[$product, 1]]);
    $this->post(route('checkout.store'), checkoutPayload());
    Transaction::sole()->forceFill(['order_status' => OrderStatus::Dibayar])->save();
    $customer->cartItems()->create(['product_id' => $product->id, 'quantity' => 1]);

    $this->get(route('checkout'))->assertInertia(fn ($page) => $page->where('unpaidOrderCode', null));
    $this->post(route('checkout.store'), checkoutPayload())->assertSessionHasNoErrors();

    expect(Transaction::count())->toBe(2);
});

test('an order past its deadline does not block the next one, even before the scheduler runs', function () {
    $product = sellable(stock: 5);
    $customer = buyerWithCart([[$product, 5]]);
    $this->post(route('checkout.store'), checkoutPayload());
    $first = Transaction::sole();
    CarbonImmutable::setTestNow(now()->addHours(25));
    $customer->cartItems()->create(['product_id' => $product->id, 'quantity' => 5]);

    // Its stock comes back first, so the same units can be ordered again.
    $this->get(route('checkout'))->assertOk()->assertInertia(fn ($page) => $page->where('unpaidOrderCode', null));
    $this->post(route('checkout.store'), checkoutPayload())->assertSessionHasNoErrors();

    expect($first->fresh()->order_status)->toBe(OrderStatus::Kedaluwarsa)
        ->and(Transaction::count())->toBe(2)
        ->and($product->fresh()->stock)->toBe(0);
});
