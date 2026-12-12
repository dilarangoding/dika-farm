<?php

use App\Models\BusinessSettings;
use App\Models\Payment;
use App\Models\Product;
use App\Models\Transaction;
use Illuminate\Support\Facades\Route;
use Illuminate\Support\Str;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\Support\CanonicalDataset;

function salePayload(Product $product, array $overrides = []): array
{
    return [
        'submission_token' => (string) Str::uuid(),
        'transaction_date' => now('Asia/Jakarta')->toDateString(),
        'buyer_name' => 'Bu Rina', 'buyer_phone' => '0821 1234 5678',
        'receiving_method' => 'delivery', 'delivery_address' => 'Cilacap',
        'delivery_charge' => 200000, 'order_status' => 'disiapkan',
        'items' => [['product_id' => $product->id, 'quantity' => 300, 'unit_price' => 5000]],
        'payment_status' => 'belum',
        ...$overrides,
    ];
}

test('a sale is saved with server-computed totals and ignores client totals', function () {
    actingAsAdmin();
    $product = Product::factory()->create(['name' => 'Kopi', 'unit' => 'polybag']);

    $this->post(route('admin.sales.store'), salePayload($product, ['total_amount' => 1, 'items_total' => 1, 'payment_status_derived' => 'lunas']))
        ->assertSessionHasNoErrors();

    $t = Transaction::first();
    expect($t->items_total)->toBe(1500000)->and($t->total_amount)->toBe(1700000)->and($t->buyer_phone)->toBe('6282112345678')
        ->and($t->items()->first()->product_name)->toBe('Kopi');
});

test('a sale needs items, a delivery address for delivery and a positive price', function () {
    actingAsAdmin();
    $product = Product::factory()->create();

    $this->post(route('admin.sales.store'), salePayload($product, ['items' => []]))->assertSessionHasErrors('items');
    $this->post(route('admin.sales.store'), salePayload($product, ['delivery_address' => null]))->assertSessionHasErrors('delivery_address');
    $this->post(route('admin.sales.store'), salePayload($product, ['items' => [['product_id' => $product->id, 'quantity' => 1, 'unit_price' => 0]]]))->assertSessionHasErrors('items.0.unit_price');
    $this->post(route('admin.sales.store'), salePayload($product, ['transaction_date' => '2099-01-01']))->assertSessionHasErrors('transaction_date');
    expect(Transaction::count())->toBe(0);
});

test('public order quantity rules do not apply to admin sales', function () {
    actingAsAdmin();
    $product = Product::factory()->create();
    BusinessSettings::current()->update(['order_min_quantity' => 100, 'order_max_quantity' => 200, 'order_quantity_step' => 50]);

    $this->post(route('admin.sales.store'), salePayload($product, ['items' => [['product_id' => $product->id, 'quantity' => 3, 'unit_price' => 5000]]]))
        ->assertSessionHasNoErrors();
    expect(Transaction::count())->toBe(1);
});

test('deposit and paid-in-full create the right payment; duplicate token creates once', function () {
    actingAsAdmin();
    $product = Product::factory()->create();

    $dp = salePayload($product, ['payment_status' => 'dp', 'deposit_amount' => 1000000]);
    $this->post(route('admin.sales.store'), $dp);
    $this->post(route('admin.sales.store'), $dp);
    expect(Transaction::count())->toBe(1)->and((int) Payment::sum('amount'))->toBe(1000000);

    $this->post(route('admin.sales.store'), salePayload($product, ['payment_status' => 'lunas']));
    expect((int) Payment::sum('amount'))->toBe(1000000 + 1700000);

    $this->post(route('admin.sales.store'), salePayload($product, ['payment_status' => 'dp', 'deposit_amount' => 1700000]))->assertSessionHasErrors('deposit_amount');
});

test('transactions with payments cannot change protected fields by ordinary edit', function () {
    $d = CanonicalDataset::seed();
    actingAsAdmin($d->admin);
    $t3 = $d->t['T3'];
    $items = $t3->items->map(fn ($i) => ['product_id' => $i->product_id, 'quantity' => 1, 'unit_price' => $i->unit_price])->all();

    $this->put(route('admin.transactions.update', $t3), [
        'buyer_name' => 'Bu Rina', 'receiving_method' => 'delivery', 'delivery_address' => 'Cilacap', 'order_status' => 'selesai',
        'items' => $items, 'delivery_charge' => 0, 'transaction_date' => '2026-12-04',
    ])->assertSessionHasErrors('items');
    expect($t3->fresh()->total_amount)->toBe(2500000);

    $this->put(route('admin.transactions.update', $t3), [
        'buyer_name' => 'Bu Rina R', 'receiving_method' => 'delivery', 'delivery_address' => 'Cilacap', 'order_status' => 'selesai',
    ])->assertSessionHasNoErrors();
    expect($t3->fresh()->buyer_name)->toBe('Bu Rina R')->and($t3->fresh()->total_amount)->toBe(2500000);
});

