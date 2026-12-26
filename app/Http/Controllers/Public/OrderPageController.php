<?php

namespace App\Http\Controllers\Public;

use App\Http\Controllers\Controller;
use App\Models\BusinessSettings;
use App\Models\Product;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class OrderPageController extends Controller
{
    public function __invoke(Request $request): Response
    {
        $settings = BusinessSettings::current();
        $products = Product::query()->visible()->orderBy('name')->get();
        $selected = $request->query('produk');

        return Inertia::render('public/order', [
            'products' => $products->map(fn (Product $product) => [
                'id' => $product->id,
                'slug' => $product->slug,
                'name' => $product->name,
                'unit' => $product->unit,
                'price' => $product->base_price,
                'availability' => $product->shownAvailability()->value,
            ])->all(),
            'selectedSlug' => is_string($selected) && $products->contains('slug', $selected) ? $selected : null,
            'rules' => $settings->orderQuantityRules(),
            'orderMessageTemplate' => $settings->order_message_template,
            'openingMessageTemplate' => $settings->opening_message_template,
        ]);
    }
}
