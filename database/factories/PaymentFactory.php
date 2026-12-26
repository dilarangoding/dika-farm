<?php

namespace Database\Factories;

use App\Models\Payment;
use App\Models\Transaction;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Payment>
 */
class PaymentFactory extends Factory
{
    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'transaction_id' => Transaction::factory(),
            'amount' => 10000,
            'paid_on' => now('Asia/Jakarta')->toDateString(),
            'created_by' => User::factory(),
        ];
    }

    /** Money received through the payment gateway. */
    public function gateway(): static
    {
        return $this->state(fn () => [
            'gateway' => 'midtrans',
            'gateway_reference' => fake()->unique()->uuid(),
            'created_by' => null,
        ]);
    }

    public function voided(?string $at = null): static
    {
        return $this->state(fn () => [
            'voided_at' => $at ?? now(),
            'voided_by' => User::factory(),
            'void_reason' => 'Salah input',
        ]);
    }
}
