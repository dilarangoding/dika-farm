<?php

use App\Models\Customer;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\RateLimiter;

beforeEach(fn () => RateLimiter::clear('customer-register-ip|127.0.0.1'));

/** @return array<string, string> */
function registration(array $overrides = []): array
{
    return [
        'name' => 'Budi Santoso',
        'email' => 'budi@example.com',
        'phone' => '0812 3456 7890',
        'password' => 'rahasia-kebun',
        'password_confirmation' => 'rahasia-kebun',
        ...$overrides,
    ];
}

test('a visitor registers and is logged in as a buyer, not as an administrator', function () {
    $this->post(route('customer.register.store'), registration(['email' => ' Budi@Example.com ']))
        ->assertRedirect(route('customer.account'));

    $customer = Customer::query()->sole();

    expect($customer->email)->toBe('budi@example.com')
        ->and($customer->phone)->toBe('6281234567890')
        ->and(Hash::check('rahasia-kebun', $customer->password))->toBeTrue();
    $this->assertAuthenticatedAs($customer, 'customer');
    expect(Auth::guard('web')->check())->toBeFalse();
    $this->assertDatabaseCount('users', 0);
});

test('a duplicate email is rejected regardless of letter case', function () {
    Customer::factory()->create(['email' => 'budi@example.com']);

    $this->post(route('customer.register.store'), registration(['email' => 'BUDI@example.com']))
        ->assertSessionHasErrors(['email' => 'Email sudah terdaftar.']);

    $this->assertDatabaseCount('customers', 1);
    $this->assertGuest('customer');
});

test('a registered number is rejected in every spelling', function (string $phone) {
    Customer::factory()->create(['phone' => '6281234567890']);

    $this->post(route('customer.register.store'), registration(['phone' => $phone]))
        ->assertSessionHasErrors(['phone' => 'Nomor WhatsApp sudah terdaftar.']);

    $this->assertDatabaseCount('customers', 1);
})->with(['local' => '081234567890', 'international' => '+6281234567890', 'spaced' => '0812-3456-7890', 'bare' => '81234567890']);

test('invalid input is refused with an Indonesian message', function (array $overrides, string $field, string $message) {
    $this->post(route('customer.register.store'), registration($overrides))
        ->assertSessionHasErrors([$field => $message]);

    $this->assertDatabaseCount('customers', 0);
})->with([
    'no name' => [['name' => ''], 'name', 'Nama wajib diisi.'],
    'bad email' => [['email' => 'budi'], 'email', 'Format email tidak valid.'],
    'no number' => [['phone' => ''], 'phone', 'Nomor WhatsApp wajib diisi.'],
    'bad number' => [['phone' => 'telepon'], 'phone', 'Nomor WhatsApp tidak valid.'],
    'short password' => [['password' => 'pendek', 'password_confirmation' => 'pendek'], 'password', 'Kata sandi minimal 8 karakter.'],
    'unconfirmed password' => [['password_confirmation' => 'berbeda-sekali'], 'password', 'Ulangi kata sandi tidak sama.'],
]);

test('registration attempts from one address are limited', function () {
    foreach (range(1, (int) config('dikafarm.registration.max_attempts_per_hour_per_ip')) as $_) {
        $this->post(route('customer.register.store'), registration(['name' => '']));
    }

    $this->post(route('customer.register.store'), registration())->assertSessionHasErrors('email');

    $this->assertDatabaseCount('customers', 0);
});
