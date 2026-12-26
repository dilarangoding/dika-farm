<?php

use App\Actions\Finance\CancelTransaction;
use App\Actions\Orders\ApplyPaymentStatus;
use App\Actions\Orders\PlaceOrder;
use App\Enums\OrderStatus;
use App\Models\Customer;
use App\Models\Payment;
use App\Models\Product;
use App\Models\Transaction;
use App\Models\User;
use App\Reports\ReportQuery;
use Carbon\CarbonImmutable;
use Illuminate\Http\Client\ConnectionException;
use Illuminate\Http\Client\Factory;
use Illuminate\Http\Client\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Str;
use Inertia\Testing\AssertableInertia as Assert;

const SERVER_KEY = 'SB-Mid-server-test';

beforeEach(function () {
    config(['dikafarm.midtrans.server_key' => SERVER_KEY, 'dikafarm.midtrans.client_key' => 'SB-Mid-client-test']);
});

afterEach(fn () => CarbonImmutable::setTestNow());

/** An unpaid order of 4 × Rp5.000 holding stock, with the payment window already opened. */
function unpaidOrder(?Customer $customer = null, int $stock = 10): Transaction
{
    $customer ??= Customer::factory()->create();
    $customer->cartItems()->create(['product_id' => sellable(stock: $stock, price: 5000)->id, 'quantity' => 4]);
    $order = app(PlaceOrder::class)->execute($customer, (string) Str::uuid(), null);
    Transaction::whereKey($order->id)->update(['snap_token' => 'token-1']);

    return $order->fresh();
}

function stockOf(Transaction $order): int
{
    return Product::findOrFail($order->items()->value('product_id'))->stock;
}

/** @return array<string, string> */
function midtransStatus(Transaction $order, string $status = 'settlement', array $overrides = []): array
{
    return [
        'status_code' => '200',
        'order_id' => (string) $order->order_code,
        'transaction_id' => 'trx-'.$order->id,
        'transaction_status' => $status,
        'gross_amount' => $order->total_amount.'.00',
        'settlement_time' => '2026-12-26 09:15:00',
        ...$overrides,
    ];
}

/**
 * Answers every status request with the given body; `null` means Midtrans has no payment.
 *
 * @param  array<string, string>|null  $body
 */
function fakeStatus(?array $body): void
{
    Http::fake(['api.sandbox.midtrans.com/v2/*/status' => Http::response(
        $body ?? ['status_code' => '404', 'status_message' => "Transaction doesn't exist."],
    )]);
}

/**
 * A notification signed the way Midtrans signs it.
 *
 * @param  array<string, string>  $overrides
 * @return array<string, string>
 */
function notification(Transaction $order, array $overrides = []): array
{
    $payload = [...midtransStatus($order), ...$overrides];
    $payload['signature_key'] ??= hash('sha512', $payload['order_id'].$payload['status_code'].$payload['gross_amount'].SERVER_KEY);

    return $payload;
}

test('a notification without the right signature is refused and changes nothing', function (array $overrides) {
    $order = unpaidOrder();
    Http::fake();

    $this->postJson(route('webhooks.midtrans'), [...notification($order), ...$overrides])->assertForbidden();

    expect($order->fresh()->order_status)->toBe(OrderStatus::MenungguBayar);
    Http::assertNothingSent();
})->with([
    'wrong signature' => [['signature_key' => hash('sha512', 'guess')]],
    'no signature' => [['signature_key' => null]],
    'amount changed after signing' => [['gross_amount' => '1.00']],
    'list instead of text' => [['order_id' => ['a']]],
]);

test('without a server key no notification is genuine', function () {
    $order = unpaidOrder();
    config(['dikafarm.midtrans.server_key' => null]);
    $payload = midtransStatus($order);
    $payload['signature_key'] = hash('sha512', $payload['order_id'].$payload['status_code'].$payload['gross_amount']);

    $this->postJson(route('webhooks.midtrans'), $payload)->assertForbidden();
});

test('an unknown order is acknowledged and ignored', function () {
    $order = unpaidOrder();
    Http::fake();

    $this->postJson(route('webhooks.midtrans'), notification($order, ['order_id' => 'payment_notif_test_1']))->assertOk();

    Http::assertNothingSent();
});

