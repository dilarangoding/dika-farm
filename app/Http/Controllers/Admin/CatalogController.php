<?php

namespace App\Http\Controllers\Admin;

use App\Enums\Availability;
use App\Enums\ProductCategory;
use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\SaveProductRequest;
use App\Http\Requests\Admin\UpdateProductVisibilityRequest;
use App\Models\Article;
use App\Models\Product;
use App\Support\MediaStorage;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class CatalogController extends Controller
{
    public function index(): Response
    {
        $products = Product::query()->active()->with('images')->orderByDesc('updated_at')->orderByDesc('id')->get();

        return Inertia::render('admin/catalog', [
            'products' => $products->map(fn (Product $product) => [
                'id' => $product->id,
                'slug' => $product->slug,
                'name' => $product->name,
                'category' => $product->category->value,
                'price' => $product->base_price,
                'unit' => $product->unit,
                'imageUrl' => MediaStorage::url($product->images->first()?->path),
                'availability' => $product->shownAvailability()->value,
                'isListed' => $product->is_listed,
                'isFeatured' => $product->is_featured,
                'updatedAt' => $product->updated_at?->toIso8601String(),
            ])->all(),
            'counts' => collect(ProductCategory::cases())
                ->mapWithKeys(fn (ProductCategory $category) => [$category->value => $products->where('category', $category)->count()])
                ->all() + ['Semua' => $products->count()],
        ]);
    }

    public function create(): Response
    {
        return $this->form(null);
    }

    public function edit(Product $product): Response
    {
        abort_if($product->archived_at !== null, 404);

        return $this->form($product);
    }

    public function store(SaveProductRequest $request): RedirectResponse
    {
        $product = DB::transaction(function () use ($request): Product {
            $product = new Product;
            $product->fill($request->validated());
            $product->slug = Product::uniqueSlug($product->name);
            $this->placeInFeaturedOrder($product);
            $product->save();

            return $product;
        });

        return redirect()->route('admin.catalogEdit', $product)->with('success', 'Bibit ditambahkan. Tambahkan foto bila perlu.');
    }

    public function update(SaveProductRequest $request, Product $product): RedirectResponse
    {
        abort_if($product->archived_at !== null, 404);

        DB::transaction(function () use ($request, $product): void {
            $product->fill($request->validated());
            $this->placeInFeaturedOrder($product);
            $product->save();
        });

        return back()->with('success', 'Perubahan disimpan.');
    }

    public function visibility(UpdateProductVisibilityRequest $request, Product $product): RedirectResponse
    {
        abort_if($product->archived_at !== null, 404);

        $product->is_featured = $request->boolean('is_featured');
        $this->placeInFeaturedOrder($product);
        $product->save();

        return back();
    }

    public function archive(Request $request, Product $product): RedirectResponse
    {
        if ($product->archived_at === null) {
            $product->archived_at = now();
            $product->archived_by = $request->user('web')->id;
            $product->is_featured = false;
            $product->featured_position = null;
            $product->save();
        }

        return redirect()->route('admin.catalog')->with('success', 'Bibit dihapus dari katalog (diarsipkan). Riwayat penjualan tetap tersimpan.');
    }

    private function placeInFeaturedOrder(Product $product): void
    {
        if (! $product->is_featured) {
            $product->featured_position = null;
        } elseif ($product->featured_position === null) {
            $product->featured_position = (int) Product::query()->where('is_featured', true)->max('featured_position') + 1;
        }
    }

    private function form(?Product $product): Response
    {
        return Inertia::render('admin/catalog-edit', [
            'product' => $product === null ? null : [
                ...$product->only([
                    'id', 'slug', 'name', 'latin_name', 'age_text', 'height_text', 'polybag_size', 'short_description',
                    'description', 'benefit', 'traits', 'unit', 'base_price', 'is_listed', 'is_featured',
                    'show_bulk_whatsapp', 'care_article_id', 'stock', 'weight_grams', 'length_cm', 'width_cm', 'height_cm',
                ]),
                'category' => $product->category->value,
                'availability' => $product->availability->value,
                'images' => $product->images()->get()->map(fn ($image) => [
                    'id' => $image->id,
                    'url' => MediaStorage::url($image->path),
                    'alt' => $image->alt_text,
                    'position' => $image->position,
                ])->all(),
            ],
            'articles' => Article::query()->orderBy('title')->get(['id', 'title'])->all(),
            'categories' => array_map(fn (ProductCategory $c) => $c->value, ProductCategory::cases()),
            'availabilities' => array_map(fn (Availability $a) => ['value' => $a->value, 'label' => $a->label()], Availability::cases()),
        ]);
    }
}
