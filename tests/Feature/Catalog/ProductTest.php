<?php

use App\Enums\Availability;
use App\Models\BusinessSettings;
use App\Models\Product;
use Inertia\Testing\AssertableInertia as Assert;

function productPayload(array $overrides = []): array
{
    return [
        'name' => 'Bibit Aren', 'category' => 'Perkebunan', 'unit' => 'polybag', 'base_price' => 8000,
        'availability' => 'tersedia', 'is_listed' => true, 'is_featured' => false, 'show_bulk_whatsapp' => true,
        ...$overrides,
    ];
}

test('a product is created with a generated immutable slug', function () {
    actingAsAdmin();

    $response = $this->post(route('admin.catalog.store'), productPayload());
    $product = Product::firstWhere('name', 'Bibit Aren');

    $response->assertRedirect(route('admin.catalogEdit', $product));
    expect($product->slug)->toBe('bibit-aren');

    $this->put(route('admin.catalog.update', $product), productPayload(['name' => 'Aren Unggul']))->assertSessionHasNoErrors();
    expect($product->fresh()->slug)->toBe('bibit-aren')->and($product->fresh()->name)->toBe('Aren Unggul');

    $this->post(route('admin.catalog.store'), productPayload());
    expect(Product::where('name', 'Bibit Aren')->first()->slug)->toBe('bibit-aren-2');
});

test('product validation rejects bad enum, negative or fractional price', function () {
    actingAsAdmin();

    $this->post(route('admin.catalog.store'), productPayload(['availability' => 'stok']))->assertSessionHasErrors('availability');
    $this->post(route('admin.catalog.store'), productPayload(['base_price' => -1]))->assertSessionHasErrors('base_price');
    $this->post(route('admin.catalog.store'), productPayload(['base_price' => 10.5]))->assertSessionHasErrors('base_price');
    $this->post(route('admin.catalog.store'), productPayload(['name' => '']))->assertSessionHasErrors('name');
});

test('featuring assigns an order and un-featuring clears it', function () {
    actingAsAdmin();
    $product = Product::factory()->create();

    $this->patch(route('admin.catalog.visibility', $product), ['is_featured' => true]);
    expect($product->fresh()->featured_position)->toBe(1);

    $this->patch(route('admin.catalog.visibility', $product), ['is_featured' => false]);
    expect($product->fresh()->featured_position)->toBeNull();
});

test('archiving removes the product from admin and public lists but keeps the record', function () {
    $admin = actingAsAdmin();
    $product = Product::factory()->create();

    $this->post(route('admin.catalog.archive', $product))->assertRedirect(route('admin.catalog'));

    $product->refresh();
    expect($product->archived_at)->not->toBeNull()->and($product->archived_by)->toBe($admin->id);

    $this->get(route('admin.catalog'))->assertInertia(fn (Assert $page) => $page->has('products', 0));
    $this->get(route('product', $product->slug))->assertNotFound();
    $this->get(route('admin.catalogEdit', $product))->assertNotFound();
});

test('the public catalog shows only listed, non-archived products', function () {
    Product::factory()->count(2)->create();
    Product::factory()->unlisted()->create();
    Product::factory()->archived()->create();

    $this->get(route('catalog'))->assertInertia(fn (Assert $page) => $page->component('public/catalog')->has('products', 2));
});

test('unlisted and archived product pages are 404, visible ones render with availability', function () {
    $visible = Product::factory()->availability(Availability::Terbatas)->create(['stock' => 5]);
    $hidden = Product::factory()->unlisted()->create();

    $this->get(route('product', $visible->slug))
        ->assertInertia(fn (Assert $page) => $page->component('public/product-detail')->where('product.availability', 'terbatas'));
    $this->get(route('product', $hidden->slug))->assertNotFound();
});

test('the homepage lists featured visible products in order, at most four', function () {
    Product::factory()->featured(2)->create(['name' => 'Kedua']);
    Product::factory()->featured(1)->create(['name' => 'Pertama']);
    Product::factory()->featured(3)->unlisted()->create();
    Product::factory()->create();

    $this->get(route('home'))->assertInertia(fn (Assert $page) => $page
        ->has('featuredProducts', 2)->where('featuredProducts.0.name', 'Pertama'));
});

test('the order page exposes the public quantity rules and resolves the selected slug', function () {
    $product = Product::factory()->create();
    BusinessSettings::current()->update(['order_min_quantity' => 10, 'order_max_quantity' => 100, 'order_quantity_step' => 5]);

    $this->get(route('order', ['produk' => $product->slug]))->assertInertia(fn (Assert $page) => $page
        ->where('rules', ['min' => 10, 'max' => 100, 'step' => 5])
        ->where('selectedSlug', $product->slug));

    $this->get(route('order', ['produk' => 'tidak-ada']))->assertInertia(fn (Assert $page) => $page->where('selectedSlug', null));
});

test('default public quantity rules are min 1, no max, step 1', function () {
    $this->get(route('order'))->assertInertia(fn (Assert $page) => $page->where('rules', ['min' => 1, 'max' => null, 'step' => 1]));
});
