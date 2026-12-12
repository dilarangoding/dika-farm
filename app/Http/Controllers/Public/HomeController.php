<?php

namespace App\Http\Controllers\Public;

use App\Http\Controllers\Controller;
use App\Models\Article;
use App\Models\Product;
use App\Models\Testimonial;
use Inertia\Inertia;
use Inertia\Response;

class HomeController extends Controller
{
    public function __invoke(): Response
    {
        return Inertia::render('public/home', [
            'featuredProducts' => Product::query()->visible()->featured()->with('images')->limit(4)->get()
                ->map(fn (Product $product) => $product->toCard())->all(),
            'articles' => Article::query()->published()->where('is_featured', true)->orderByDesc('published_on')->orderByDesc('id')->limit(2)->get()
                ->map(fn (Article $article) => ArticleController::card($article))->all(),
            'testimonials' => Testimonial::query()->where('is_visible', true)->orderBy('position')->orderBy('id')->limit(2)->get()
                ->map(fn (Testimonial $t) => ['id' => $t->id, 'name' => $t->name, 'descriptor' => $t->descriptor, 'quote' => $t->quote])->all(),
        ]);
    }
}
