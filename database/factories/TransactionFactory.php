<?php

namespace Database\Factories;

use App\Enums\OrderStatus;
use App\Enums\ReceivingMethod;
use App\Enums\TransactionSource;
use App\Models\Customer;
use App\Models\Product;
use App\Models\Transaction;
use App\Models\TransactionItem;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * Always create transactions with withLines() so items, snapshots and totals stay consistent.
 *
 * @extends Factory<Transaction>
 */
class TransactionFactory extends Factory
{
    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'transaction_date' => now('Asia/Jakarta')->toDateString(),
            'buyer_name' => fake()->name(),
            'buyer_phone' => null,
            'receiving_method' => ReceivingMethod::Pickup,
            'order_status' => OrderStatus::Disiapkan,
            'items_total' => 0,
            'delivery_charge' => 0,
            'total_amount' => 0,
            'created_by' => User::factory(),
        ];
    }

    /**
     * Sets totals from the lines and inserts the items after creation.
     *
     * @param  list<array{0: Product|int, 1: int, 2: int}>  $lines  [product or product id, quantity, unit price]
     */
    public function withLines(array $lines, int $deliveryCharge = 0): static
    {
        $itemsTotal = array_sum(array_map(fn (array $line) => $line[1] * $line[2], $lines));

        return $this->state(fn () => [
            'items_total' => $itemsTotal,
            'delivery_charge' => $deliveryCharge,
            'total_amount' => $itemsTotal + $deliveryCharge,
        ])->afterCreating(function (Transaction $transaction) use ($lines): void {
            foreach ($lines as $index => [$product, $quantity, $price]) {
                $product = $product instanceof Product ? $product : Product::query()->findOrFail($product);
                TransactionItem::query()->create([
                    'transaction_id' => $transaction->id,
                    'product_id' => $product->id,
                    'product_name' => $product->name,
                    'unit' => $product->unit,
                    'quantity' => $quantity,
                    'unit_price' => $price,
                    'line_total' => $quantity * $price,
                    'position' => $index + 1,
                ]);
            }
        });
    }

    /**
     * An online order, unpaid unless `paid()` is added. Creating it does not move stock.
     */
    public function online(?Customer $customer = null): static
    {
        return $this->state(fn () => [
            'source' => TransactionSource::Online,
            'customer_id' => $customer ?? Customer::factory(),
            'order_code' => 'DF-'.fake()->unique()->bothify('######-??????'),
            'order_status' => OrderStatus::MenungguBayar,
            'expires_at' => now()->addDay(),
            'created_by' => null,
        ]);
    }

    /** A paid online order; add the gateway payment separately. */
    public function paid(OrderStatus $status = OrderStatus::Dibayar, ?string $at = null): static
    {
        return $this->state(fn () => ['order_status' => $status, 'paid_at' => $at ?? now()]);
    }

    public function onDate(string $date): static
    {
        return $this->state(fn () => ['transaction_date' => $date]);
    }

    public function cancelled(?string $at = null): static
    {
        return $this->state(fn () => [
            'order_status' => OrderStatus::Dibatalkan,
            'cancelled_at' => $at ?? now(),
            'cancelled_by' => User::factory(),
            'cancellation_reason' => 'Dibatalkan pembeli',
        ]);
    }
}
