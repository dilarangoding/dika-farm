<?php

use App\Models\Product;
use App\Models\ProductImage;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;

beforeEach(function () {
    Storage::fake('public');
    actingAsAdmin();
});

test('a valid image is stored under a generated name and becomes the cover', function () {
    $product = Product::factory()->create();

    $this->post(route('admin.catalog.images.store', $product), ['image' => UploadedFile::fake()->image('foto-asli.jpg', 400, 300)])
        ->assertSessionHasNoErrors();

    $image = $product->images()->first();
    expect($image->position)->toBe(1)->and($image->path)->toStartWith('products/')->not->toContain('foto-asli');
    Storage::disk('public')->assertExists($image->path);
});

test('forbidden types, spoofed content and oversize files are rejected without leaving files', function () {
    $product = Product::factory()->create();

    $this->post(route('admin.catalog.images.store', $product), ['image' => UploadedFile::fake()->create('x.svg', 10, 'image/svg+xml')])
        ->assertSessionHasErrors('image');
    $this->post(route('admin.catalog.images.store', $product), ['image' => UploadedFile::fake()->createWithContent('palsu.jpg', 'bukan gambar')])
        ->assertSessionHasErrors('image');
    $this->post(route('admin.catalog.images.store', $product), ['image' => UploadedFile::fake()->image('besar.jpg')->size(6000)])
        ->assertSessionHasErrors('image');

    expect(Storage::disk('public')->allFiles())->toBeEmpty()->and(ProductImage::count())->toBe(0);
});

test('a sixth photo is rejected and its file is cleaned up', function () {
    $product = Product::factory()->create();

    foreach (range(1, 5) as $i) {
        $this->post(route('admin.catalog.images.store', $product), ['image' => UploadedFile::fake()->image("a{$i}.png")])->assertSessionHasNoErrors();
    }

    $this->post(route('admin.catalog.images.store', $product), ['image' => UploadedFile::fake()->image('enam.png')])
        ->assertSessionHasErrors('image');

    expect(ProductImage::count())->toBe(5)->and(Storage::disk('public')->allFiles())->toHaveCount(5);
});

test('photos can be reordered and the first becomes the cover', function () {
    $product = Product::factory()->create();
    foreach (range(1, 3) as $i) {
        $this->post(route('admin.catalog.images.store', $product), ['image' => UploadedFile::fake()->image("a{$i}.jpg")]);
    }
    $ids = $product->images()->pluck('id')->all();

    $this->patch(route('admin.catalog.images.reorder', $product), ['ids' => array_reverse($ids)])->assertSessionHasNoErrors();

    expect($product->images()->pluck('id')->all())->toBe(array_reverse($ids));

    $this->patch(route('admin.catalog.images.reorder', $product), ['ids' => [$ids[0]]])->assertSessionHasErrors('ids');
});

test('removing a photo deletes its file, compacts positions and keeps still-referenced files', function () {
    $product = Product::factory()->create();
    foreach (range(1, 3) as $i) {
        $this->post(route('admin.catalog.images.store', $product), ['image' => UploadedFile::fake()->image("a{$i}.jpg")]);
    }
    $images = $product->images()->get();

    $this->delete(route('admin.catalog.images.destroy', $images[0]))->assertSessionHasNoErrors();

    Storage::disk('public')->assertMissing($images[0]->path);
    expect($product->images()->pluck('position')->all())->toBe([1, 2]);

    // A file referenced by another record is never deleted.
    $other = Product::factory()->create();
    ProductImage::factory()->create(['product_id' => $other->id, 'path' => $images[1]->path.'.copy']);
    Storage::disk('public')->put($images[1]->path.'.copy', 'x');
    $this->delete(route('admin.catalog.images.destroy', $images[1]));
    Storage::disk('public')->assertMissing($images[1]->path);
    Storage::disk('public')->assertExists($images[1]->path.'.copy');
});

test('media:prune removes only old unreferenced files', function () {
    $product = Product::factory()->create();
    $this->post(route('admin.catalog.images.store', $product), ['image' => UploadedFile::fake()->image('a.jpg')]);
    $kept = $product->images()->first()->path;

    Storage::disk('public')->put('products/orphan.jpg', 'x');
    touch(Storage::disk('public')->path('products/orphan.jpg'), now()->subDays(2)->getTimestamp());
    touch(Storage::disk('public')->path($kept), now()->subDays(2)->getTimestamp());

    $this->artisan('media:prune')->assertSuccessful();

    Storage::disk('public')->assertMissing('products/orphan.jpg');
    Storage::disk('public')->assertExists($kept);
});