test('the notification route has no session, token or login in front of it', function () {
    $route = app('router')->getRoutes()->getByName('webhooks.midtrans');

    expect($route->gatherMiddleware())->toBe(['throttle:webhooks']);
});

test('a settled payment is recorded once, dated the day the money arrived', function () {
    CarbonImmutable::setTestNow('2026-12-25 10:00:00');
    $order = unpaidOrder();
    CarbonImmutable::setTestNow('2026-12-26 02:30:00');
    fakeStatus(midtransStatus($order));

    foreach (range(1, 3) as $attempt) {
        $this->postJson(route('webhooks.midtrans'), notification($order))->assertOk();
    }

    $order->refresh();
    $payment = Payment::sole();
    expect($order->order_status)->toBe(OrderStatus::Dibayar)
        ->and($order->transaction_date)->toBe('2026-12-26')
        // 09:15 in Jakarta.
        ->and($order->paid_at->toDateTimeString())->toBe('2026-12-26 02:15:00')
        ->and($order->attention_note)->toBeNull()
        ->and([$payment->amount, $payment->paid_on, $payment->gateway, $payment->gateway_reference, $payment->created_by])
        ->toBe([20000, '2026-12-26', 'midtrans', 'trx-'.$order->id, null])
        ->and(stockOf($order))->toBe(6)
        ->and(ReportQuery::dashboard()['metrics']['omzet'])->toBe(20000);
});

test('the status asked from Midtrans counts, not the one in the notification', function (?string $real) {
    $order = unpaidOrder();
    fakeStatus($real === null ? null : midtransStatus($order, $real));

    $this->postJson(route('webhooks.midtrans'), notification($order))->assertOk();

    expect($order->fresh()->order_status)->toBe(OrderStatus::MenungguBayar)->and(Payment::count())->toBe(0);
    Http::assertSent(fn (Request $request) => $request->method() === 'GET'
        && $request->url() === 'https://api.sandbox.midtrans.com/v2/'.$order->order_code.'/status'
        && $request->hasHeader('Authorization', 'Basic '.base64_encode(SERVER_KEY.':')));
})->with(['still pending' => ['pending'], 'only authorized' => ['authorize'], 'never chose how to pay' => [null]]);

test('a capture held by the fraud check is not money yet', function () {
    $order = unpaidOrder();
    fakeStatus(midtransStatus($order, 'capture', ['fraud_status' => 'challenge']));

    $this->postJson(route('webhooks.midtrans'), notification($order))->assertOk();

    expect(Payment::count())->toBe(0);
});

test('an amount that does not match the order is refused and flagged', function (string $amount) {
    $order = unpaidOrder();
    fakeStatus(midtransStatus($order, overrides: ['gross_amount' => $amount]));

    $this->postJson(route('webhooks.midtrans'), notification($order))->assertOk();

    expect(Payment::count())->toBe(0)
        ->and($order->fresh()->order_status)->toBe(OrderStatus::MenungguBayar)
        ->and($order->fresh()->attention_note)->toBe(ApplyPaymentStatus::WRONG_AMOUNT);

    // It is not thrown away at the deadline either: somebody has to look at it.
    CarbonImmutable::setTestNow(now()->addHours(25));
    $this->artisan('orders:expire')->assertSuccessful();
    expect($order->fresh()->order_status)->toBe(OrderStatus::MenungguBayar)->and(stockOf($order))->toBe(6);
})->with(['less' => ['1000.00'], 'more' => ['25000.00'], 'with cents' => ['20000.50']]);

test('a payment Midtrans ends releases the stock once', function (string $status) {
    $order = unpaidOrder();
    fakeStatus(midtransStatus($order, $status));

    $this->postJson(route('webhooks.midtrans'), notification($order))->assertOk();
    $this->postJson(route('webhooks.midtrans'), notification($order))->assertOk();

    expect($order->fresh()->order_status)->toBe(OrderStatus::Kedaluwarsa)->and(stockOf($order))->toBe(10);
})->with(['expire', 'cancel', 'deny', 'failure']);

test('when Midtrans cannot be asked, the notification is to be sent again', function () {
    $order = unpaidOrder();
    Http::fake(['api.sandbox.midtrans.com/*' => Http::response('', 500)]);

    $this->postJson(route('webhooks.midtrans'), notification($order))->assertStatus(503);

    expect($order->fresh()->order_status)->toBe(OrderStatus::MenungguBayar);
});

