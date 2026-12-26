<?php

use App\Actions\Orders\PlaceOrder;
use App\Models\Customer;
use Illuminate\Support\Str;

it('renders the sliced admin order pages for an administrator only', function () {
    $customer = Customer::factory()->create();
    $customer->cartItems()->create(['product_id' => sellable()->id, 'quantity' => 1]);
    $code = app(PlaceOrder::class)->execute($customer, (string) Str::uuid(), null)->order_code;
    $list = route('admin.orders.index');
    $detail = route('admin.orders.show', $code);

    $this->get($list)->assertRedirect(route('admin.login'));
    $this->get($detail)->assertRedirect(route('admin.login'));

    actingAsAdmin();

    $this->get($list)->assertOk()->assertInertia(fn ($page) => $page->component('admin/orders'));
    $this->get($detail)->assertOk()->assertInertia(fn ($page) => $page
        ->component('admin/order-detail')
        ->where('order.code', $code));
});

it('renders a sliced admin store page for an administrator only', function (string $route, string $component) {
    $this->get(route($route))->assertRedirect(route('admin.login'));

    actingAsAdmin();

    $this->get(route($route))
        ->assertOk()
        ->assertInertia(fn ($page) => $page->component($component));
})->with([
    'customers' => ['admin.store.customers', 'admin/customers'],
    'old page changes' => ['admin.store.preview', 'admin/store-changes-preview'],
]);
