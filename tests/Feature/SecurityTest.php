<?php

use Illuminate\Support\Facades\Route;
use Tests\Support\CanonicalDataset;

test('the only public write endpoints are the buyer ones and the signed payment notification', function () {
    $writes = collect(Route::getRoutes()->getRoutes())
        ->filter(fn ($route) => array_intersect($route->methods(), ['POST', 'PUT', 'PATCH', 'DELETE']) !== [])
        ->reject(fn ($route) => str_starts_with($route->uri(), 'admin/') || in_array($route->uri(), ['up', 'storage/{path}'], true));

    $guards = $writes->mapWithKeys(fn ($route) => [
        $route->getName() => array_values(array_intersect(Route::gatherRouteMiddleware($route), ['guest:customer', 'auth:customer'])),
    ])->all();

    expect($guards)->toBe([
        'cart.store' => ['auth:customer'],
        'cart.update' => ['auth:customer'],
        'cart.destroy' => ['auth:customer'],
        'checkout.store' => ['auth:customer'],
        'customer.orders.pay' => ['auth:customer'],
        'customer.register.store' => ['guest:customer'],
        'customer.login.store' => ['guest:customer'],
        'customer.logout' => ['auth:customer'],
        'customer.account.update' => ['auth:customer'],
        'customer.account.address' => ['auth:customer'],
        'customer.account.password' => ['auth:customer'],
        // Proves itself with a signature instead of a login; see PaymentTest.
        'webhooks.midtrans' => [],
    ]);
});

test('every admin write route sits behind auth and active', function () {
    $writes = collect(Route::getRoutes()->getRoutes())
        ->filter(fn ($route) => str_starts_with($route->uri(), 'admin/') && array_intersect($route->methods(), ['POST', 'PUT', 'PATCH', 'DELETE']) !== [])
        ->reject(fn ($route) => $route->getName() === 'admin.login.store');

    foreach ($writes as $route) {
        expect(Route::gatherRouteMiddleware($route))->toContain('auth:web', 'active');
    }
});

test('guests cannot mutate anything', function () {
    foreach ([['post', '/admin/penjualan'], ['post', '/admin/pengeluaran'], ['post', '/admin/kontak'], ['post', '/admin/artikel/gambar'], ['put', '/admin/pengaturan-kontak']] as [$method, $uri]) {
        $this->{$method}($uri)->assertRedirect(route('admin.login'));
    }
});

test('security headers are sent; admin pages cannot be framed', function () {
    $public = $this->get(route('home'));
    $public->assertHeader('X-Content-Type-Options', 'nosniff')->assertHeader('Referrer-Policy', 'strict-origin-when-cross-origin')->assertHeader('X-Frame-Options', 'SAMEORIGIN');

    $this->get(route('admin.login'))->assertHeader('X-Frame-Options', 'DENY');
});

test('shared auth props expose only id, name and email', function () {
    $admin = actingAsAdmin();

    $this->get(route('admin.account'))->assertInertia(fn ($page) => $page->where('auth.user', ['id' => $admin->id, 'name' => $admin->name, 'email' => $admin->email]));
});

test('public pages never expose buyer or financial data', function () {
    $d = CanonicalDataset::seed();

    foreach (['home', 'catalog', 'order', 'gallery', 'articles'] as $name) {
        $content = $this->get(route($name))->getContent();
        expect($content)->not->toContain('Kelompok Tani Makmur')->not->toContain('buyer');
    }
});

test('the playground and admin do not leak the site prop', function () {
    actingAsAdmin();

    $this->get(route('admin.account'))->assertInertia(fn ($page) => $page->where('site', null));
});
