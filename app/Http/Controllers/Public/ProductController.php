<?php

namespace App\Http\Controllers\Public;

use App\Http\Controllers\Controller;
use App\Models\BusinessSettings;
use App\Models\Product;
use App\Support\MediaStorage;
use Inertia\Inertia;
use Inertia\Response;

class ProductController extends Controller
{
    public function show(Product $product): Response
    {
        abort_unless($product->archived_at === null && $product->is_listed, 404);

        $product->load('images', 'careArticle');

        $related = Product::query()->visible()->whereKeyNot($product->id)->with('images')
            ->orderByRaw('category = ? desc', [$product->category->value])->orderBy('name')->limit(2)->get();

        $care = $product->careArticle;
        $settings = BusinessSettings::current();

        return Inertia::render('public/product-detail', [
            // Shown to everyone; manual sales can leave the recorded number below zero.
            'stock' => max(0, $product->stock),
            'orderRules' => $settings->orderQuantityRules(),
            // Checkout quotes shipping only for a weighed product while delivery is on.
            'shipsFromCheckout' => $settings->deliveryReady() && $product->weight_grams > 0,
            'product' => [
                ...$product->toCard(),
                'latinName' => $product->latin_name,
                'ageText' => $product->age_text,
                'heightText' => $product->height_text,
                'polybagSize' => $product->polybag_size,
                'shortDescription' => $product->short_description,
                'benefit' => $product->benefit,
                'traits' => $product->traits,
                'description' => $product->description === null
                    ? []
                    : array_values(array_filter(array_map('trim', preg_split('/\R{2,}/', $product->description) ?: []))),
                'images' => $product->images->map(fn ($image) => ['url' => MediaStorage::url($image->path), 'alt' => $image->alt_text ?? $product->name])->all(),
                'showBulkWhatsApp' => $product->show_bulk_whatsapp,
                'careArticle' => $care !== null && $care->status->value === 'published' && $care->published_on <= now('Asia/Jakarta')->toDateString()
                    ? ['slug' => $care->slug, 'title' => $care->title]
                    : null,
            ],
            'related' => $related->map(fn (Product $item) => $item->toCard())->all(),
        ]);
    }
}
