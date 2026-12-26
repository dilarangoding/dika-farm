<?php

use App\Actions\Finance\RecordPayment;
use App\Actions\Finance\SaveTransaction;
use App\Actions\Orders\ApplyPaymentStatus;
use App\Actions\Orders\PlaceOrder;
use App\Actions\Stock\AdjustStock;
use App\Models\Customer;
use App\Models\Payment;
use App\Models\Product;
use App\Models\StockMovement;
use App\Models\Transaction;
use App\Models\User;
use App\Support\Payments\GatewayStatus;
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

test('two buyers cannot both order the last stock', function () {
    $product = Product::factory()->create(['stock' => 5]);
    [$first, $second] = Customer::factory()->count(2)->create()->all();
    foreach ([$first, $second] as $customer) {
        $customer->cartItems()->create(['product_id' => $product->id, 'quantity' => 5]);
    }
    secondConnection();
    $connectionA = DB::connection('mysql_testing');
    // Loaded on the connection in use: a model keeps the connection it came from for its relations.
    $checkout = fn (Customer $customer) => app(PlaceOrder::class)->execute(Customer::findOrFail($customer->id), (string) Str::uuid(), null);

    // The first checkout has not committed yet.
    $connectionA->beginTransaction();
    $checkout($first);

    DB::setDefaultConnection('mysql_testing_b');
    $blockedSql = '';
    try {
        $checkout($second);
    } catch (QueryException $e) {
        $blockedSql = $e->getSql();
    }
    DB::setDefaultConnection('mysql_testing');

    // It must wait before it reads the stock, not later when writing the items.
    expect($blockedSql)->toContain('`products`')->toContain('for update');

    $connectionA->commit();

    DB::setDefaultConnection('mysql_testing_b');
    $error = '';
    try {
        $checkout($second);
    } catch (ValidationException $e) {
        $error = $e->errors()['cart'][0];
    } finally {
        DB::setDefaultConnection('mysql_testing');
    }

    expect($error)->toContain('Stok habis')
        ->and($product->fresh()->stock)->toBe(0)
        ->and(Transaction::count())->toBe(1);
});

test('a double click waits for the first checkout instead of making a second order', function () {
    $product = Product::factory()->create(['stock' => 5]);
    $customer = Customer::factory()->create();
    $customer->cartItems()->create(['product_id' => $product->id, 'quantity' => 2]);
    $token = (string) Str::uuid();
    secondConnection();
    $connectionA = DB::connection('mysql_testing');
    $checkout = fn () => app(PlaceOrder::class)->execute(Customer::findOrFail($customer->id), $token, null);

    $connectionA->beginTransaction();
    $first = $checkout();

    DB::setDefaultConnection('mysql_testing_b');
    $blockedSql = '';
    try {
        $checkout();
    } catch (QueryException $e) {
        $blockedSql = $e->getSql();
    }
    DB::setDefaultConnection('mysql_testing');

    // It stops at the buyer's row, before reading a cart the first request is emptying.
    expect($blockedSql)->toContain('`customers`')->toContain('for update');

    $connectionA->commit();

    DB::setDefaultConnection('mysql_testing_b');
    try {
        $again = $checkout();
    } finally {
        DB::setDefaultConnection('mysql_testing');
    }

    expect($again->id)->toBe($first->id)
        ->and(Transaction::count())->toBe(1)
        ->and($product->fresh()->stock)->toBe(3);
});

test('two tabs cannot leave a buyer with two unpaid orders', function () {
    $product = Product::factory()->create(['stock' => 10]);
    $customer = Customer::factory()->create();
    $customer->cartItems()->create(['product_id' => $product->id, 'quantity' => 2]);
    secondConnection();
    $connectionA = DB::connection('mysql_testing');
    // A new token every time, as two checkout tabs have.
    $checkout = fn () => app(PlaceOrder::class)->execute(Customer::findOrFail($customer->id), (string) Str::uuid(), null);

    $connectionA->beginTransaction();
    $checkout();

    DB::setDefaultConnection('mysql_testing_b');
    $blockedSql = '';
    try {
        $checkout();
    } catch (QueryException $e) {
        $blockedSql = $e->getSql();
    }
    DB::setDefaultConnection('mysql_testing');

    expect($blockedSql)->toContain('`customers`')->toContain('for update');

    $connectionA->commit();

    DB::setDefaultConnection('mysql_testing_b');
    $errors = [];
    try {
        $checkout();
    } catch (ValidationException $e) {
        $errors = array_keys($e->errors());
    } finally {
        DB::setDefaultConnection('mysql_testing');
    }

    expect($errors)->toBe(['unpaid'])
        ->and(Transaction::count())->toBe(1)
        ->and($product->fresh()->stock)->toBe(8);
});

test('two notifications for one payment cannot record it twice', function () {
    $product = Product::factory()->create(['stock' => 5, 'base_price' => 5000]);
    $customer = Customer::factory()->create();
    $customer->cartItems()->create(['product_id' => $product->id, 'quantity' => 2]);
    $order = app(PlaceOrder::class)->execute($customer, (string) Str::uuid(), null);
    secondConnection();
    $connectionA = DB::connection('mysql_testing');
    $settle = fn () => app(ApplyPaymentStatus::class)
        ->execute(Transaction::findOrFail($order->id), new GatewayStatus('trx-1', 'settlement', null, 10000, null));

    $connectionA->beginTransaction();
    $settle();

    DB::setDefaultConnection('mysql_testing_b');
    $blockedSql = '';
    try {
        $settle();
    } catch (QueryException $e) {
        $blockedSql = $e->getSql();
    }
    DB::setDefaultConnection('mysql_testing');

    // It waits for the order's row before looking for an existing payment.
    expect($blockedSql)->toContain('`transactions`')->toContain('for update');

    $connectionA->commit();

    DB::setDefaultConnection('mysql_testing_b');
    try {
        $settle();
    } finally {
        DB::setDefaultConnection('mysql_testing');
    }

    expect(Payment::count())->toBe(1)
        ->and(Transaction::findOrFail($order->id)->attention_note)->toBeNull();
});
