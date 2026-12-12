<?php

namespace App\Models;

use App\Enums\ArticleCategory;
use App\Enums\ArticleStatus;
use App\Support\BusinessDate;
use Database\Factories\ArticleFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Str;

/**
 * @property int $id
 * @property string $slug
 * @property string $title
 * @property ArticleCategory $category
 * @property string $summary
 * @property array<string, mixed> $body
 * @property int $reading_minutes
 * @property string|null $cover_path
 * @property string $author_name
 * @property ArticleStatus $status
 * @property string|null $published_on
 * @property bool $is_featured
 * @property int|null $promoted_product_id
 */
#[Fillable([
    'title', 'category', 'summary', 'body', 'reading_minutes', 'cover_path', 'author_name',
    'status', 'published_on', 'is_featured', 'promoted_product_id',
])]
class Article extends Model
{
    /** @use HasFactory<ArticleFactory> */
    use HasFactory;

    /**
     * @return array<string, mixed>
     */
    protected function casts(): array
    {
        return [
            'category' => ArticleCategory::class,
            'status' => ArticleStatus::class,
            'body' => 'array',
            'reading_minutes' => 'integer',
            'is_featured' => 'boolean',
        ];
    }

    /**
     * Published and not scheduled in the future (Jakarta date).
     *
     * @param  Builder<Article>  $query
     * @return Builder<Article>
     */
    public function scopePublished(Builder $query): Builder
    {
        return $query->where('status', ArticleStatus::Published->value)
            ->whereNotNull('published_on')
            ->where('published_on', '<=', BusinessDate::today());
    }

    /** @return BelongsTo<Product, $this> */
    public function promotedProduct(): BelongsTo
    {
        return $this->belongsTo(Product::class, 'promoted_product_id');
    }

    public static function uniqueSlug(string $title): string
    {
        $base = Str::slug($title) ?: 'artikel';
        $slug = $base;
        $suffix = 2;

        while (self::query()->where('slug', $slug)->exists()) {
            $slug = $base.'-'.$suffix++;
        }

        return $slug;
    }
}
