<?php

use App\Models\Customer;
use App\Models\Product;
use App\Models\StockMovement;
use Illuminate\Support\Str;
use Inertia\Testing\AssertableInertia as Assert;

function adjustmentPayload(array $overrides = []): array
{
    return [
        'submission_token' => (string) Str::uuid(),
        'direction' => 'add',
        'quantity' => 100,
        'note' => 'Stok awal',
        ...$overrides,
    ];
}

function productFormPayload(array $overrides = []): array
{
    return [
        'name' => 'Bibit Aren', 'category' => 'Perkebunan', 'unit' => 'polybag', 'base_price' => 8000,
        'availability' => 'tersedia', 'is_listed' => true, 'is_featured' => false, 'show_bulk_whatsapp' => true,
        ...$overrides,
    ];
}

test('adding and subtracting stock records who did it and the balance after', function () {
    $admin = actingAsAdmin();
    $product = Product::factory()->create();

    $this->post(route('admin.store.stock.adjust', $product), adjustmentPayload())->assertSessionHasNoErrors();
    $this->post(route('admin.store.stock.adjust', $product), adjustmentPayload(['direction' => 'subtract', 'quantity' => 30, 'note' => null]))->assertSessionHasNoErrors();

    expect($product->fresh()->stock)->toBe(70)
        ->and(StockMovement::orderBy('id')->get()->map(fn (StockMovement $m) => [$m->delta, $m->balance_after, $m->user_id, $m->note])->all())
        ->toBe([[100, 100, $admin->id, 'Stok awal'], [-30, 70, $admin->id, null]]);
});

test('a repeated submission changes stock only once', function () {
    actingAsAdmin();
    $product = Product::factory()->create();
    $payload = adjustmentPayload();

    $this->post(route('admin.store.stock.adjust', $product), $payload)->assertSessionHasNoErrors();
    $this->post(route('admin.store.stock.adjust', $product), $payload)->assertSessionHasNoErrors();

    expect($product->fresh()->stock)->toBe(100)->and(StockMovement::count())->toBe(1);
});

test('an invalid adjustment changes nothing', function (array $overrides, string $field) {
    actingAsAdmin();
    $product = Product::factory()->create();

    $this->post(route('admin.store.stock.adjust', $product), adjustmentPayload($overrides))->assertSessionHasErrors($field);

    expect($product->fresh()->stock)->toBe(0)->and(StockMovement::count())->toBe(0);
})->with([
    'zero quantity' => [['quantity' => 0], 'quantity'],
    'negative quantity' => [['quantity' => -5], 'quantity'],
    'fraction' => [['quantity' => 1.5], 'quantity'],
    'unknown direction' => [['direction' => 'set'], 'direction'],
    'no token' => [['submission_token' => null], 'submission_token'],
]);

test('an archived product cannot be adjusted', function () {
    actingAsAdmin();
    $product = Product::factory()->archived()->create();

    $this->post(route('admin.store.stock.adjust', $product), adjustmentPayload())->assertNotFound();
});

test('guests and buyers cannot adjust stock', function () {
    $product = Product::factory()->create();

    $this->post(route('admin.store.stock.adjust', $product), adjustmentPayload())->assertRedirect(route('admin.login'));
    $this->actingAs(Customer::factory()->create(), 'customer')
        ->post(route('admin.store.stock.adjust', $product), adjustmentPayload())
        ->assertRedirect(route('admin.login'));

    expect($product->fresh()->stock)->toBe(0);
});

test('the stock page lists active products with their history, newest first', function () {
    $admin = actingAsAdmin();
    $product = Product::factory()->create(['name' => 'Aren', 'weight_grams' => 350]);
    Product::factory()->archived()->create();

    $this->post(route('admin.store.stock.adjust', $product), adjustmentPayload(['quantity' => 40]));
    $this->post(route('admin.store.stock.adjust', $product), adjustmentPayload(['direction' => 'subtract', 'quantity' => 1, 'note' => 'Mati']));

    $this->get(route('admin.store.stock'))->assertInertia(fn (Assert $page) => $page
        ->component('admin/stock')
        ->has('items', 1)
        ->where('items.0.stock', 39)
        ->where('items.0.weightGrams', 350)
        ->has('items.0.movements', 2)
        ->where('items.0.movements.0.delta', -1)
        ->where('items.0.movements.0.balance', 39)
        ->where('items.0.movements.0.label', 'Penyesuaian')
        ->where('items.0.movements.0.actor', $admin->name)
        ->where('items.0.movements.0.note', 'Mati'));
});

test('the product form saves weight and size but never stock', function () {
    actingAsAdmin();
    $product = Product::factory()->create();

    $this->put(route('admin.catalog.update', $product), productFormPayload([
        'weight_grams' => '350', 'length_cm' => '15', 'width_cm' => '15', 'height_cm' => '40', 'stock' => 999,
    ]))->assertSessionHasNoErrors();

    $product->refresh();
    expect([$product->weight_grams, $product->length_cm, $product->width_cm, $product->height_cm, $product->stock])
        ->toBe([350, 15, 15, 40, 0]);

    $this->put(route('admin.catalog.update', $product), productFormPayload(['weight_grams' => '', 'length_cm' => '']))->assertSessionHasNoErrors();
    expect($product->fresh()->weight_grams)->toBeNull()->and($product->fresh()->length_cm)->toBeNull();
});

test('weight and size must be positive whole numbers', function (string $field, mixed $value) {
    actingAsAdmin();
    $product = Product::factory()->create();

    $this->put(route('admin.catalog.update', $product), productFormPayload([$field => $value]))->assertSessionHasErrors($field);
})->with([
    ['weight_grams', 0],
    ['weight_grams', -1],
    ['weight_grams', '1.5'],
    ['length_cm', 0],
    ['width_cm', 'lebar'],
    ['height_cm', 100000],
]);
