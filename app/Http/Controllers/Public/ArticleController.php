<?php

namespace App\Http\Controllers\Public;

use App\Http\Controllers\Controller;
use App\Models\Article;
use App\Models\Product;
use App\Support\ArticleDocument;
use App\Support\MediaStorage;
use Inertia\Inertia;
use Inertia\Response;

class ArticleController extends Controller
{
    /**
     * @return array<string, mixed>
     */
    public static function card(Article $article): array
    {
        return [
            'id' => $article->id,
            'slug' => $article->slug,
            'title' => $article->title,
            'category' => $article->category->value,
            'summary' => $article->summary,
            'coverUrl' => MediaStorage::url($article->cover_path),
            'publishedOn' => $article->published_on,
        ];
    }

    public function index(): Response
    {
        return Inertia::render('public/articles', [
            'articles' => Article::query()->published()->orderByDesc('published_on')->orderByDesc('id')->get()
                ->map(fn (Article $article) => self::card($article))->all(),
        ]);
    }

    public function show(Article $article): Response
    {
        abort_unless(Article::query()->published()->whereKey($article->id)->exists(), 404);

        $product = $article->promoted_product_id === null
            ? null
            : Product::query()->visible()->with('images')->find($article->promoted_product_id);

        return Inertia::render('public/article-detail', [
            'article' => [
                ...self::card($article),
                'authorName' => $article->author_name,
                'readingMinutes' => $article->reading_minutes,
                'body' => ArticleDocument::withUrls($article->body),
                'product' => $product?->toCard(),
            ],
        ]);
    }
}
