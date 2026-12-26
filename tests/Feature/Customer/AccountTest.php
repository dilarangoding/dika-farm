<?php

use App\Models\Customer;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;

/** Logs in through the real form, so the default guard stays as it is in production. */
function loginAsCustomer(?Customer $customer = null): Customer
{
    $customer ??= Customer::factory()->create();
    test()->post(route('customer.login.store'), ['email' => $customer->email, 'password' => 'password']);

    return $customer;
}

/** @return array<string, string> */
function profile(Customer $customer, array $overrides = []): array
{
    return ['name' => $customer->name, 'email' => $customer->email, 'phone' => $customer->phone, ...$overrides];
}

test('the account page shows only the logged-in buyer', function () {
    Customer::factory()->create(['name' => 'Rina Wati']);
    loginAsCustomer(Customer::factory()->create(['name' => 'Budi Santoso', 'email' => 'budi@example.com', 'phone' => '6281234567890']));

    $this->get(route('customer.account'))->assertOk()->assertInertia(fn ($page) => $page
        ->component('public/account')
        ->where('customer', ['name' => 'Budi Santoso', 'email' => 'budi@example.com', 'phone' => '0812 3456 7890', 'address' => '', 'areaId' => null, 'areaLabel' => null])
        ->where('auth.customer.name', 'Budi Santoso')
        ->where('auth.user', null));
});

test('a buyer updates their own name, number and address', function () {
    $other = Customer::factory()->create()->fresh();
    $customer = loginAsCustomer();

    $this->put(route('customer.account.update'), profile($customer, ['name' => 'Nama Baru', 'phone' => '+62 813-0000-1111', 'id' => $other->id]))
        ->assertSessionHasNoErrors();
    $this->put(route('customer.account.address'), ['address' => 'Jl. Kebun 1, Cilongok'])
        ->assertSessionHasNoErrors();

    expect($customer->fresh())
        ->name->toBe('Nama Baru')
        ->phone->toBe('6281300001111')
        ->address->toBe('Jl. Kebun 1, Cilongok')
        ->and($other->fresh()->getAttributes())->toBe($other->getAttributes());
});

test('a buyer cannot take another buyer email or number', function () {
    Customer::factory()->create(['email' => 'rina@example.com', 'phone' => '6281255557781']);
    $customer = loginAsCustomer();

    $this->put(route('customer.account.update'), profile($customer, ['email' => 'RINA@example.com', 'phone' => '081255557781', 'current_password' => 'password']))
        ->assertSessionHasErrors(['email' => 'Email sudah terdaftar.', 'phone' => 'Nomor WhatsApp sudah terdaftar.']);

    expect($customer->fresh()->email)->toBe($customer->email);
});

test('changing the email requires the current password', function () {
    $customer = loginAsCustomer();

    $this->put(route('customer.account.update'), profile($customer, ['email' => 'baru@example.com']))
        ->assertSessionHasErrors(['current_password' => 'Kata sandi sekarang wajib diisi.']);
    $this->put(route('customer.account.update'), profile($customer, ['email' => 'baru@example.com', 'current_password' => 'salah']))
        ->assertSessionHasErrors(['current_password' => 'Kata sandi sekarang salah.']);
    expect($customer->fresh()->email)->toBe($customer->email);

    $this->put(route('customer.account.update'), profile($customer, ['email' => 'baru@example.com', 'current_password' => 'password']))
        ->assertSessionHasNoErrors();
    expect($customer->fresh()->email)->toBe('baru@example.com');
});

test('a password change needs the current one and keeps this session', function () {
    $customer = loginAsCustomer();
    $change = ['password' => 'sandi-yang-baru', 'password_confirmation' => 'sandi-yang-baru'];

    $this->put(route('customer.account.password'), ['current_password' => 'salah', ...$change])
        ->assertSessionHasErrors(['current_password' => 'Kata sandi sekarang salah.']);
    $this->put(route('customer.account.password'), ['current_password' => 'password', ...$change])
        ->assertSessionHasNoErrors();

    expect(Hash::check('sandi-yang-baru', $customer->fresh()->password))->toBeTrue();

    Auth::forgetGuards();
    $this->get(route('customer.account'))->assertOk();
});

test('a password set from the command line ends the open session', function () {
    $customer = loginAsCustomer(Customer::factory()->create(['email' => 'budi@example.com']));
    $token = $customer->remember_token;
    $this->get(route('customer.account'))->assertOk();

    $this->artisan('dikafarm:set-customer-password', ['email' => 'Budi@example.com'])
        ->expectsQuestion('Kata sandi baru (min. 8 karakter)', 'sandi-dari-admin')
        ->assertSuccessful();

    expect(Hash::check('sandi-dari-admin', $customer->fresh()->password))->toBeTrue()
        ->and($customer->fresh()->remember_token)->not->toBe($token);

    Auth::forgetGuards();
    $this->get(route('customer.account'))->assertRedirect(route('customer.login'));
});

test('the command refuses an unknown buyer and a short password', function () {
    $customer = Customer::factory()->create(['email' => 'budi@example.com']);

    $this->artisan('dikafarm:set-customer-password', ['email' => 'siapa@example.com'])->assertFailed();
    $this->artisan('dikafarm:set-customer-password', ['email' => 'budi@example.com'])
        ->expectsQuestion('Kata sandi baru (min. 8 karakter)', 'pendek')
        ->assertFailed();

    expect($customer->fresh()->password)->toBe($customer->password);
});

test('profile and password changes are limited per buyer', function (string $route) {
    loginAsCustomer();

    foreach (range(1, 10) as $attempt) {
        $this->put(route($route), [])->assertRedirect();
    }

    $this->put(route($route), [])->assertTooManyRequests();
})->with(['customer.account.update', 'customer.account.password']);