test('an unpaid transaction can be edited including items', function () {
    $d = CanonicalDataset::seed();
    actingAsAdmin($d->admin);

    $this->put(route('admin.transactions.update', $d->t['T2']), [
        'buyer_name' => 'Kelompok Tani', 'receiving_method' => 'pickup', 'order_status' => 'disiapkan', 'transaction_date' => '2026-12-03',
        'delivery_charge' => 0, 'items' => [['product_id' => $d->products['aren']->id, 'quantity' => 100, 'unit_price' => 8000]],
    ])->assertSessionHasNoErrors();

    expect($d->t['T2']->fresh()->total_amount)->toBe(800000);
});

test('each protected field is rejected independently on a paid transaction', function (string $field, mixed $value) {
    $d = CanonicalDataset::seed();
    actingAsAdmin($d->admin);

    $this->put(route('admin.transactions.update', $d->t['T3']), [
        'buyer_name' => 'Changed buyer', 'receiving_method' => 'pickup', 'order_status' => 'selesai',
        $field => $value,
    ])->assertSessionHasErrors($field);

    expect($d->t['T3']->fresh()->buyer_name)->toBe('Bu Rina')
        ->and($d->t['T3']->fresh()->total_amount)->toBe(2500000);
})->with([
    'items' => ['items', []],
    'delivery charge' => ['delivery_charge', 0],
    'transaction date' => ['transaction_date', '2026-12-03'],
]);

test('history filters by search, derived status and month, 8 per page', function () {
    $d = CanonicalDataset::seed();
    actingAsAdmin($d->admin);

    $this->get(route('admin.transactions', ['status' => 'sebagian']))->assertInertia(fn (Assert $page) => $page
        ->component('admin/transactions')->where('transactions.data.0.buyer', 'Bu Rina')->has('transactions.data', 1));

    $this->get(route('admin.transactions', ['q' => 'Joko']))->assertInertia(fn (Assert $page) => $page->has('transactions.data', 1));
    $this->get(route('admin.transactions', ['month' => '2026-11']))->assertInertia(fn (Assert $page) => $page->has('transactions.data', 1));
    $this->get(route('admin.transactions'))->assertInertia(fn (Assert $page) => $page
        ->has('transactions.data', 7)->where('counts.semua', 7)->where('counts.lunas', 3)->where('counts.belum', 1)->where('counts.sebagian', 1));
});

test('the detail page exposes derived money and permissions', function () {
    $d = CanonicalDataset::seed();
    actingAsAdmin($d->admin);

    $this->get(route('admin.transactions.show', $d->t['T3']))->assertInertia(fn (Assert $page) => $page
        ->where('transaction.total', 2500000)->where('transaction.effectivePaid', 1000000)->where('transaction.outstanding', 1500000)
        ->where('transaction.paymentStatus', 'sebagian')->where('transaction.can.correct', true));

    $this->get(route('admin.transactions.show', $d->t['T7']))->assertInertia(fn (Assert $page) => $page
        ->where('transaction.paymentStatus', null)->where('transaction.can.recordPayment', false)->has('transaction.cancellation'));
});

test('payments, voids, refunds and cancellation work over HTTP', function () {
    $d = CanonicalDataset::seed();
    actingAsAdmin($d->admin);
    $t2 = $d->t['T2'];

    $this->post(route('admin.transactions.payments.store', $t2), ['submission_token' => (string) Str::uuid(), 'amount' => 5000000, 'paid_on' => '2026-12-10'])
        ->assertSessionHasErrors('amount');
    $this->post(route('admin.transactions.payments.store', $t2), ['submission_token' => (string) Str::uuid(), 'amount' => 4000000, 'paid_on' => '2026-12-10'])
        ->assertSessionHasNoErrors();

    $payment = Payment::where('transaction_id', $t2->id)->first();
    $this->post(route('admin.payments.refund', $payment), ['amount' => 1000000, 'refunded_on' => '2026-12-11', 'reason' => 'kembali'])->assertSessionHasNoErrors();
    $this->post(route('admin.payments.void', $payment), ['reason' => 'x'])->assertSessionHasErrors('reason');

    $this->post(route('admin.transactions.cancel', $t2), ['reason' => 'batal'])->assertSessionHasErrors('resolutions');
    $this->post(route('admin.transactions.cancel', $t2), [
        'reason' => 'batal',
        'resolutions' => [['payment_id' => $payment->id, 'action' => 'refund', 'refunded_on' => '2026-12-11', 'reason' => 'kembali semua']],
    ])->assertSessionHasNoErrors();
    expect($t2->fresh()->isCancelled())->toBeTrue();
});

test('payment dates in the future are rejected', function () {
    $d = CanonicalDataset::seed();
    actingAsAdmin($d->admin);

    $this->post(route('admin.transactions.payments.store', $d->t['T2']), ['submission_token' => (string) Str::uuid(), 'amount' => 1000, 'paid_on' => '2099-01-01'])
        ->assertSessionHasErrors('paid_on');
});

test('there are no delete routes for financial records', function () {
    $names = collect(Route::getRoutes()->getRoutes())->filter(fn ($r) => in_array('DELETE', $r->methods(), true))->map->uri()->implode(',');

    expect($names)->not->toContain('transaksi')->not->toContain('pembayaran')->not->toContain('pengembalian');
});
