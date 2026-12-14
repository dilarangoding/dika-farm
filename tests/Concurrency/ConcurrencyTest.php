<?php

use App\Actions\Finance\RecordPayment;
use App\Models\Product;
use App\Models\Transaction;
use App\Models\User;
use Illuminate\Database\QueryException;
use Illuminate\Support\Facades\DB;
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
