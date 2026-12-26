<?php

use App\Enums\Availability;
use App\Models\Product;
use App\Reports\ReportQuery;
use Inertia\Testing\AssertableInertia as Assert;

test('an orderable product with no stock shows as sold out everywhere, and keeps its setting', function (Availability $set, int $stock, string $shown) {
    config(['inertia.ssr.enabled' => false]);
    $product = Product::factory()->featured()->availability($set)->create(['stock' => $stock]);

    foreach ([route('home') => 'featuredProducts.0', route('catalog') => 'products.0', route('order') => 'products.0', route('product', $product->slug) => 'product'] as $url => $key) {
        $this->get($url)->assertInertia(fn (Assert $page) => $page->where($key.'.availability', $shown));
    }

    actingAsAdmin();
    $this->get(route('admin.catalog'))->assertInertia(fn (Assert $page) => $page->where('products.0.availability', $shown));
    $this->get(route('admin.store.stock'))->assertInertia(fn (Assert $page) => $page->where('items.0.availability', $shown));
    // The edit form still shows what the admin chose.
    $this->get(route('admin.catalogEdit', $product))->assertInertia(fn (Assert $page) => $page->where('product.availability', $set->value));

    expect($product->fresh()->availability)->toBe($set);
})->with([
    'available, none left' => [Availability::Tersedia, 0, 'habis'],
    'limited, below zero' => [Availability::Terbatas, -3, 'habis'],
    'available, some left' => [Availability::Tersedia, 4, 'tersedia'],
    'still being grown' => [Availability::MasaSemai, 0, 'masa_semai'],
]);

test('the dashboard lists a product that ran out as needing attention', function () {
    $empty = Product::factory()->create(['name' => 'Aren', 'stock' => 0]);
    Product::factory()->create(['name' => 'Kopi', 'stock' => 9]);
    expect(ReportQuery::dashboard()['stockAttention'])->toBe([['id' => $empty->id, 'name' => 'Aren', 'availability' => 'habis']]);
});
