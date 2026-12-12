<?php

use App\Actions\Finance\CancelTransaction;
use App\Actions\Finance\CorrectTransaction;
use App\Actions\Finance\RecordPayment;
use App\Actions\Finance\RefundPayment;
use App\Actions\Finance\VoidPayment;
use App\Actions\Finance\VoidRefund;
use App\Enums\PaymentStatus;
use App\Models\Payment;
use App\Models\Product;
use App\Models\Transaction;
use App\Models\TransactionCorrection;
use Illuminate\Database\QueryException;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use Tests\Support\CanonicalDataset;

function effective(Transaction $t): int
{
    return Transaction::withPaidAmounts()->findOrFail($t->id)->effectivePaid();
}

function sale(int $total = 6000000): Transaction
{
    $product = Product::factory()->create();

    return Transaction::factory()->withLines([[$product, 1, $total]])->create();
}

test('payment status is derived from effective paid (canonical T1)', function () {
    $d = CanonicalDataset::seed();
    $t1 = $d->t['T1'];
    $record = app(RecordPayment::class);

    $t1->payments()->delete();
    expect(Transaction::withPaidAmounts()->find($t1->id)->paymentStatus())->toBe(PaymentStatus::Belum);

    $record->execute($t1, 3000000, '2026-11-28', null, null, $d->admin);
    expect(Transaction::withPaidAmounts()->find($t1->id)->paymentStatus())->toBe(PaymentStatus::Sebagian);

    $record->execute($t1, 1500000, '2026-12-05', null, null, $d->admin);
    $record->execute($t1, 1500000, '2026-12-10', null, null, $d->admin);
    $loaded = Transaction::withPaidAmounts()->find($t1->id);
    expect($loaded->paymentStatus())->toBe(PaymentStatus::Lunas)->and($loaded->outstanding())->toBe(0);

    expect(fn () => $record->execute($t1, 1, '2026-12-11', null, null, $d->admin))->toThrow(ValidationException::class);
});

test('overpayment, zero amounts and payments on cancelled transactions are rejected', function () {
    $d = CanonicalDataset::seed();
    $record = app(RecordPayment::class);

    expect(fn () => $record->execute($d->t['T2'], 4000001, '2026-12-10', null, null, $d->admin))->toThrow(ValidationException::class);
    expect(fn () => $record->execute($d->t['T2'], 0, '2026-12-10', null, null, $d->admin))->toThrow(ValidationException::class);
    expect(fn () => $record->execute($d->t['T7'], 1000, '2026-12-10', null, null, $d->admin))->toThrow(ValidationException::class);
    expect(Payment::where('transaction_id', $d->t['T2']->id)->count())->toBe(0);
});

test('a wrong payment must be voided before its replacement fits (T4)', function () {
    $d = CanonicalDataset::seed();
    $record = app(RecordPayment::class);
    $t4 = $d->t['T4'];

    $d->p['P6']->forceFill(['voided_at' => now(), 'voided_by' => $d->admin->id, 'void_reason' => 'x'])->save();
    $d->p['P5']->forceFill(['voided_at' => null, 'voided_by' => null, 'void_reason' => null])->save();

    expect(fn () => $record->execute($t4, 1350000, '2026-12-05', null, null, $d->admin))->toThrow(ValidationException::class);

    app(VoidPayment::class)->execute($d->p['P5'], 'nominal salah', $d->admin);
    $record->execute($t4, 1350000, '2026-12-05', null, null, $d->admin);

    expect(effective($t4))->toBe(1350000);
});

test('the same submission token creates one payment', function () {
    $d = CanonicalDataset::seed();
    $record = app(RecordPayment::class);
    $token = (string) str()->uuid();

    $a = $record->execute($d->t['T2'], 1000000, '2026-12-10', null, $token, $d->admin);
    $b = $record->execute($d->t['T2'], 1000000, '2026-12-10', null, $token, $d->admin);

    expect($b->id)->toBe($a->id)->and(Payment::where('transaction_id', $d->t['T2']->id)->count())->toBe(1);
});

test('void is not a refund: voiding removes the payment, refunding keeps it', function () {
    $d = CanonicalDataset::seed();

    app(VoidPayment::class)->execute($d->p['P8'], 'salah catat', $d->admin);
    expect(effective($d->t['T6']))->toBe(0)->and($d->p['P8']->fresh()->voided_at)->not->toBeNull();

    $t = sale(1000000);
    $payment = app(RecordPayment::class)->execute($t, 1000000, '2026-12-10', null, null, $d->admin);
    app(RefundPayment::class)->execute($payment, 400000, '2026-12-11', 'sebagian', $d->admin);

    expect(effective($t))->toBe(600000)->and($payment->fresh()->voided_at)->toBeNull();
    expect(fn () => app(VoidPayment::class)->execute($payment, 'x', $d->admin))->toThrow(ValidationException::class);
});

test('refunds cannot exceed the refundable balance and a voided payment cannot be refunded', function () {
    $d = CanonicalDataset::seed();
    $refund = app(RefundPayment::class);

    expect(fn () => $refund->execute($d->p['P8'], 1000001, '2026-12-11', 'x', $d->admin))->toThrow(ValidationException::class);
    expect(fn () => $refund->execute($d->p['P5'], 1000, '2026-12-11', 'x', $d->admin))->toThrow(ValidationException::class);
    expect(fn () => $refund->execute($d->p['P8'], 1000, '2026-12-01', 'sebelum bayar', $d->admin))->toThrow(ValidationException::class);

    $refund->execute($d->p['P8'], 1000000, '2026-12-11', 'semua', $d->admin);
    expect(fn () => $refund->execute($d->p['P8'], 1, '2026-12-11', 'lagi', $d->admin))->toThrow(ValidationException::class);
});

