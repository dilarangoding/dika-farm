<?php

use App\Models\Article;
use App\Models\Product;
use App\Support\BusinessDate;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;

function articlePayload(array $overrides = []): array
{
    $body = ['type' => 'doc', 'content' => [['type' => 'paragraph', 'content' => [['type' => 'text', 'text' => 'Isi artikel']]]]];

    return [
        'title' => 'Cara Menanam Aren', 'category' => 'Panduan tanam', 'summary' => 'Ringkas', 'body' => json_encode($body),
        'is_featured' => false, 'status' => 'draft',
        ...$overrides,
    ];
}

beforeEach(fn () => Storage::fake('public'));

test('an article is saved as draft with generated slug and computed reading time', function () {
    actingAsAdmin();

    $this->post(route('admin.articles.store'), articlePayload())->assertSessionHasNoErrors();

    $article = Article::first();
    expect($article->slug)->toBe('cara-menanam-aren')->and($article->reading_minutes)->toBe(1)->and($article->published_on)->toBeNull();
});

test('publishing defaults the date to today and requires valid content', function () {
    actingAsAdmin();

    $this->post(route('admin.articles.store'), articlePayload(['status' => 'published']))->assertSessionHasNoErrors();
    expect(Article::first()->published_on)->toBe(BusinessDate::today());

    $bad = json_encode(['type' => 'doc', 'content' => [['type' => 'script']]]);
    $this->post(route('admin.articles.store'), articlePayload(['body' => $bad, 'title' => 'Lain']))->assertSessionHasErrors('body');
    $this->post(route('admin.articles.store'), articlePayload(['body' => 'bukan json', 'title' => 'Lain']))->assertSessionHasErrors('body');
});

test('drafts and future-dated articles are invisible publicly, published ones render', function () {
    Article::factory()->create(['slug' => 'draf']);
    Article::factory()->published('2999-01-01')->create(['slug' => 'masa-depan']);
    $live = Article::factory()->published()->create(['slug' => 'terbit']);

    $this->get(route('articles'))->assertInertia(fn (Assert $page) => $page->has('articles', 1)->where('articles.0.slug', 'terbit'));
    $this->get(route('article', 'draf'))->assertNotFound();
    $this->get(route('article', 'masa-depan'))->assertNotFound();
    $this->get(route('article', $live->slug))->assertInertia(fn (Assert $page) => $page->component('public/article-detail')->where('article.slug', 'terbit'));
});

test('cover upload, replacement and deletion manage files without orphans', function () {
    actingAsAdmin();

    $this->post(route('admin.articles.store'), articlePayload(['cover' => UploadedFile::fake()->image('c.jpg')]))->assertSessionHasNoErrors();
    $article = Article::first();
    Storage::disk('public')->assertExists($article->cover_path);
    $first = $article->cover_path;

    $this->put(route('admin.articles.update', $article), articlePayload(['cover' => UploadedFile::fake()->image('d.png')]))->assertSessionHasNoErrors();
    Storage::disk('public')->assertMissing($first);

    $this->delete(route('admin.articles.destroy', $article->fresh()));
    expect(Storage::disk('public')->allFiles())->toBeEmpty();
});

test('body images upload under articles/body and invalid files are rejected', function () {
    actingAsAdmin();

    $response = $this->postJson(route('admin.articles.images.store'), ['image' => UploadedFile::fake()->image('a.jpg')])->assertCreated();
    expect($response->json('path'))->toStartWith('articles/body/');
    Storage::disk('public')->assertExists($response->json('path'));

    $this->postJson(route('admin.articles.images.store'), ['image' => UploadedFile::fake()->createWithContent('x.jpg', 'nope')])->assertUnprocessable();
});

test('product and article link in both directions', function () {
    $product = Product::factory()->create();
    $article = Article::factory()->published()->create(['promoted_product_id' => $product->id]);
    $product->update(['care_article_id' => $article->id]);

    $this->get(route('article', $article->slug))->assertInertia(fn (Assert $page) => $page->where('article.product.slug', $product->slug));
    $this->get(route('product', $product->slug))->assertInertia(fn (Assert $page) => $page->where('product.careArticle.slug', $article->slug));
});

test('the homepage shows featured published articles', function () {
    Article::factory()->published()->create(['is_featured' => true]);
    Article::factory()->published()->create();
    Article::factory()->create(['is_featured' => true]);

    $this->get(route('home'))->assertInertia(fn (Assert $page) => $page->has('articles', 1));
});

test('a file referenced from an article body is not deleted as an orphan', function () {
    actingAsAdmin();
    $upload = $this->postJson(route('admin.articles.images.store'), ['image' => UploadedFile::fake()->image('a.jpg')])->json();
    $body = json_encode(['type' => 'doc', 'content' => [['type' => 'image', 'attrs' => ['path' => $upload['path']]]]]);
    $this->post(route('admin.articles.store'), articlePayload(['body' => $body]))->assertSessionHasNoErrors();

    touch(Storage::disk('public')->path($upload['path']), now()->subDays(3)->getTimestamp());
    $this->artisan('media:prune')->assertSuccessful();

    Storage::disk('public')->assertExists($upload['path']);
});
