<?php

namespace Database\Factories;

use App\Enums\Availability;
use App\Enums\ProductCategory;
use App\Models\Product;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

/**
 * @extends Factory<Product>
 */
class ProductFactory extends Factory
{
    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $name = 'Bibit '.fake()->unique()->word();

        return [
            'slug' => Str::slug($name).'-'.fake()->unique()->numberBetween(1, 99999),
            'name' => $name,
            'category' => fake()->randomElement(ProductCategory::cases()),
            'latin_name' => null,
            'age_text' => '6–8 bulan',
            'height_text' => '30–40 cm',
            'polybag_size' => '20 × 25 cm',
            'short_description' => fake()->sentence(8),
            'description' => fake()->paragraph()."\n\n".fake()->paragraph(),
            'benefit' => fake()->sentence(),
            'traits' => fake()->sentence(),
            'unit' => 'polybag',
            'base_price' => fake()->numberBetween(2, 20) * 1000,
            'stock' => 0,
            'weight_grams' => 300,
            'availability' => Availability::Tersedia,
            'is_listed' => true,
            'is_featured' => false,
            'show_bulk_whatsapp' => true,
        ];
    }

    public function archived(): static
    {
        return $this->state(fn () => ['archived_at' => now()]);
    }

    public function unlisted(): static
    {
        return $this->state(fn () => ['is_listed' => false]);
    }

    public function featured(int $position = 1): static
    {
        return $this->state(fn () => ['is_featured' => true, 'featured_position' => $position]);
    }

    public function availability(Availability $availability): static
    {
        return $this->state(fn () => ['availability' => $availability]);
    }
}
