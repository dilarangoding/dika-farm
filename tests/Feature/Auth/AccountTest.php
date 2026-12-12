<?php

use Illuminate\Support\Facades\Hash;

test('the account page renders', function () {
    actingAsAdmin();

    $this->get(route('admin.account'))->assertOk();
});

test('password change requires the current password', function () {
    $user = actingAsAdmin();

    $this->put(route('admin.account.password'), [
        'current_password' => 'wrong', 'password' => 'NewPassw0rd123', 'password_confirmation' => 'NewPassw0rd123',
    ])->assertSessionHasErrors('current_password');

    $this->put(route('admin.account.password'), [
        'current_password' => 'password', 'password' => 'NewPassw0rd123', 'password_confirmation' => 'NewPassw0rd123',
    ])->assertSessionHasNoErrors();

    expect(Hash::check('NewPassw0rd123', $user->fresh()->password))->toBeTrue();
});

test('changing the email requires the current password', function () {
    $user = actingAsAdmin();

    $this->put(route('admin.account.update'), ['name' => 'Baru', 'email' => 'baru@example.com'])
        ->assertSessionHasErrors('current_password');

    $this->put(route('admin.account.update'), ['name' => 'Baru', 'email' => 'baru@example.com', 'current_password' => 'password'])
        ->assertSessionHasNoErrors();

    expect($user->fresh()->email)->toBe('baru@example.com');
});

test('renaming does not need the password', function () {
    $user = actingAsAdmin();

    $this->put(route('admin.account.update'), ['name' => 'Nama Baru', 'email' => $user->email])
        ->assertSessionHasNoErrors();

    expect($user->fresh()->name)->toBe('Nama Baru');
});
