<?php

use App\Enums\OrderStatus;
use App\Models\Payment;
use App\Models\Product;
use App\Models\Transaction;
use App\Models\TransactionCorrection;
use App\Models\User;

test('order status can change independently of payments and financial corrections', function (int $paid, string $status) {
    $admin = actingAsAdmin();
    $product = Product::factory()->create();
    $transaction = Transaction::factory()->withLines([[$product, 2, 5000]])->create([
        'order_status' => $status === 'selesai' ? OrderStatus::Disiapkan : OrderStatus::Selesai,
    ]);
    if ($paid > 0) {
        Payment::factory()->create(['transaction_id' => $transaction->id, 'amount' => $paid]);
    }
    $before = $transaction->refresh()->getAttributes();
    $items = $transaction->items()->get()->toArray();
    $payments = $transaction->payments()->get()->toArray();

    $this->patch(route('admin.transactions.orderStatus', $transaction), [
        'order_status' => $status,
        'buyer_name' => 'Unwanted change',
        'total_amount' => 1,
        'items' => [],
    ])->assertSessionHasNoErrors()
        ->assertRedirect(route('admin.transactions.show', $transaction))
        ->assertSessionHas('success', 'Status pesanan diperbarui.');

    $transaction->refresh();
    expect($transaction->order_status->value)->toBe($status);
    expect($transaction->updated_by)->toBe($admin->id);
    expect(collect($transaction->getAttributes())->except(['order_status', 'updated_by', 'updated_at'])->all())
        ->toBe(collect($before)->except(['order_status', 'updated_by', 'updated_at'])->all());
    expect($transaction->items()->get()->toArray())->toBe($items);
    expect($transaction->payments()->get()->toArray())->toBe($payments);
    expect(TransactionCorrection::count())->toBe(0);
})->with(['unpaid' => 0, 'deposit' => 5000, 'fully paid' => 10000])->with(['selesai', 'disiapkan']);

test('invalid order statuses are rejected without changing the transaction', function (mixed $status) {
    actingAsAdmin();
    $product = Product::factory()->create();
    $transaction = Transaction::factory()->withLines([[$product, 2, 5000]])->create();

    $this->patch(route('admin.transactions.orderStatus', $transaction), ['order_status' => $status])
        ->assertSessionHasErrors('order_status');

    expect($transaction->fresh()->order_status)->toBe(OrderStatus::Disiapkan);
})->with([
    'missing' => [null],
    'unknown' => ['unknown'],
    'cancellation' => ['dibatalkan'],
    'array' => [['selesai']],
]);

test('a cancelled order cannot be reopened through its order status', function () {
    actingAsAdmin();
    $product = Product::factory()->create();
    $transaction = Transaction::factory()->withLines([[$product, 2, 5000]])->cancelled()->create();

    $this->patch(route('admin.transactions.orderStatus', $transaction), ['order_status' => 'selesai'])
        ->assertSessionHasErrors(['order_status' => 'Status pesanan transaksi yang dibatalkan tidak dapat diubah.']);

    expect($transaction->fresh()->order_status)->toBe(OrderStatus::Dibatalkan);
});

test('changing order status requires an active administrator', function (bool $inactive) {
    $product = Product::factory()->create();
    $transaction = Transaction::factory()->withLines([[$product, 2, 5000]])->create();
    if ($inactive) {
        $admin = User::factory()->create();
        $this->actingAs($admin);
        $admin->delete();
    }

    $this->patch(route('admin.transactions.orderStatus', $transaction), ['order_status' => 'selesai'])
        ->assertRedirect(route('admin.login'));

    expect($transaction->fresh()->order_status)->toBe(OrderStatus::Disiapkan);
})->with(['guest' => false, 'inactive administrator' => true]);