test('one dropped connection is tried again', function () {
    $order = unpaidOrder();
    $attempts = 0;
    Http::fake(['api.sandbox.midtrans.com/*' => function () use (&$attempts, $order) {
        return ++$attempts === 1
            ? throw new ConnectionException('Connection timeout')
            : Http::response(midtransStatus($order));
    }]);

    $this->postJson(route('webhooks.midtrans'), notification($order))->assertOk();

    expect($attempts)->toBe(2)->and($order->fresh()->order_status)->toBe(OrderStatus::Dibayar);
});

test('money that arrives after the deadline revives the order and takes the stock again', function () {
    $order = unpaidOrder(stock: 4);
    fakeStatus(midtransStatus($order, 'expire'));
    $this->postJson(route('webhooks.midtrans'), notification($order))->assertOk();
    // Somebody else took the released units.
    Product::findOrFail($order->items()->value('product_id'))->forceFill(['stock' => 1])->save();

    Http::swap(new Factory);
    Http::preventStrayRequests();
    fakeStatus(midtransStatus($order));
    $this->postJson(route('webhooks.midtrans'), notification($order))->assertOk();

    expect($order->fresh()->order_status)->toBe(OrderStatus::Dibayar)
        ->and($order->fresh()->attention_note)->toBe(ApplyPaymentStatus::PAID_LATE)
        ->and(Payment::count())->toBe(1)
        ->and(stockOf($order))->toBe(-3);
});

test('money for a cancelled order is flagged for a manual refund and stays out of the books', function () {
    $order = unpaidOrder();
    fakeStatus(midtransStatus($order));
    // Cancelled while Midtrans could not be told.
    $order->forceFill([
        'order_status' => OrderStatus::Dibatalkan,
        'cancelled_at' => now(),
        'cancellation_reason' => 'Stok rusak',
        'cancelled_by' => User::factory()->create()->id,
    ])->save();

    $this->postJson(route('webhooks.midtrans'), notification($order))->assertOk();

    expect($order->fresh()->order_status)->toBe(OrderStatus::Dibatalkan)
        ->and($order->fresh()->attention_note)->toBe(ApplyPaymentStatus::PAID_CANCELLED)
        ->and(Payment::count())->toBe(0)
        ->and(ReportQuery::dashboard()['metrics']['omzet'])->toBe(0);
});

test('a second payment and a refund at Midtrans are only flagged', function (string $status, string $reference, string $note) {
    $order = unpaidOrder();
    Http::fakeSequence('api.sandbox.midtrans.com/*')
        ->push(midtransStatus($order))
        ->push(midtransStatus($order, $status, ['transaction_id' => $reference]));

    $this->postJson(route('webhooks.midtrans'), notification($order))->assertOk();
    $this->postJson(route('webhooks.midtrans'), notification($order))->assertOk();

    expect($order->fresh()->order_status)->toBe(OrderStatus::Dibayar)
        ->and($order->fresh()->attention_note)->toBe($note)
        ->and(Payment::count())->toBe(1);
})->with([
    'paid twice' => ['settlement', 'trx-other', ApplyPaymentStatus::PAID_TWICE],
    'refunded' => ['refund', 'trx-other', ApplyPaymentStatus::REVERSED],
    'charged back' => ['partial_chargeback', 'trx-other', ApplyPaymentStatus::REVERSED],
]);

