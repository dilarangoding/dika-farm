<?php

use App\Models\GalleryPhoto;
use App\Models\Testimonial;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;

beforeEach(fn () => Storage::fake('public'));

test('gallery photos upload, update visibility, reorder and delete', function () {
    actingAsAdmin();

    $this->post(route('admin.gallery.photos.store'), ['image' => UploadedFile::fake()->image('a.jpg'), 'caption' => 'Semai', 'category' => 'Semai', 'is_visible' => true])->assertSessionHasNoErrors();
    $this->post(route('admin.gallery.photos.store'), ['image' => UploadedFile::fake()->image('b.jpg'), 'caption' => 'Polybag', 'category' => 'Polybag', 'is_visible' => true]);
    [$a, $b] = GalleryPhoto::orderBy('id')->get();

    $this->patch(route('admin.gallery.photos.reorder'), ['ids' => [$b->id, $a->id]]);
    expect($b->fresh()->position)->toBe(1);

    $this->put(route('admin.gallery.photos.update', $a), ['caption' => 'Baru', 'category' => 'Semai', 'is_visible' => false])->assertSessionHasNoErrors();
    expect($a->fresh()->is_visible)->toBeFalse();

    $this->get(route('gallery'))->assertInertia(fn (Assert $page) => $page->has('photos', 1)->where('photos.0.caption', 'Polybag'));

    $this->delete(route('admin.gallery.photos.destroy', $b));
    Storage::disk('public')->assertMissing($b->path);
});

test('invalid gallery uploads and categories are rejected', function () {
    actingAsAdmin();

    $this->post(route('admin.gallery.photos.store'), ['image' => UploadedFile::fake()->createWithContent('x.jpg', 'nope'), 'caption' => 'x', 'category' => 'Semai', 'is_visible' => true])->assertSessionHasErrors('image');
    $this->post(route('admin.gallery.photos.store'), ['image' => UploadedFile::fake()->image('a.jpg'), 'caption' => 'x', 'category' => 'Lain', 'is_visible' => true])->assertSessionHasErrors('category');
    expect(Storage::disk('public')->allFiles())->toBeEmpty();
});

test('testimonials honor visibility and order publicly', function () {
    actingAsAdmin();
    $this->post(route('admin.testimonials.store'), ['name' => 'A', 'quote' => 'Bagus', 'is_visible' => true])->assertSessionHasNoErrors();
    $this->post(route('admin.testimonials.store'), ['name' => 'B', 'quote' => 'Mantap', 'is_visible' => true]);
    Testimonial::factory()->create(['is_visible' => false, 'position' => 9]);
    [$a, $b] = Testimonial::orderBy('id')->get();

    $this->patch(route('admin.testimonials.reorder'), ['ids' => [$b->id, $a->id]]);

    $this->get(route('gallery'))->assertInertia(fn (Assert $page) => $page->has('testimonials', 2)->where('testimonials.0.name', 'B'));
    $this->get(route('home'))->assertInertia(fn (Assert $page) => $page->has('testimonials', 2));

    $this->put(route('admin.testimonials.update', $a), ['name' => 'A2', 'quote' => 'x', 'is_visible' => false]);
    $this->delete(route('admin.testimonials.destroy', $b));
    expect(Testimonial::where('is_visible', true)->count())->toBe(0);
});
