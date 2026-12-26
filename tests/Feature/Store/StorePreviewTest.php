<?php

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
    'customers' => ['admin.store.customers', 'admin/customers'],
    'shipping' => ['admin.store.shipping', 'admin/shipping'],
    'old page changes' => ['admin.store.preview', 'admin/store-changes-preview'],
]);