test('a buyer can pay again after a refund, within the total', function () {
    $d = CanonicalDataset::seed();
    $t = sale(1000000);
    $record = app(RecordPayment::class);
    $payment = $record->execute($t, 1000000, '2026-12-10', null, null, $d->admin);
    app(RefundPayment::class)->execute($payment, 1000000, '2026-12-11', 'batal sebagian', $d->admin);

    expect(effective($t))->toBe(0);
    $record->execute($t, 1000000, '2026-12-12', null, null, $d->admin);
    expect(effective($t))->toBe(1000000);
    expect(fn () => $record->execute($t, 1, '2026-12-12', null, null, $d->admin))->toThrow(ValidationException::class);
});

test('voiding a refund cannot push effective paid above the total', function () {
    $d = CanonicalDataset::seed();
    $t = sale(1000000);
    $record = app(RecordPayment::class);
    $payment = $record->execute($t, 1000000, '2026-12-10', null, null, $d->admin);
    $refund = app(RefundPayment::class)->execute($payment, 1000000, '2026-12-11', 'x', $d->admin);
    $record->execute($t, 1000000, '2026-12-12', null, null, $d->admin);

    expect(fn () => app(VoidRefund::class)->execute($refund, 'salah', $d->admin))->toThrow(ValidationException::class);
});

test('cancelling needs every payment resolved and ends with zero effective paid (T5)', function () {
    $d = CanonicalDataset::seed();
    $t = sale(600000);
    $payment = app(RecordPayment::class)->execute($t, 600000, '2026-12-02', null, null, $d->admin);
    $cancel = app(CancelTransaction::class);

    expect(fn () => $cancel->execute($t, 'batal', [], $d->admin))->toThrow(ValidationException::class);
    expect($t->fresh()->isCancelled())->toBeFalse();

    $cancel->execute($t, 'dibatalkan pembeli', [['payment_id' => $payment->id, 'action' => 'refund', 'refunded_on' => '2026-12-08', 'reason' => 'dana dikembalikan']], $d->admin);

    $t = $t->fresh();
    expect($t->isCancelled())->toBeTrue()->and($t->cancelled_by)->toBe($d->admin->id)->and(effective($t))->toBe(0);
    expect(fn () => app(RecordPayment::class)->execute($t, 1000, '2026-12-12', null, null, $d->admin))->toThrow(ValidationException::class);
});

test('cancelling with a void resolution leaves no refund', function () {
    $d = CanonicalDataset::seed();
    $t = sale(600000);
    $payment = app(RecordPayment::class)->execute($t, 600000, '2026-12-02', null, null, $d->admin);

    app(CancelTransaction::class)->execute($t, 'batal', [['payment_id' => $payment->id, 'action' => 'void', 'reason' => 'tidak pernah diterima']], $d->admin);

    expect($payment->fresh()->voided_at)->not->toBeNull()->and($payment->refunds()->count())->toBe(0);
});

test('a correction snapshots the previous state and respects effective paid (T3)', function () {
    $d = CanonicalDataset::seed();
    $t3 = $d->t['T3'];
    $items = $t3->items->map(fn ($i) => ['product_id' => $i->product_id, 'quantity' => $i->quantity, 'unit_price' => $i->unit_price])->all();

    $result = app(CorrectTransaction::class)->execute($t3, ['transaction_date' => '2026-12-04', 'delivery_charge' => 250000, 'items' => $items], 'ongkir naik', $d->admin);

    expect($result->total_amount)->toBe(2550000);
    $correction = TransactionCorrection::firstWhere('transaction_id', $t3->id);
    expect($correction->before_total)->toBe(2500000)->and($correction->after_total)->toBe(2550000)->and($correction->before_snapshot['delivery_charge'])->toBe(200000);

    $small = [['product_id' => $items[0]['product_id'], 'quantity' => 1, 'unit_price' => 1000]];
    expect(fn () => app(CorrectTransaction::class)->execute($t3, ['transaction_date' => '2026-12-04', 'delivery_charge' => 0, 'items' => $small], 'terlalu kecil', $d->admin))
        ->toThrow(ValidationException::class);
});

test('item snapshots survive product edits and archiving', function () {
    $d = CanonicalDataset::seed();
    $d->products['aren']->update(['name' => 'Nama Baru', 'unit' => 'batang']);
    $d->products['aren']->forceFill(['archived_at' => now()])->save();

    $item = $d->t['T2']->items()->first();
    expect($item->product_name)->toBe('Aren')->and($item->unit)->toBe('polybag')->and($item->unit_price)->toBe(8000);
});

test('transactions and payments cannot be deleted through the database', function () {
    $d = CanonicalDataset::seed();

    expect(fn () => $d->t['T1']->delete())->toThrow(QueryException::class);
})->skip(fn () => DB::getDriverName() !== 'mysql', 'RESTRICT foreign keys need MySQL');

test('MySQL CHECK constraints reject inconsistent rows', function () {
    $d = CanonicalDataset::seed();

    expect(fn () => DB::table('transactions')->where('id', $d->t['T1']->id)->update(['total_amount' => 1]))->toThrow(QueryException::class);
    expect(fn () => DB::table('payments')->where('id', $d->p['P1']->id)->update(['amount' => 0]))->toThrow(QueryException::class);
    expect(fn () => DB::table('payments')->where('id', $d->p['P1']->id)->update(['voided_at' => now()]))->toThrow(QueryException::class);
})->skip(fn () => DB::getDriverName() !== 'mysql', 'CHECK constraints need MySQL');
