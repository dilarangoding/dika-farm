<?php

use App\Models\User;

test('create-admin creates an account', function () {
    $this->artisan('dikafarm:create-admin', ['--name' => 'Pemilik', '--email' => 'Pemilik@Example.com'])
        ->expectsQuestion('Kata sandi (min. 10 karakter, huruf dan angka)', 'Sup3rSecretPass')
        ->assertSuccessful();

    expect(User::where('email', 'pemilik@example.com')->exists())->toBeTrue();
});

test('the last active administrator cannot be deactivated', function () {
    $only = User::factory()->create();

    $this->artisan('dikafarm:deactivate-admin', ['email' => $only->email])->assertFailed();
    expect($only->fresh()->deleted_at)->toBeNull();
});

test('an administrator can be deactivated and reactivated', function () {
    User::factory()->create();
    $other = User::factory()->create();

    $this->artisan('dikafarm:deactivate-admin', ['email' => $other->email])->assertSuccessful();
    expect(User::find($other->id))->toBeNull();

    $this->artisan('dikafarm:reactivate-admin', ['email' => $other->email])->assertSuccessful();
    expect(User::find($other->id))->not->toBeNull();
});
