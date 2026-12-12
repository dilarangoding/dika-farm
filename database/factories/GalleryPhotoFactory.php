<?php

namespace Database\Factories;

use App\Enums\GalleryCategory;
use App\Models\GalleryPhoto;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<GalleryPhoto>
 */
class GalleryPhotoFactory extends Factory
{
    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'path' => 'gallery/'.fake()->unique()->sha1().'.jpg',
            'caption' => fake()->sentence(3),
            'category' => fake()->randomElement(GalleryCategory::cases()),
            'is_visible' => true,
            'position' => 0,
        ];
    }
}
