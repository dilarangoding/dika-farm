<?php

namespace Database\Factories;

use App\Enums\ArticleCategory;
use App\Enums\ArticleStatus;
use App\Models\Article;
use App\Support\BusinessDate;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

/**
 * @extends Factory<Article>
 */
class ArticleFactory extends Factory
{
    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $title = fake()->unique()->sentence(5);

        return [
            'slug' => Str::slug($title).'-'.fake()->unique()->numberBetween(1, 99999),
            'title' => $title,
            'category' => ArticleCategory::PanduanTanam,
            'summary' => fake()->sentence(12),
            'body' => [
                'type' => 'doc',
                'content' => [
                    ['type' => 'paragraph', 'content' => [['type' => 'text', 'text' => fake()->paragraph()]]],
                ],
            ],
            'reading_minutes' => 1,
            'author_name' => 'Tim DikaFarm',
            'status' => ArticleStatus::Draft,
            'published_on' => null,
            'is_featured' => false,
        ];
    }

    public function published(?string $on = null): static
    {
        return $this->state(fn () => ['status' => ArticleStatus::Published, 'published_on' => $on ?? BusinessDate::today()]);
    }
}
