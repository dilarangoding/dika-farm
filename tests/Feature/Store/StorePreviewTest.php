<?php

it('renders a sliced store page', function (string $route, string $component) {
    $this->get(route($route))
        ->assertOk()
        ->assertInertia(fn ($page) => $page->component($component));
})->with([
    'register' => ['customer.register', 'public/register'],
    'login' => ['customer.login', 'public/login'],
    'account' => ['customer.account', 'public/account'],
    'product preview' => ['preview.product', 'public/product-preview'],
    'cart' => ['cart', 'public/cart'],
    'checkout' => ['checkout', 'public/checkout'],
    'orders' => ['customer.orders.index', 'public/my-orders'],
]);

it('passes the order code to the sliced order detail', function () {
    $this->get(route('customer.orders.show', 'DF-261225-7K3QXZ'))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('public/my-order-detail')
            ->where('orderCode', 'DF-261225-7K3QXZ'));
});

it('renders the sliced admin order pages for an administrator only', function () {
    $list = route('admin.orders.index');
    $detail = route('admin.orders.show', 'DF-261225-7K3QXZ');

    $this->get($list)->assertRedirect(route('admin.login'));
    $this->get($detail)->assertRedirect(route('admin.login'));

    actingAsAdmin();

    $this->get($list)->assertOk()->assertInertia(fn ($page) => $page->component('admin/orders'));
    $this->get($detail)->assertOk()->assertInertia(fn ($page) => $page
        ->component('admin/order-detail')
        ->where('orderCode', 'DF-261225-7K3QXZ'));
});

it('renders a sliced admin store page for an administrator only', function (string $route, string $component) {
    $this->get(route($route))->assertRedirect(route('admin.login'));

    actingAsAdmin();

    $this->get(route($route))
        ->assertOk()
        ->assertInertia(fn ($page) => $page->component($component));
})->with([
    'stock' => ['admin.store.stock', 'admin/stock'],
    'customers' => ['admin.store.customers', 'admin/customers'],
    'shipping' => ['admin.store.shipping', 'admin/shipping'],
    'old page changes' => ['admin.store.preview', 'admin/store-changes-preview'],
]);
