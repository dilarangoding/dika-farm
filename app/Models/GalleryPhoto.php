<?php

namespace App\Models;

use App\Enums\GalleryCategory;
use Database\Factories\GalleryPhotoFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

/**
 * @property int $id
 * @property string $path
 * @property string $caption
 * @property GalleryCategory $category
 * @property bool $is_visible
 * @property int $position
 */
#[Fillable(['path', 'caption', 'category', 'is_visible', 'position'])]
class GalleryPhoto extends Model
{
    /** @use HasFactory<GalleryPhotoFactory> */
    use HasFactory;

    /**
     * @return array<string, mixed>
     */
    protected function casts(): array
    {
        return ['category' => GalleryCategory::class, 'is_visible' => 'boolean', 'position' => 'integer'];
    }
}
