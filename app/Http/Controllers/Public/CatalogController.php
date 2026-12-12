<?php

namespace App\Http\Controllers\Public;

use App\Http\Controllers\Controller;
use App\Models\Product;
use Inertia\Inertia;
use Inertia\Response;

class CatalogController extends Controller
{
    public function __invoke(): Response
    {
        return Inertia::render('public/catalog', [
            'products' => Product::query()->visible()->with('images')->orderBy('name')->get()
                ->map(fn (Product $product) => $product->toCard())->all(),
        ]);
    }
}
