<?php

use App\Models\BusinessSettings;
use App\Models\Contact;
use Inertia\Testing\AssertableInertia as Assert;

test('settings page lists settings and contacts', function () {
    actingAsAdmin();
    Contact::factory()->count(2)->create();

    $this->get(route('admin.contactSettings'))
        ->assertInertia(fn (Assert $page) => $page
            ->component('admin/contact-settings')
            ->has('settings')
            ->has('contacts', 2));
});

test('the settings row exists once and is empty after migration', function () {
    expect(BusinessSettings::query()->count())->toBe(1)
        ->and(BusinessSettings::current()->address)->toBeNull();
});

test('settings can be updated with validation of urls, handles and quantity rules', function () {
    actingAsAdmin();

    $payload = [
        'address' => 'Jl. Contoh', 'directions_url' => 'https://maps.example.com/x',
        'instagram_handle' => '@dikafarm', 'order_min_quantity' => 10, 'order_max_quantity' => 200, 'order_quantity_step' => 10,
    ];

    $this->put(route('admin.contactSettings.update'), $payload)->assertSessionHasNoErrors();

    $settings = BusinessSettings::current();
    expect($settings->instagram_handle)->toBe('dikafarm')
        ->and($settings->order_max_quantity)->toBe(200);

    $this->put(route('admin.contactSettings.update'), [...$payload, 'directions_url' => 'http://insecure.test'])
        ->assertSessionHasErrors('directions_url');
    $this->put(route('admin.contactSettings.update'), [...$payload, 'order_max_quantity' => 5])
        ->assertSessionHasErrors('order_max_quantity');
    $this->put(route('admin.contactSettings.update'), [...$payload, 'instagram_handle' => 'bad handle!'])
        ->assertSessionHasErrors('instagram_handle');
});

test('contact numbers are normalized and duplicates rejected', function () {
    actingAsAdmin();

    $this->post(route('admin.contacts.store'), ['name' => 'Pak Dika', 'whatsapp' => '0813 2735 7697', 'is_active' => true])
        ->assertSessionHasNoErrors();

    expect(Contact::first()->whatsapp_number)->toBe('6281327357697');

    $this->post(route('admin.contacts.store'), ['name' => 'Lain', 'whatsapp' => '+62 813-2735-7697', 'is_active' => false])
        ->assertSessionHasErrors('whatsapp');
});

test('a contact cannot be activated without a valid number', function () {
    actingAsAdmin();

    $this->post(route('admin.contacts.store'), ['name' => 'Tanpa nomor', 'is_active' => true])
        ->assertSessionHasErrors('is_active');
    $this->post(route('admin.contacts.store'), ['name' => 'Nomor salah', 'whatsapp' => '123', 'is_active' => false])
        ->assertSessionHasErrors('whatsapp');
    $this->post(route('admin.contacts.store'), ['name' => 'Draf', 'is_active' => false])
        ->assertSessionHasNoErrors();
});

test('only active contacts reach the public site prop and are matched by id', function () {
    $active = Contact::factory()->active()->create(['position' => 2]);
    Contact::factory()->create(['name' => 'Tidak aktif']);
    $first = Contact::factory()->active()->create(['position' => 1]);

    $this->get(route('contact'))
        ->assertInertia(fn (Assert $page) => $page
            ->has('site.contacts', 2)
            ->where('site.contacts.0.id', $first->id)
            ->where('site.contacts.1.id', $active->id));
});

test('contacts can be reordered, updated and deleted', function () {
    actingAsAdmin();
    [$a, $b] = Contact::factory()->count(2)->create();

    $this->patch(route('admin.contacts.reorder'), ['ids' => [$b->id, $a->id]])->assertSessionHasNoErrors();
    expect($b->fresh()->position)->toBe(1)->and($a->fresh()->position)->toBe(2);

    $this->put(route('admin.contacts.update', $a), ['name' => 'Baru', 'is_active' => false])->assertSessionHasNoErrors();
    expect($a->fresh()->name)->toBe('Baru');

    $this->delete(route('admin.contacts.destroy', $a))->assertRedirect();
    expect(Contact::find($a->id))->toBeNull();
});

test('admin settings routes reject guests', function () {
    $this->put(route('admin.contactSettings.update'), [])->assertRedirect(route('admin.login'));
});
