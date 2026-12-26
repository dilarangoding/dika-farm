<?php

use App\Actions\Finance\RecordPayment;
use App\Actions\Finance\SaveTransaction;
use App\Actions\Stock\AdjustStock;
use App\Models\Product;
use App\Models\StockMovement;
use App\Models\Transaction;
use App\Models\User;
use Illuminate\Database\ConnectionInterface;
use Illuminate\Database\QueryException;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

beforeEach(function () {
    if (DB::getDriverName() !== 'mysql') {
        $this->markTestSkipped('Concurrency tests need MySQL row locks.');
    }
});

test('a second payment waits for the transaction lock and cannot overpay', function () {
    $admin = User::factory()->create();
    $product = Product::factory()->create();
    $transaction = Transaction::factory()->withLines([[$product, 1, 1000000]])->create(['created_by' => $admin->id]);

    config(['database.connections.mysql_testing_b' => [...config('database.connections.mysql_testing'), 'options' => []]]);
    $connectionA = DB::connection('mysql_testing');
    $connectionB = DB::connection('mysql_testing_b');
    $connectionB->statement('SET SESSION innodb_lock_wait_timeout = 1');

    $connectionA->beginTransaction();
    $connectionA->table('transactions')->where('id', $transaction->id)->lockForUpdate()->first();
    $connectionA->table('payments')->insert([
        'transaction_id' => $transaction->id, 'amount' => 700000, 'paid_on' => '2026-12-10', 'created_by' => $admin->id,
        'created_at' => now(), 'updated_at' => now(),
    ]);

    DB::setDefaultConnection('mysql_testing_b');
    $blocked = false;
    try {
        app(RecordPayment::class)->execute($transaction, 700000, '2026-12-10', null, null, $admin);
    } catch (QueryException $e) {
        $blocked = str_contains($e->getMessage(), 'Lock wait timeout') || str_contains($e->getMessage(), '1205');
    }
    DB::setDefaultConnection('mysql_testing');

    expect($blocked)->toBeTrue();

    $connectionA->commit();

    DB::setDefaultConnection('mysql_testing_b');
    try {
        app(RecordPayment::class)->execute($transaction, 700000, '2026-12-10', null, null, $admin);
        $overpaid = true;
    } catch (ValidationException) {
        $overpaid = false;
    } finally {
        DB::setDefaultConnection('mysql_testing');
    }

    expect($overpaid)->toBeFalse()
        ->and((int) DB::table('payments')->where('transaction_id', $transaction->id)->sum('amount'))->toBe(700000);
});

/**
 * A second connection that gives up after one second instead of waiting for a lock.
 */
function secondConnection(): ConnectionInterface
{
    config(['database.connections.mysql_testing_b' => [...config('database.connections.mysql_testing'), 'options' => []]]);
    $connection = DB::connection('mysql_testing_b');
    $connection->statement('SET SESSION innodb_lock_wait_timeout = 1');

    return $connection;
}

test('a concurrent stock adjustment waits for the product lock and is not lost', function () {
    $admin = User::factory()->create();
    $product = Product::factory()->create(['stock' => 10]);
    secondConnection();
    $connectionA = DB::connection('mysql_testing');
    $adjust = fn () => app(AdjustStock::class)->execute($product, 5, null, (string) Str::uuid(), $admin);

    $connectionA->beginTransaction();
    app(AdjustStock::class)->execute($product, 100, null, (string) Str::uuid(), $admin);

    DB::setDefaultConnection('mysql_testing_b');
    $blocked = false;
    try {
        $adjust();
    } catch (QueryException $e) {
        $blocked = str_contains($e->getMessage(), '1205');
    }
    DB::setDefaultConnection('mysql_testing');

    expect($blocked)->toBeTrue();

    $connectionA->commit();

    DB::setDefaultConnection('mysql_testing_b');
    try {
        $adjust();
    } finally {
        DB::setDefaultConnection('mysql_testing');
    }

    expect($product->fresh()->stock)->toBe(115)
        ->and(StockMovement::orderBy('id')->pluck('balance_after')->all())->toBe([110, 115]);
});

test('a sale locks the product before writing its items, so two sales cannot deadlock', function () {
    $admin = User::factory()->create();
    $product = Product::factory()->create(['stock' => 10]);
    secondConnection();
    $connectionA = DB::connection('mysql_testing');

    $connectionA->beginTransaction();
    $connectionA->table('products')->where('id', $product->id)->lockForUpdate()->first();

    DB::setDefaultConnection('mysql_testing_b');
    $blockedSql = '';
    try {
        app(SaveTransaction::class)->create([
            'transaction_date' => '2026-12-10', 'buyer_name' => 'Bu Rina', 'receiving_method' => 'pickup',
            'items' => [['product_id' => $product->id, 'quantity' => 1, 'unit_price' => 5000]],
        ], $admin);
    } catch (QueryException $e) {
        $blockedSql = $e->getSql();
    } finally {
        DB::setDefaultConnection('mysql_testing');
        $connectionA->rollBack();
    }

    // Waiting on the insert instead would mean the item already held a shared lock on the product.
    expect($blockedSql)->toContain('`products`')->toContain('for update');
});
