<?php

namespace App\Http\Controllers\Admin;

use App\Actions\Catalog\SyncProductImages;
use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\ReorderRequest;
use App\Http\Requests\Admin\StoreProductImageRequest;
use App\Models\Product;
use App\Models\ProductImage;
use Illuminate\Http\RedirectResponse;

class ProductImageController extends Controller
{
    public function store(StoreProductImageRequest $request, Product $product, SyncProductImages $images): RedirectResponse
    {
        abort_if($product->archived_at !== null, 404);

        $images->add($product, $request->file('image'), $request->input('alt'));

        return back()->with('success', 'Foto ditambahkan.');
    }

    public function reorder(ReorderRequest $request, Product $product, SyncProductImages $images): RedirectResponse
    {
        $images->reorder($product, $request->ids());

        return back();
    }

    public function destroy(ProductImage $image, SyncProductImages $images): RedirectResponse
    {
        $images->remove($image);

        return back()->with('success', 'Foto dihapus.');
    }
}
