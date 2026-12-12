<?php

namespace App\Http\Controllers\Public;

use App\Http\Controllers\Controller;
use App\Models\Product;
use Inertia\Inertia;
use Inertia\Response;

class HomeController extends Controller
{
    public function __invoke(): Response
    {
        return Inertia::render('public/home', [
            'featuredProducts' => Product::query()->visible()->featured()->with('images')->limit(4)->get()
                ->map(fn (Product $product) => $product->toCard())->all(),
        ]);
    }
}
