<?php

use App\Enums\Availability;
use App\Models\BusinessSettings;
use App\Models\CartItem;
use App\Models\Customer;
use App\Models\Product;
use Inertia\Testing\AssertableInertia as Assert;

function actingAsBuyer(?Customer $customer = null): Customer
{
    $customer ??= Customer::factory()->create();
    test()->actingAs($customer, 'customer');

    return $customer;
}

function sellable(int $stock = 100, int $price = 5000, array $attributes = []): Product
{
    return Product::factory()->create(['stock' => $stock, 'base_price' => $price, ...$attributes]);
}

test('a guest adding to the cart is sent to the login and then back to the product', function () {
    $product = sellable();
    $page = route('product', $product->slug);

    $this->from($page)->post(route('cart.store'), ['product_id' => $product->id, 'quantity' => 2])
        ->assertRedirect(route('customer.login'));

    $customer = Customer::factory()->create();
    $this->post(route('customer.login.store'), ['email' => $customer->email, 'password' => 'password'])
        ->assertRedirect($page);

    expect(CartItem::count())->toBe(0);
});

test('adding the same product again adds to its quantity, up to the stock', function () {
    $customer = actingAsBuyer();
    $product = sellable(stock: 10);

    $this->post(route('cart.store'), ['product_id' => $product->id, 'quantity' => 6])->assertSessionHasNoErrors();
    $this->post(route('cart.store'), ['product_id' => $product->id, 'quantity' => 4])->assertSessionHasNoErrors();
    $this->post(route('cart.store'), ['product_id' => $product->id, 'quantity' => 1])
        ->assertSessionHasErrors(['quantity' => 'Stok tinggal 10. Kurangi jumlahnya. Di keranjang sudah ada 10.']);

    expect($customer->cartItems()->sole()->quantity)->toBe(10)
        // The cart holds no stock: only an order does.
        ->and($product->fresh()->stock)->toBe(10);
});

test('a product that cannot be bought online cannot be added', function (array $attributes) {
    actingAsBuyer();
    $product = sellable(attributes: $attributes);

    $this->post(route('cart.store'), ['product_id' => $product->id, 'quantity' => 1])->assertSessionHasErrors('quantity');

    expect(CartItem::count())->toBe(0);
})->with([
    'unlisted' => [['is_listed' => false]],
    'archived' => [['archived_at' => '2026-12-01 00:00:00']],
    'masa semai' => [['availability' => Availability::MasaSemai]],
    'habis' => [['availability' => Availability::Habis]],
    'no price' => [['base_price' => 0]],
    'no stock' => [['stock' => 0]],
    'negative stock' => [['stock' => -5]],
]);

test('the quantity rules of the business apply per product', function (int $quantity, bool $allowed) {
    actingAsBuyer();
    BusinessSettings::current()->update(['order_min_quantity' => 10, 'order_max_quantity' => 30, 'order_quantity_step' => 5]);
    $product = sellable(stock: 100);

    $response = $this->post(route('cart.store'), ['product_id' => $product->id, 'quantity' => $quantity]);

    $allowed ? $response->assertSessionHasNoErrors() : $response->assertSessionHasErrors('quantity');
    expect(CartItem::count())->toBe($allowed ? 1 : 0);
})->with([
    'below minimum' => [5, false],
    'minimum' => [10, true],
    'off the step' => [12, false],
    'on the step' => [15, true],
    'above maximum' => [35, false],
]);

test('the cart shows current prices and flags items that can no longer be bought', function () {
    actingAsBuyer();
    $kept = sellable(stock: 50, price: 5000);
    $short = sellable(stock: 50);
    $this->post(route('cart.store'), ['product_id' => $kept->id, 'quantity' => 2]);
    $this->post(route('cart.store'), ['product_id' => $short->id, 'quantity' => 20]);

    $kept->forceFill(['base_price' => 7000])->save();
    $short->forceFill(['stock' => 12])->save();

    $this->get(route('cart'))->assertInertia(fn (Assert $page) => $page
        ->component('public/cart')
        ->where('items.0.price', 7000)
        ->where('items.0.problem', null)
        ->where('items.1.problem', 'Stok tinggal 12. Kurangi jumlahnya.')
        ->where('hasProblem', true)
        ->where('cartCount', 2));

    $this->get(route('checkout'))->assertRedirect(route('cart'));
});

test('the cart keeps a lowered quantity even while it is still too high', function () {
    $customer = actingAsBuyer();
    $product = sellable(stock: 50);
    $this->post(route('cart.store'), ['product_id' => $product->id, 'quantity' => 20]);
    $product->forceFill(['stock' => 12])->save();

    $this->put(route('cart.update'), ['items' => [['slug' => $product->slug, 'quantity' => 19]]])->assertSessionHasNoErrors();

    expect($customer->cartItems()->sole()->quantity)->toBe(19);
});

test('changing and removing items only ever touches the own cart', function () {
    $product = sellable();
    $other = CartItem::factory()->create(['product_id' => $product->id, 'quantity' => 9]);
    $customer = actingAsBuyer();

    // Updating never adds an item.
    $this->put(route('cart.update'), ['items' => [['slug' => $product->slug, 'quantity' => 3]]]);
    expect($customer->cartItems()->count())->toBe(0);

    $this->post(route('cart.store'), ['product_id' => $product->id, 'quantity' => 2]);
    $this->put(route('cart.update'), ['items' => [['slug' => $product->slug, 'quantity' => 5]]]);
    expect($customer->cartItems()->sole()->quantity)->toBe(5);

    $this->delete(route('cart.destroy', $product->slug))->assertRedirect();

    expect($customer->cartItems()->count())->toBe(0)
        ->and($other->fresh()->quantity)->toBe(9);
});

test('Detail Produk publishes the stock, never below zero, and the quantity rules', function (int $stock, int $shown) {
    BusinessSettings::current()->update(['order_min_quantity' => 2]);
    $product = sellable(stock: $stock);

    $this->get(route('product', $product->slug))->assertInertia(fn (Assert $page) => $page
        ->component('public/product-detail')
        ->where('stock', $shown)
        ->where('orderRules.min', 2)
        ->where('cartCount', 0));
})->with(['in stock' => [240, 240], 'oversold by manual sales' => [-8, 0]]);