test('checkout asks for a payment window with the server amounts and deadline', function () {
    CarbonImmutable::setTestNow('2026-12-25 10:00:00');
    Http::fake(['app.sandbox.midtrans.com/snap/v1/transactions' => Http::response(['token' => 'snap-abc', 'redirect_url' => 'x'], 201)]);
    $product = sellable(stock: 10, price: 5000, attributes: ['name' => 'Bibit '.str_repeat('Panjang ', 10)]);
    $customer = actingAsBuyer();
    $customer->cartItems()->create(['product_id' => $product->id, 'quantity' => 4]);
    $payload = ['submission_token' => (string) Str::uuid(), 'receiving_method' => 'pickup', 'note' => null];

    $this->post(route('checkout.store'), $payload)->assertSessionHas('openPayment', true);
    $this->post(route('checkout.store'), $payload)->assertSessionHasNoErrors();

    $order = Transaction::sole();
    expect($order->snap_token)->toBe('snap-abc');
    // The second click reuses the token.
    Http::assertSentCount(1);
    Http::assertSent(function (Request $request) use ($order, $customer) {
        expect($request['transaction_details'])->toBe(['order_id' => $order->order_code, 'gross_amount' => 20000])
            ->and(array_sum(array_map(fn (array $item) => $item['price'] * $item['quantity'], $request['item_details'])))->toBe(20000)
            ->and(mb_strlen($request['item_details'][0]['name']))->toBeLessThanOrEqual(50)
            ->and($request['customer_details']['email'])->toBe($customer->email)
            ->and($request['enabled_payments'])->toContain('bca_va', 'echannel', 'other_qris')->not->toContain('gopay', 'credit_card')
            ->and($request['expiry'])->toBe(['start_time' => '2026-12-25 17:00:00 +0700', 'unit' => 'minute', 'duration' => 1440])
            ->and($request['page_expiry'])->toBe(['unit' => 'minute', 'duration' => 1440]);

        return $request->hasHeader('Authorization', 'Basic '.base64_encode(SERVER_KEY.':'));
    });
});

test('the delivery charge is its own line, so the lines add up to the amount', function () {
    Http::fake(['app.sandbox.midtrans.com/*' => Http::response(['token' => 'snap-abc'], 201)]);
    $customer = Customer::factory()->create();
    $order = unpaidOrder($customer);
    $order->forceFill(['snap_token' => null, 'delivery_charge' => 48000, 'total_amount' => 68000])->save();
    actingAsBuyer($customer);

    $this->postJson(route('customer.orders.pay', $order->order_code))->assertOk()->assertExactJson(['token' => 'snap-abc']);

    Http::assertSent(fn (Request $request) => $request['transaction_details']['gross_amount'] === 68000
        && $request['item_details'][1] === ['id' => 'ONGKIR', 'price' => 48000, 'quantity' => 1, 'name' => 'Ongkos kirim']);
});

test('an order stands when the payment window cannot be prepared, and can be retried', function (Closure $fake) {
    Http::fake(['app.sandbox.midtrans.com/*' => $fake()]);
    $customer = actingAsBuyer();
    $customer->cartItems()->create(['product_id' => sellable()->id, 'quantity' => 1]);

    $this->post(route('checkout.store'), ['submission_token' => (string) Str::uuid(), 'receiving_method' => 'pickup'])
        ->assertSessionHasNoErrors()
        ->assertSessionMissing('openPayment');

    $order = Transaction::sole();
    expect($order->snap_token)->toBeNull();
    $this->postJson(route('customer.orders.pay', $order->order_code))
        ->assertUnprocessable()
        ->assertJsonPath('errors.payment.0', 'Pembayaran belum bisa dibuka. Coba lagi sebentar.');
})->with([
    'rejected' => [fn () => Http::response(['error_messages' => ['bad']], 400)],
    'wrong key' => [fn () => Http::response(['error_messages' => ['denied']], 401)],
    'timeout' => [fn () => fn () => throw new ConnectionException('timed out')],
]);

test('only the owner of a still payable order gets a token', function () {
    $order = unpaidOrder();
    Http::fake();

    $this->postJson(route('customer.orders.pay', $order->order_code))->assertUnauthorized();
    actingAsBuyer();
    $this->postJson(route('customer.orders.pay', $order->order_code))->assertNotFound();

    actingAsBuyer($order->customer);
    $order->forceFill(['order_status' => OrderStatus::Dibayar])->save();
    $this->postJson(route('customer.orders.pay', $order->order_code))->assertUnprocessable();

    Http::assertNothingSent();
});

test('the order page offers payment without ever showing the server key', function () {
    $order = unpaidOrder();
    fakeStatus(null);
    actingAsBuyer($order->customer);

    $response = $this->get(route('customer.orders.show', $order->order_code));

    $response->assertInertia(fn (Assert $page) => $page
        ->where('payment', ['clientKey' => 'SB-Mid-client-test', 'scriptUrl' => 'https://app.sandbox.midtrans.com/snap/snap.js'])
        ->where('openPayment', false));
    expect($response->getContent())->not->toContain(SERVER_KEY)->not->toContain('token-1');

    config(['dikafarm.midtrans.client_key' => null]);
    $this->get(route('customer.orders.show', $order->order_code))->assertInertia(fn (Assert $page) => $page->where('payment', null));
});

