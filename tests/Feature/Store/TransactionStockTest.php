<?php

use App\Actions\Stock\SyncTransactionStock;
use App\Models\Product;
use App\Models\StockMovement;
use App\Models\Transaction;
use Illuminate\Support\Str;
use Inertia\Testing\AssertableInertia as Assert;

/**
 * @param  list<array{0: Product, 1: int}>  $lines
 */
function stockSalePayload(array $lines, array $overrides = []): array
{
    return [
        'submission_token' => (string) Str::uuid(),
        'transaction_date' => now('Asia/Jakarta')->toDateString(),
        'buyer_name' => 'Bu Rina', 'receiving_method' => 'pickup', 'delivery_charge' => 0,
        'order_status' => 'disiapkan', 'payment_status' => 'belum',
        'items' => array_map(fn (array $line) => ['product_id' => $line[0]->id, 'quantity' => $line[1], 'unit_price' => 5000], $lines),
        ...$overrides,
    ];
}

/**
 * @param  list<array{0: Product, 1: int}>  $lines
 */
function recordSale(array $lines, array $overrides = []): Transaction
{
    test()->post(route('admin.sales.store'), stockSalePayload($lines, $overrides))->assertSessionHasNoErrors();

    return Transaction::query()->latest('id')->firstOrFail();
}

function stocked(int $stock): Product
{
    return Product::factory()->create(['stock' => $stock]);
}

test('a manual sale takes its items out of stock, once per submission', function () {
    $admin = actingAsAdmin();
    $product = stocked(100);
    $payload = stockSalePayload([[$product, 30]]);

    $this->post(route('admin.sales.store'), $payload)->assertSessionHasNoErrors();
    $this->post(route('admin.sales.store'), $payload)->assertSessionHasNoErrors();

    $transaction = Transaction::firstOrFail();
    $movement = StockMovement::sole();
    expect($product->fresh()->stock)->toBe(70)
        ->and($transaction->stock_applied)->toBeTrue()
        ->and([$movement->delta, $movement->balance_after, $movement->reason->value, $movement->transaction_id, $movement->user_id])
        ->toBe([-30, 70, 'sale', $transaction->id, $admin->id]);
});

test('a manual sale is never blocked and can leave stock negative', function () {
    actingAsAdmin();
    $product = stocked(12);

    recordSale([[$product, 20]]);

    expect($product->fresh()->stock)->toBe(-8);
});

test('rows of the same product are taken out together', function () {
    actingAsAdmin();
    $product = stocked(100);

    recordSale([[$product, 10], [$product, 5]]);

    expect($product->fresh()->stock)->toBe(85)->and(StockMovement::count())->toBe(1);
});

test('a rejected sale leaves stock untouched', function () {
    actingAsAdmin();
    $product = stocked(100);

    $this->post(route('admin.sales.store'), stockSalePayload([[$product, 10]], ['payment_status' => 'dp', 'deposit_amount' => 50000]))
        ->assertSessionHasErrors('deposit_amount');

    expect($product->fresh()->stock)->toBe(100)->and(StockMovement::count())->toBe(0);
});

test('editing a sale moves only the difference, including a swapped product', function () {
    actingAsAdmin();
    $kopi = stocked(100);
    $aren = stocked(50);
    $transaction = recordSale([[$kopi, 30]]);

    $edit = fn (array $lines) => $this->put(route('admin.transactions.update', $transaction), stockSalePayload($lines))->assertSessionHasNoErrors();

    $edit([[$kopi, 45]]);
    expect($kopi->fresh()->stock)->toBe(55);

    $edit([[$kopi, 20]]);
    expect($kopi->fresh()->stock)->toBe(80);

    $edit([[$aren, 10]]);
    expect($kopi->fresh()->stock)->toBe(100)->and($aren->fresh()->stock)->toBe(40);

    $movements = StockMovement::count();
    $edit([[$aren, 10]]);
    expect(StockMovement::count())->toBe($movements);
});

test('a correction of a paid sale updates stock', function () {
    actingAsAdmin();
    $product = stocked(100);
    $transaction = recordSale([[$product, 30]], ['payment_status' => 'dp', 'deposit_amount' => 1000]);

    $this->put(route('admin.transactions.correct', $transaction), [
        'reason' => 'Salah hitung', 'transaction_date' => $transaction->transaction_date, 'delivery_charge' => 0,
        'items' => [['product_id' => $product->id, 'quantity' => 40, 'unit_price' => 5000]],
    ])->assertSessionHasNoErrors();

    expect($product->fresh()->stock)->toBe(60);
});

