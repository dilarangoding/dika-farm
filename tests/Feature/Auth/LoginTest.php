<?php

use App\Models\User;
use Illuminate\Support\Facades\RateLimiter;

beforeEach(fn () => RateLimiter::clear('login-ip|127.0.0.1'));

test('login page renders for guests', function () {
    $this->get(route('admin.login'))->assertOk();
});

test('valid credentials log in and redirect to the dashboard', function () {
    $user = User::factory()->create(['email' => 'owner@example.com']);

    $this->post(route('admin.login.store'), ['email' => 'OWNER@example.com', 'password' => 'password'])
        ->assertRedirect(route('admin.dashboard'));

    $this->assertAuthenticatedAs($user);
});

test('failures are generic for unknown email, wrong password and deactivated accounts', function () {
    User::factory()->create(['email' => 'a@example.com']);
    User::factory()->create(['email' => 'gone@example.com'])->delete();

    foreach ([['nobody@example.com', 'password'], ['a@example.com', 'wrong'], ['gone@example.com', 'password']] as [$email, $password]) {
        $this->post(route('admin.login.store'), ['email' => $email, 'password' => $password])
            ->assertSessionHasErrors(['email' => 'Email atau kata sandi salah.']);
    }

    $this->assertGuest();
});

test('the sixth failed attempt in a minute is throttled', function () {
    User::factory()->create(['email' => 'a@example.com']);

    foreach (range(1, 5) as $_) {
        $this->post(route('admin.login.store'), ['email' => 'a@example.com', 'password' => 'wrong']);
    }

    $this->post(route('admin.login.store'), ['email' => 'a@example.com', 'password' => 'password'])
        ->assertSessionHasErrors('email');
    $this->assertGuest();
});

test('logout invalidates the session', function () {
    actingAsAdmin();

    $this->post(route('admin.logout'))->assertRedirect(route('admin.login'));
    $this->assertGuest();
});

test('there is no public registration route', function () {
    foreach (['register', 'admin/register', 'admin/daftar', 'forgot-password'] as $path) {
        $this->get('/'.$path)->assertNotFound();
    }
});
