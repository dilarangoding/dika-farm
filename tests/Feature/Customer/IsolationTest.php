<?php

use App\Models\Customer;
use Illuminate\Routing\Route as RoutingRoute;
use Illuminate\Support\Facades\Route;

/** @return list<RoutingRoute> */
function routesNamed(string $prefix): array
{
    return collect(Route::getRoutes()->getRoutes())
        ->filter(fn (RoutingRoute $route) => str_starts_with((string) $route->getName(), $prefix))
        ->values()
        ->all();
}

test('a logged-in buyer cannot reach any admin route, whatever the method', function () {
    $customer = Customer::factory()->create();
    $this->post(route('customer.login.store'), ['email' => $customer->email, 'password' => 'password']);
    $this->assertAuthenticatedAs($customer, 'customer');

    $routes = array_filter(routesNamed('admin.'), fn (RoutingRoute $route) => ! str_starts_with((string) $route->getName(), 'admin.login'));
    expect($routes)->not->toBeEmpty();

    foreach ($routes as $route) {
        $url = '/'.preg_replace('/\{[^}]+\}/', '1', $route->uri());

        foreach (array_diff($route->methods(), ['HEAD']) as $method) {
            $this->call($method, $url)->assertRedirect(route('admin.login'));
        }
    }
});

test('a logged-in administrator is not treated as a buyer', function (string $route) {
    actingAsAdmin();

    $this->get(route($route))->assertRedirect(route('customer.login'));
    $this->assertGuest('customer');
})->with(['customer.account', 'cart', 'checkout', 'customer.orders.index']);

test('guests are sent to the buyer login from every buyer page', function (string $route) {
    $this->get(route($route, $route === 'customer.orders.show' ? ['orderCode' => 'DF-261225-7K3QXZ'] : []))
        ->assertRedirect(route('customer.login'));
})->with(['customer.account', 'cart', 'checkout', 'customer.orders.index', 'customer.orders.show']);

test('a logged-in buyer is moved away from the register and login forms', function (string $route) {
    $customer = Customer::factory()->create();
    $this->post(route('customer.login.store'), ['email' => $customer->email, 'password' => 'password']);

    $this->get(route($route))->assertRedirect(route('customer.account'));
})->with(['customer.register', 'customer.login']);
