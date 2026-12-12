<?php

namespace App\Actions\Catalog;

use App\Models\Product;
use App\Models\ProductImage;
use App\Support\MediaStorage;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use Throwable;

/**
 * Product photo operations. Every operation locks the product row so the
 * five-photo limit and the contiguous 1..n positions hold under concurrency;
 * files are removed only after commit and only when unreferenced.
 */
class SyncProductImages
{
    public function __construct(private readonly MediaStorage $media) {}

    public function add(Product $product, UploadedFile $file, ?string $alt): ProductImage
    {
        $path = $this->media->store($file, 'products');

        try {
            return DB::transaction(function () use ($product, $path, $alt): ProductImage {
                Product::query()->whereKey($product->id)->lockForUpdate()->firstOrFail();

                $count = ProductImage::query()->where('product_id', $product->id)->count();

                if ($count >= (int) config('dikafarm.media.max_product_images')) {
                    throw ValidationException::withMessages(['image' => 'Maksimal 5 foto per bibit.']);
                }

                return ProductImage::query()->create([
                    'product_id' => $product->id,
                    'path' => $path,
                    'alt_text' => $alt,
                    'position' => $count + 1,
                ]);
            });
        } catch (Throwable $e) {
            $this->media->discard($path);

            throw $e;
        }
    }

    /**
     * @param  list<int>  $orderedIds  every image id of the product in the new order (first = cover)
     */
    public function reorder(Product $product, array $orderedIds): void
    {
        DB::transaction(function () use ($product, $orderedIds): void {
            Product::query()->whereKey($product->id)->lockForUpdate()->firstOrFail();

            $existing = ProductImage::query()->where('product_id', $product->id)->pluck('id')->all();

            if (count($orderedIds) !== count($existing) || array_diff($orderedIds, $existing) !== [] || count(array_unique($orderedIds)) !== count($orderedIds)) {
                throw ValidationException::withMessages(['ids' => 'Urutan foto tidak valid.']);
            }

            foreach (array_values($orderedIds) as $index => $id) {
                ProductImage::query()->whereKey($id)->update(['position' => $index + 1]);
            }
        });
    }

    public function remove(ProductImage $image): void
    {
        $path = $image->path;

        DB::transaction(function () use ($image): void {
            Product::query()->whereKey($image->product_id)->lockForUpdate()->firstOrFail();

            ProductImage::query()->whereKey($image->id)->delete();

            ProductImage::query()->where('product_id', $image->product_id)->orderBy('position')->get()
                ->each(fn (ProductImage $remaining, int $index) => $remaining->update(['position' => $index + 1]));
        });

        $this->media->deleteIfUnreferenced($path);
    }
}
