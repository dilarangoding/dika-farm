<?php

namespace Database\Factories;

use App\Models\BusinessSettings;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<BusinessSettings>
 */
class BusinessSettingsFactory extends Factory
{
    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'id' => 1,
            'tagline' => fake()->sentence(4),
            'address' => fake()->address(),
            'hours_text' => 'Setiap hari 08.00–16.00',
        ];
    }
}
