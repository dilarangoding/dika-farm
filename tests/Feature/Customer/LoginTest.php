<?php

use App\Models\Customer;
use App\Models\User;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\RateLimiter;

beforeEach(function () {
    RateLimiter::clear('customer-login-ip|127.0.0.1');
    RateLimiter::clear('login-ip|127.0.0.1');
});

test('valid credentials log the buyer in', function () {
    $customer = Customer::factory()->create(['email' => 'budi@example.com']);

    $this->post(route('customer.login.store'), ['email' => 'BUDI@example.com', 'password' => 'password'])
        ->assertRedirect(route('customer.account'));

    $this->assertAuthenticatedAs($customer, 'customer');
});

test('failures show one message for unknown email and wrong password', function (string $email, string $password) {
    Customer::factory()->create(['email' => 'budi@example.com']);

    $this->post(route('customer.login.store'), ['email' => $email, 'password' => $password])
        ->assertSessionHasErrors(['email' => 'Email atau kata sandi tidak cocok.']);

    $this->assertGuest('customer');
})->with(['unknown email' => ['siapa@example.com', 'password'], 'wrong password' => ['budi@example.com', 'salah']]);

test('an administrator account cannot log in as a buyer', function () {
    User::factory()->create(['email' => 'owner@example.com']);

    $this->post(route('customer.login.store'), ['email' => 'owner@example.com', 'password' => 'password'])
        ->assertSessionHasErrors('email');

    $this->assertGuest('customer');
    expect(Auth::guard('web')->check())->toBeFalse();
});

test('the sixth failed attempt in a minute is throttled without locking the admin login', function () {
    Customer::factory()->create(['email' => 'owner@example.com']);
    $admin = User::factory()->create(['email' => 'owner@example.com']);

    foreach (range(1, 5) as $_) {
        $this->post(route('customer.login.store'), ['email' => 'owner@example.com', 'password' => 'salah']);
    }

    $this->post(route('customer.login.store'), ['email' => 'owner@example.com', 'password' => 'password'])
        ->assertSessionHasErrors('email');
    $this->assertGuest('customer');

    $this->post(route('admin.login.store'), ['email' => 'owner@example.com', 'password' => 'password']);
    $this->assertAuthenticatedAs($admin, 'web');
});

test('logout ends the buyer session', function () {
    $customer = Customer::factory()->create(['email' => 'budi@example.com']);
    $this->post(route('customer.login.store'), ['email' => $customer->email, 'password' => 'password']);

    $this->post(route('customer.logout'))->assertRedirect(route('customer.login'));

    $this->assertGuest('customer');
    $this->get(route('customer.account'))->assertRedirect(route('customer.login'));
});

test('a buyer returns to the page that asked for the login', function () {
    $customer = Customer::factory()->create();
    $this->get(route('cart'))->assertRedirect(route('customer.login'));

    $this->post(route('customer.login.store'), ['email' => $customer->email, 'password' => 'password'])
        ->assertRedirect(route('cart'));
});

test('a remembered admin page is not followed after a buyer logs in, and the reverse', function () {
    $customer = Customer::factory()->create();
    User::factory()->create(['email' => 'owner@example.com']);

    $this->get(route('admin.transactions'))->assertRedirect(route('admin.login'));
    $this->post(route('customer.login.store'), ['email' => $customer->email, 'password' => 'password'])
        ->assertRedirect(route('customer.account'));

    $this->post(route('customer.logout'));
    $this->get(route('cart'))->assertRedirect(route('customer.login'));
    $this->post(route('admin.login.store'), ['email' => 'owner@example.com', 'password' => 'password'])
        ->assertRedirect(route('admin.dashboard'));
});
