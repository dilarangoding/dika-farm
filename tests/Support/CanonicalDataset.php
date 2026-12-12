<?php

namespace Tests\Support;

use App\Enums\ExpenseCategory;
use App\Models\Expense;
use App\Models\Payment;
use App\Models\PaymentRefund;
use App\Models\Product;
use App\Models\Transaction;
use App\Models\User;

/**
 * The canonical dataset of docs/requirements/FINANCIAL_SPECIFICATION.md §4
 * (generation date 2026-12-12). Every figure of the specification is asserted
 * against this data.
 */
final class CanonicalDataset
{
    /** @var array<string, Product> */
    public array $products = [];

    /** @var array<string, Transaction> */
    public array $t = [];

    /** @var array<string, Payment> */
    public array $p = [];

    public PaymentRefund $r1;

    /** @var array<string, Expense> */
    public array $e = [];

    public User $admin;

    public static function seed(): self
    {
        $d = new self;
        $d->admin = User::factory()->create();

        foreach (['kopi' => ['Kopi Arabika', 5000], 'aren' => ['Aren', 8000], 'dukuh' => ['Dukuh', 15000], 'mahoni' => ['Mahoni', 3000]] as $key => [$name, $price]) {
            $d->products[$key] = Product::factory()->create(['name' => $name, 'base_price' => $price]);
        }
        $pr = $d->products;

        $make = fn (string $key, string $date, string $buyer, array $lines, int $delivery = 0, ?string $cancelledAt = null) => $d->t[$key] = Transaction::factory()
            ->withLines($lines, $delivery)->onDate($date)
            ->state(['buyer_name' => $buyer, 'created_by' => $d->admin->id] + ($cancelledAt ? ['order_status' => 'dibatalkan', 'cancelled_at' => $cancelledAt, 'cancelled_by' => $d->admin->id, 'cancellation_reason' => 'Dibatalkan'] : []))
            ->create();

        $make('T1', '2026-11-28', 'CV Kopi Serayu', [[$pr['kopi'], 1200, 5000]]);
        $make('T2', '2026-12-03', 'Kelompok Tani Makmur', [[$pr['aren'], 500, 8000]]);
        $make('T3', '2026-12-04', 'Bu Rina', [[$pr['kopi'], 300, 5000], [$pr['aren'], 100, 8000]], 200000);
        $make('T4', '2026-12-05', 'Pak Joko', [[$pr['aren'], 150, 8000]], 150000);
        $make('T5', '2026-12-02', 'Mas Fajar', [[$pr['dukuh'], 40, 15000]], 0, '2026-12-08 05:00:00');
        $make('T6', '2026-12-06', 'Bu Sri', [[$pr['kopi'], 200, 5000]]);
        $make('T7', '2026-12-01', 'Pak Darto', [[$pr['mahoni'], 250, 3000]], 0, '2026-12-09 05:00:00');

        $pay = fn (string $key, string $t, int $amount, string $on, ?string $voidedAt = null) => $d->p[$key] = Payment::factory()
            ->state(['transaction_id' => $d->t[$t]->id, 'amount' => $amount, 'paid_on' => $on, 'created_by' => $d->admin->id] + ($voidedAt ? ['voided_at' => $voidedAt, 'voided_by' => $d->admin->id, 'void_reason' => 'Salah input'] : []))
            ->create();

        $pay('P1', 'T1', 3000000, '2026-11-28');
        $pay('P2', 'T1', 1500000, '2026-12-05');
        $pay('P3', 'T1', 1500000, '2026-12-10');
        $pay('P4', 'T3', 1000000, '2026-12-04');
        $pay('P5', 'T4', 1000000, '2026-12-05', '2026-12-06 05:00:00');
        $pay('P6', 'T4', 1350000, '2026-12-05');
        $pay('P7', 'T5', 600000, '2026-12-02');
        $pay('P8', 'T6', 1000000, '2026-12-06');

        $d->r1 = PaymentRefund::factory()->create([
            'payment_id' => $d->p['P7']->id, 'amount' => 600000, 'refunded_on' => '2026-12-08', 'created_by' => $d->admin->id,
        ]);

        $expense = fn (string $key, string $date, ExpenseCategory $category, int $amount, ?string $deletedAt = null) => $d->e[$key] = Expense::factory()
            ->state(['expense_date' => $date, 'category' => $category, 'amount' => $amount, 'created_by' => $d->admin->id] + ($deletedAt ? ['deleted_at' => $deletedAt, 'deleted_by' => $d->admin->id, 'deletion_reason' => 'Ganda'] : []))
            ->create();

        $expense('E1', '2026-12-05', ExpenseCategory::Polybag, 850000);
        $expense('E2', '2026-12-04', ExpenseCategory::Transportasi, 150000);
        $expense('E2b', '2026-12-04', ExpenseCategory::Transportasi, 150000, '2026-12-09 05:00:00');
        $expense('E3', '2026-12-03', ExpenseCategory::Pupuk, 650000);
        $expense('E4', '2026-11-30', ExpenseCategory::Benih, 800000);

        return $d;
    }
}
