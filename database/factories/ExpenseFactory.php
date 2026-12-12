<?php

namespace Database\Factories;

use App\Enums\ExpenseCategory;
use App\Models\Expense;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Expense>
 */
class ExpenseFactory extends Factory
{
    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'expense_date' => now('Asia/Jakarta')->toDateString(),
            'category' => fake()->randomElement(ExpenseCategory::cases()),
            'amount' => fake()->numberBetween(1, 100) * 10000,
            'description' => fake()->sentence(3),
            'created_by' => User::factory(),
        ];
    }

    public function deleted(?string $at = null): static
    {
        return $this->state(fn () => [
            'deleted_at' => $at ?? now(),
            'deleted_by' => User::factory(),
            'deletion_reason' => 'Catatan ganda',
        ]);
    }
}
