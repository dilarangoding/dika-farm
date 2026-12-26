<?php

namespace App\Models;

use App\Enums\Availability;
use App\Enums\ProductCategory;
use App\Support\MediaStorage;
use Carbon\CarbonInterface;
use Database\Factories\ProductFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Str;

/**
 * @property int $id
 * @property string $slug
 * @property string $name
 * @property ProductCategory $category
 * @property string|null $latin_name
 * @property string|null $age_text
 * @property string|null $height_text
 * @property string|null $polybag_size
 * @property string|null $short_description
 * @property string|null $description
 * @property string|null $benefit
 * @property string|null $traits
 * @property string $unit
 * @property int $base_price
 * @property int $stock changed only by ApplyStock; may be negative after manual sales
 * @property int|null $weight_grams
 * @property int|null $length_cm
 * @property int|null $width_cm
 * @property int|null $height_cm
 * @property Availability $availability
 * @property bool $is_listed
 * @property bool $is_featured
 * @property int|null $featured_position
 * @property bool $show_bulk_whatsapp
 * @property int|null $care_article_id
 * @property CarbonInterface|null $archived_at
 * @property int|null $archived_by
 * @property CarbonInterface|null $updated_at
 */
#[Fillable([
    'name', 'category', 'latin_name', 'age_text', 'height_text', 'polybag_size', 'short_description',
    'description', 'benefit', 'traits', 'unit', 'base_price', 'availability', 'is_listed',
    'is_featured', 'featured_position', 'show_bulk_whatsapp', 'care_article_id',
    'weight_grams', 'length_cm', 'width_cm', 'height_cm',
])]
class Product extends Model
{
    /** @use HasFactory<ProductFactory> */
    use HasFactory;

    /**
     * @return array<string, mixed>
     */
    protected function casts(): array
    {
        return [
            'category' => ProductCategory::class,
            'availability' => Availability::class,
            'base_price' => 'integer',
            'stock' => 'integer',
            'weight_grams' => 'integer',
            'length_cm' => 'integer',
            'width_cm' => 'integer',
            'height_cm' => 'integer',
            'is_listed' => 'boolean',
            'is_featured' => 'boolean',
            'show_bulk_whatsapp' => 'boolean',
            'featured_position' => 'integer',
            'archived_at' => 'datetime',
        ];
    }

    /**
     * Visible on the public site: not archived and listed.
     *
     * @param  Builder<Product>  $query
     * @return Builder<Product>
     */
    public function scopeVisible(Builder $query): Builder
    {
        return $query->whereNull('archived_at')->where('is_listed', true);
    }

    /**
     * Not archived (admin default list).
     *
     * @param  Builder<Product>  $query
     * @return Builder<Product>
     */
    public function scopeActive(Builder $query): Builder
    {
        return $query->whereNull('archived_at');
    }

    /**
     * @param  Builder<Product>  $query
     * @return Builder<Product>
     */
    public function scopeFeatured(Builder $query): Builder
    {
        return $query->where('is_featured', true)->orderBy('featured_position')->orderBy('id');
    }

    /** Buyers may order it online; stock and quantity rules are checked per order. */
    public function isSoldOnline(): bool
    {
        return $this->archived_at === null && $this->is_listed && $this->availability->allowsDirectOrder() && $this->base_price > 0;
    }

    /** What visitors see: an orderable product with no stock left reads "Habis". */
    public function shownAvailability(): Availability
    {
        return $this->stock <= 0 && $this->availability->allowsDirectOrder() ? Availability::Habis : $this->availability;
    }

    /**
     * Newest first.
     *
     * @return HasMany<StockMovement, $this>
     */
    public function stockMovements(): HasMany
    {
        return $this->hasMany(StockMovement::class)->orderByDesc('id');
    }

    /** @return HasMany<ProductImage, $this> */
    public function images(): HasMany
    {
        return $this->hasMany(ProductImage::class)->orderBy('position');
    }

    /** @return BelongsTo<Article, $this> */
    public function careArticle(): BelongsTo
    {
        return $this->belongsTo(Article::class, 'care_article_id');
    }

    /**
     * Public card shape (ProductCardData). Eager load `images` to avoid N+1.
     *
     * @return array{id: int, slug: string, name: string, category: string, unit: string, price: int, availability: string, imageUrl: string|null}
     */
    public function toCard(): array
    {
        return [
            'id' => $this->id,
            'slug' => $this->slug,
            'name' => $this->name,
            'category' => $this->category->value,
            'unit' => $this->unit,
            'price' => $this->base_price,
            'availability' => $this->shownAvailability()->value,
            'imageUrl' => MediaStorage::url($this->images->first()?->path),
        ];
    }

    public static function uniqueSlug(string $name): string
    {
        $base = Str::slug($name) ?: 'bibit';
        $slug = $base;
        $suffix = 2;

        while (self::query()->where('slug', $slug)->exists()) {
            $slug = $base.'-'.$suffix++;
        }

        return $slug;
    }
}