test('a rejected correction leaves stock untouched', function () {
    actingAsAdmin();
    $product = stocked(100);
    $transaction = recordSale([[$product, 30]], ['payment_status' => 'lunas']);

    $this->put(route('admin.transactions.correct', $transaction), [
        'reason' => 'Kurang', 'transaction_date' => $transaction->transaction_date, 'delivery_charge' => 0,
        'items' => [['product_id' => $product->id, 'quantity' => 1, 'unit_price' => 5000]],
    ])->assertSessionHasErrors('items');

    expect($product->fresh()->stock)->toBe(70);
});

test('cancelling a sale puts its stock back, once', function () {
    actingAsAdmin();
    $product = stocked(100);
    $transaction = recordSale([[$product, 30]]);

    $cancel = fn () => $this->post(route('admin.transactions.cancel', $transaction), ['reason' => 'Batal', 'resolutions' => []]);
    $cancel()->assertSessionHasNoErrors();
    $cancel()->assertSessionHasErrors('reason');
    app(SyncTransactionStock::class)->execute($transaction->fresh(), null);

    expect($product->fresh()->stock)->toBe(100)
        ->and(StockMovement::count())->toBe(2)
        ->and(StockMovement::latest('id')->first()->only(['delta', 'note']))->toBe(['delta' => 30, 'note' => 'dibatalkan']);

    $this->get(route('admin.store.stock'))->assertInertia(fn (Assert $page) => $page
        ->where('items.0.movements.0.label', 'Dikembalikan (dibatalkan)')
        ->where('items.0.movements.0.note', null)
        ->where('items.0.movements.1.label', 'Penjualan manual'));
});

test('changing the order status does not move stock', function () {
    actingAsAdmin();
    $product = stocked(100);
    $transaction = recordSale([[$product, 30]]);

    $this->patch(route('admin.transactions.orderStatus', $transaction), ['order_status' => 'selesai'])->assertSessionHasNoErrors();

    expect($product->fresh()->stock)->toBe(70)->and(StockMovement::count())->toBe(1);
});

test('transactions recorded before stock existed never move it', function () {
    $admin = actingAsAdmin();
    $product = stocked(100);
    $edited = Transaction::factory()->withLines([[$product, 10, 5000]])->create(['created_by' => $admin->id]);
    $corrected = Transaction::factory()->withLines([[$product, 10, 5000]])->create(['created_by' => $admin->id]);

    $this->put(route('admin.transactions.update', $edited), stockSalePayload([[$product, 99]]))->assertSessionHasNoErrors();
    $this->put(route('admin.transactions.correct', $corrected), [
        'reason' => 'Koreksi', 'transaction_date' => $corrected->transaction_date, 'delivery_charge' => 0,
        'items' => [['product_id' => $product->id, 'quantity' => 50, 'unit_price' => 5000]],
    ])->assertSessionHasNoErrors();
    $this->post(route('admin.transactions.cancel', $edited), ['reason' => 'Batal', 'resolutions' => []])->assertSessionHasNoErrors();

    expect($product->fresh()->stock)->toBe(100)->and(StockMovement::count())->toBe(0);
});

test('the sale form shows recorded stock', function () {
    actingAsAdmin();
    stocked(12);

    $this->get(route('admin.sales'))->assertInertia(fn (Assert $page) => $page->where('products.0.stock', 12));
});

test('while editing, what the transaction already holds counts as available', function () {
    actingAsAdmin();
    $product = stocked(100);
    $transaction = recordSale([[$product, 30]]);

    $this->get(route('admin.transactions.edit', $transaction))->assertInertia(fn (Assert $page) => $page->where('products.0.stock', 100));
});

test('editing a transaction from before stock existed shows no stock', function () {
    $admin = actingAsAdmin();
    $product = stocked(1);
    $legacy = Transaction::factory()->withLines([[$product, 10, 5000]])->create(['created_by' => $admin->id]);

    $this->get(route('admin.transactions.edit', $legacy))->assertInertia(fn (Assert $page) => $page->missing('products.0.stock'));
});
