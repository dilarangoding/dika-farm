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
]);
