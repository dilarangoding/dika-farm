<?php

namespace Database\Factories;

use App\Models\Contact;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Contact>
 */
class ContactFactory extends Factory
{
    /**
     * Inactive and without a number by default: unverified contacts never go live.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'name' => fake()->name(),
            'role' => 'Admin',
            'description' => fake()->sentence(4),
            'whatsapp_number' => null,
            'is_active' => false,
            'position' => 0,
        ];
    }

    public function active(): static
    {
        return $this->state(fn () => [
            'whatsapp_number' => '628'.fake()->unique()->numerify('##########'),
            'is_active' => true,
        ]);
    }
}
