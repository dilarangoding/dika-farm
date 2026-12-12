<?php

namespace App\Http\Controllers\Admin;

use App\Enums\ArticleCategory;
use App\Enums\ArticleStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\SaveArticleRequest;
use App\Models\Article;
use App\Models\Product;
use App\Support\ArticleDocument;
use App\Support\BusinessDate;
use App\Support\MediaStorage;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;
use Throwable;

class ArticleController extends Controller
{
    public function index(): Response
    {
        $articles = Article::query()->orderByDesc('updated_at')->orderByDesc('id')->get();

        return Inertia::render('admin/articles', [
            'articles' => $articles->map(fn (Article $article) => [
                'id' => $article->id,
                'title' => $article->title,
                'category' => $article->category->value,
                'status' => $article->status->value,
                'publishedOn' => $article->published_on,
                'coverUrl' => MediaStorage::url($article->cover_path),
            ])->all(),
            'counts' => [
                'semua' => $articles->count(),
                'published' => $articles->where('status', ArticleStatus::Published)->count(),
                'draft' => $articles->where('status', ArticleStatus::Draft)->count(),
            ],
        ]);
    }

    public function create(): Response
    {
        return $this->form(null);
    }

    public function edit(Article $article): Response
    {
        return $this->form($article);
    }

    public function store(SaveArticleRequest $request, MediaStorage $media): RedirectResponse
    {
        $document = $request->document();
        $cover = $request->file('cover') ? $media->store($request->file('cover'), 'articles', 'cover') : null;

        try {
            $article = new Article;
            $this->fill($article, $request, $document);
            $article->slug = Article::uniqueSlug($article->title);
            $article->cover_path = $cover;
            $article->save();
        } catch (Throwable $e) {
            if ($cover !== null) {
                $media->discard($cover);
            }

            throw $e;
        }

        return redirect()->route('admin.articles.edit', $article)->with('success', 'Artikel disimpan.');
    }

    public function update(SaveArticleRequest $request, Article $article, MediaStorage $media): RedirectResponse
    {
        $document = $request->document();
        $oldCover = $article->cover_path;
        $newCover = $request->file('cover') ? $media->store($request->file('cover'), 'articles', 'cover') : null;

        try {
            $this->fill($article, $request, $document);

            if ($newCover !== null) {
                $article->cover_path = $newCover;
            } elseif ($request->boolean('remove_cover')) {
                $article->cover_path = null;
            }

            $article->save();
        } catch (Throwable $e) {
            if ($newCover !== null) {
                $media->discard($newCover);
            }

            throw $e;
        }

        if ($oldCover !== null && $oldCover !== $article->cover_path) {
            $media->deleteIfUnreferenced($oldCover);
        }

        return back()->with('success', 'Artikel disimpan.');
    }

    public function destroy(Article $article, MediaStorage $media): RedirectResponse
    {
        $cover = $article->cover_path;
        $article->delete();

        if ($cover !== null) {
            $media->deleteIfUnreferenced($cover);
        }

        return redirect()->route('admin.articles')->with('success', 'Artikel dihapus.');
    }

    /**
     * @param  array<string, mixed>  $document
     */
    private function fill(Article $article, SaveArticleRequest $request, array $document): void
    {
        $status = ArticleStatus::from($request->string('status')->toString());

        $article->fill([
            'title' => $request->string('title')->toString(),
            'category' => $request->string('category')->toString(),
            'summary' => $request->string('summary')->toString(),
            'body' => $document,
            'reading_minutes' => ArticleDocument::readingMinutes($document),
            'status' => $status,
            'published_on' => $status === ArticleStatus::Published ? ($request->input('published_on') ?: BusinessDate::today()) : $request->input('published_on'),
            'is_featured' => $request->boolean('is_featured'),
            'promoted_product_id' => $request->input('promoted_product_id'),
        ]);
    }

    private function form(?Article $article): Response
    {
        return Inertia::render('admin/article-create', [
            'article' => $article === null ? null : [
                'id' => $article->id,
                'title' => $article->title,
                'category' => $article->category->value,
                'summary' => $article->summary,
                'body' => ArticleDocument::withUrls($article->body),
                'coverUrl' => MediaStorage::url($article->cover_path),
                'publishedOn' => $article->published_on,
                'isFeatured' => $article->is_featured,
                'promotedProductId' => $article->promoted_product_id,
                'status' => $article->status->value,
            ],
            'categories' => array_map(fn (ArticleCategory $c) => $c->value, ArticleCategory::cases()),
            'products' => Product::query()->active()->orderBy('name')->get(['id', 'name'])->all(),
            'today' => BusinessDate::today(),
        ]);
    }
}