test('opening an unpaid order asks Midtrans, so a lost notification loses nothing', function () {
    $order = unpaidOrder();
    fakeStatus(midtransStatus($order));
    actingAsBuyer($order->customer);

    $this->get(route('customer.orders.show', $order->order_code))->assertInertia(fn (Assert $page) => $page
        ->where('order.status', 'dibayar')
        ->where('payment', null));
});

test('reloading does not ask Midtrans without end', function () {
    $order = unpaidOrder();
    fakeStatus(midtransStatus($order, 'pending'));
    actingAsBuyer($order->customer);

    foreach (range(1, 10) as $visit) {
        $this->get(route('customer.orders.show', $order->order_code))->assertOk();
    }

    Http::assertSentCount(6);
});

test('at the deadline Midtrans is asked before the stock is released', function (Closure $answer, OrderStatus $status, int $stock) {
    $order = unpaidOrder();
    Http::fake(['api.sandbox.midtrans.com/*' => $answer($order)]);
    CarbonImmutable::setTestNow(now()->addHours(25));

    $this->artisan('orders:expire')->assertSuccessful();
    $this->artisan('orders:expire')->assertSuccessful();

    expect($order->fresh()->order_status)->toBe($status)->and(stockOf($order))->toBe($stock);
})->with([
    'paid, notification lost' => [fn (Transaction $order) => Http::response(midtransStatus($order)), OrderStatus::Dibayar, 6],
    'never chose how to pay' => [fn () => Http::response(['status_code' => '404']), OrderStatus::Kedaluwarsa, 10],
    'still pending' => [fn (Transaction $order) => Http::response(midtransStatus($order, 'pending')), OrderStatus::Kedaluwarsa, 10],
    'expired there' => [fn (Transaction $order) => Http::response(midtransStatus($order, 'expire')), OrderStatus::Kedaluwarsa, 10],
    'cannot be asked' => [fn () => Http::response('', 503), OrderStatus::MenungguBayar, 6],
    'nonsense answer' => [fn () => Http::response(['status_code' => '200']), OrderStatus::MenungguBayar, 6],
]);

test('an order whose payment window never opened expires without asking', function () {
    $order = unpaidOrder();
    Transaction::whereKey($order->id)->update(['snap_token' => null]);
    Http::fake();
    CarbonImmutable::setTestNow(now()->addHours(25));

    $this->artisan('orders:expire')->assertSuccessful();

    expect($order->fresh()->order_status)->toBe(OrderStatus::Kedaluwarsa);
    Http::assertNothingSent();
});

test('cancelling an unpaid order closes its payment at Midtrans', function (string $after, ?string $note) {
    $order = unpaidOrder();
    Http::fake([
        'api.sandbox.midtrans.com/v2/*/expire' => Http::response(['status_code' => $after === 'expire' ? '407' : '412']),
        'api.sandbox.midtrans.com/v2/*/status' => Http::response(midtransStatus($order, $after)),
    ]);

    app(CancelTransaction::class)->execute($order, 'Stok rusak', [], User::factory()->create());

    expect($order->fresh()->order_status)->toBe(OrderStatus::Dibatalkan)
        ->and($order->fresh()->attention_note)->toBe($note)
        ->and(stockOf($order))->toBe(10);
    Http::assertSent(fn (Request $request) => $request->method() === 'POST' && str_ends_with($request->url(), '/v2/'.$order->order_code.'/expire'));
})->with([
    'closed' => ['expire', null],
    'paid in the meantime' => ['settlement', ApplyPaymentStatus::PAID_CANCELLED],
]);

test('the admin sees what needs attention on the transaction', function () {
    $order = unpaidOrder();
    $order->forceFill(['order_status' => OrderStatus::Dibayar, 'paid_at' => now(), 'attention_note' => ApplyPaymentStatus::PAID_LATE])->save();
    actingAsAdmin();

    $this->get(route('admin.transactions.show', $order))->assertInertia(fn (Assert $page) => $page
        ->where('transaction.attentionNote', ApplyPaymentStatus::PAID_LATE));
});
