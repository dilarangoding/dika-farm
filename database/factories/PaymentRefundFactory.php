<?php

namespace Database\Factories;

use App\Models\Payment;
use App\Models\PaymentRefund;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<PaymentRefund>
 */
class PaymentRefundFactory extends Factory
{
    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'payment_id' => Payment::factory(),
            'amount' => 10000,
            'refunded_on' => now('Asia/Jakarta')->toDateString(),
            'reason' => 'Pembatalan pesanan',
            'created_by' => User::factory(),
        ];
    }
}
