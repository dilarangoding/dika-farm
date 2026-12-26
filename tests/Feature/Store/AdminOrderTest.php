<?php

use App\Actions\Orders\ApplyPaymentStatus;
use App\Actions\Orders\PlaceOrder;
use App\Enums\OrderStatus;
use App\Enums\ReceivingMethod;
use App\Models\Customer;
use App\Models\PaymentRefund;
use App\Models\Product;
use App\Models\Transaction;
use App\Models\User;
use App\Reports\ReportQuery;
use App\Support\Payments\GatewayStatus;
use Carbon\CarbonImmutable;
use Illuminate\Http\Client\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Str;
use Inertia\Testing\AssertableInertia as Assert;

/** An unpaid order of 4 × Rp5.000. */
function unpaidStoreOrder(?Customer $customer = null, ReceivingMethod $method = ReceivingMethod::Pickup): Transaction
{
    $customer ??= Customer::factory()->create();
    $customer->cartItems()->create(['product_id' => sellable(stock: 10, price: 5000)->id, 'quantity' => 4]);
    $order = app(PlaceOrder::class)->execute($customer, (string) Str::uuid(), null);
    $order->forceFill(['receiving_method' => $method])->save();

    return $order->fresh();
}

function paidStoreOrder(?Customer $customer = null, ReceivingMethod $method = ReceivingMethod::Pickup): Transaction
{
    $order = unpaidStoreOrder($customer, $method);
    app(ApplyPaymentStatus::class)->execute($order, new GatewayStatus('trx-'.$order->id, 'settlement', null, $order->total_amount, CarbonImmutable::now()));

    return $order->fresh();
}

/** @param  array<string, mixed>  $data */
function advance(Transaction $order, string $status, array $data = [])
{
    return test()->patch(route('admin.orders.update', $order->order_code), ['status' => $status, ...$data]);
}

test('the order and customer pages are closed to guests and buyers', function (string $method, string $route, bool $needsOrder) {
    $order = paidStoreOrder();
    $url = route($route, $needsOrder ? $order->order_code : []);
    $payload = ['status' => 'disiapkan', 'reason' => 'x', 'refunded_on' => now()->toDateString()];

    $this->{$method}($url, $payload)->assertRedirect(route('admin.login'));
    actingAsBuyer($order->customer);
    $this->{$method}($url, $payload)->assertRedirect(route('admin.login'));

    expect($order->fresh()->order_status)->toBe(OrderStatus::Dibayar);
})->with([
    'list' => ['get', 'admin.orders.index', false],
    'detail' => ['get', 'admin.orders.show', true],
    'status' => ['patch', 'admin.orders.update', true],
    'cancel' => ['post', 'admin.orders.cancel', true],
    'customers' => ['get', 'admin.store.customers', false],
]);

test('a pickup order moves from paid to finished one step at a time', function () {
    $order = paidStoreOrder();
    $admin = actingAsAdmin();

    foreach (['disiapkan', 'siap_diambil', 'selesai'] as $status) {
        advance($order, $status)->assertSessionHasNoErrors()->assertRedirect(route('admin.orders.show', $order->order_code));
        expect($order->fresh()->order_status->value)->toBe($status);
    }

    expect($order->fresh()->updated_by)->toBe($admin->id)
        ->and(ReportQuery::dashboard()['metrics']['omzet'])->toBe(20000);
});

test('a delivery order is only shipped with a tracking number', function () {
    $order = paidStoreOrder(method: ReceivingMethod::Delivery);
    actingAsAdmin();
    advance($order, 'disiapkan');

    advance($order, 'dikirim')->assertSessionHasErrors(['tracking_number' => 'Nomor resi wajib diisi.']);
    advance($order, 'dikirim', ['tracking_number' => '   '])->assertSessionHasErrors('tracking_number');
    advance($order, 'dikirim', ['tracking_number' => str_repeat('A', 61)])->assertSessionHasErrors('tracking_number');
    expect($order->fresh()->order_status)->toBe(OrderStatus::Disiapkan);

    advance($order, 'dikirim', ['tracking_number' => 'JNE0012345678901'])->assertSessionHasNoErrors();
    expect([$order->fresh()->order_status, $order->fresh()->tracking_number])->toBe([OrderStatus::Dikirim, 'JNE0012345678901']);

    // The buyer sees it on their own order page.
    actingAsBuyer($order->customer);
    $this->get(route('customer.orders.show', $order->order_code))->assertInertia(fn (Assert $page) => $page
        ->where('order.status', 'dikirim')
        ->where('order.trackingNumber', 'JNE0012345678901'));
});

test('a move the order may not make is refused', function (ReceivingMethod $method, bool $paid, array $done, string $status) {
    $order = $paid ? paidStoreOrder(method: $method) : unpaidStoreOrder(method: $method);
    actingAsAdmin();

    foreach ($done as $step) {
        advance($order, $step, ['tracking_number' => 'R1'])->assertSessionHasNoErrors();
    }

    $before = $order->fresh()->order_status;
    advance($order, $status, ['tracking_number' => 'R1'])->assertSessionHasErrors('status');
    expect($order->fresh()->order_status)->toBe($before);
})->with([
    'unpaid cannot be confirmed' => [ReceivingMethod::Pickup, false, [], 'disiapkan'],
    'paid cannot jump to finished' => [ReceivingMethod::Pickup, true, [], 'selesai'],
    'pickup is never shipped' => [ReceivingMethod::Pickup, true, ['disiapkan'], 'dikirim'],
    'delivery is never picked up' => [ReceivingMethod::Delivery, true, ['disiapkan'], 'siap_diambil'],
    'finished stays finished' => [ReceivingMethod::Pickup, true, ['disiapkan', 'siap_diambil', 'selesai'], 'disiapkan'],
    'paid is set by the system only' => [ReceivingMethod::Pickup, false, [], 'dibayar'],
    'cancelling has its own form' => [ReceivingMethod::Pickup, true, [], 'dibatalkan'],
]);

test('cancelling a paid order records the refund and returns the stock', function () {
    $order = paidStoreOrder();
    $admin = actingAsAdmin();
    $product = Product::findOrFail($order->items()->value('product_id'));
    $cancel = fn (array $data) => $this->post(route('admin.orders.cancel', $order->order_code), $data);

    $cancel(['reason' => ''])->assertSessionHasErrors(['reason' => 'Alasan pembatalan wajib diisi.']);
    $cancel(['reason' => 'Stok rusak'])->assertSessionHasErrors('refunded_on');
    $cancel(['reason' => 'Stok rusak', 'refunded_on' => now()->addDays(2)->toDateString()])->assertSessionHasErrors('refunded_on');
    expect($order->fresh()->order_status)->toBe(OrderStatus::Dibayar)->and($product->fresh()->stock)->toBe(6);

    $today = now('Asia/Jakarta')->toDateString();
    $cancel(['reason' => 'Stok rusak', 'refunded_on' => $today])->assertSessionHasNoErrors();

    $refund = PaymentRefund::sole();
    expect($order->fresh()->order_status)->toBe(OrderStatus::Dibatalkan)
        ->and($order->fresh()->cancelled_by)->toBe($admin->id)
        ->and([$refund->amount, $refund->refunded_on, $refund->reason])->toBe([20000, $today, 'Stok rusak'])
        ->and($product->fresh()->stock)->toBe(10)
        ->and(ReportQuery::dashboard()['metrics']['omzet'])->toBe(0);

    $this->get(route('admin.orders.show', $order->order_code))->assertInertia(fn (Assert $page) => $page
        ->where('order.canCancel', false)
        ->where('order.refundedAt', $today)
        ->where('order.cancellation.reason', 'Stok rusak'));
});

test('cancelling an unpaid order asks for no refund and closes the payment window', function () {
    config(['dikafarm.midtrans.server_key' => 'SB-Mid-server-test', 'dikafarm.midtrans.client_key' => 'SB-Mid-client-test']);
    Http::fake(['api.sandbox.midtrans.com/*' => Http::response(['status_code' => '404'])]);
    $order = unpaidStoreOrder();
    Transaction::whereKey($order->id)->update(['snap_token' => 'token-1']);
    actingAsAdmin();

    $this->post(route('admin.orders.cancel', $order->order_code), ['reason' => 'Pembeli minta'])->assertSessionHasNoErrors();

    expect($order->fresh()->order_status)->toBe(OrderStatus::Dibatalkan)->and(PaymentRefund::count())->toBe(0);
    Http::assertSent(fn (Request $request) => str_ends_with($request->url(), '/v2/'.$order->order_code.'/expire'));
});

test('a shipped order can no longer be cancelled', function () {
    $order = paidStoreOrder(method: ReceivingMethod::Delivery);
    actingAsAdmin();
    advance($order, 'disiapkan');
    advance($order, 'dikirim', ['tracking_number' => 'R1']);

    $this->post(route('admin.orders.cancel', $order->order_code), ['reason' => 'x', 'refunded_on' => now()->toDateString()])
        ->assertSessionHasErrors('reason');

    expect($order->fresh()->order_status)->toBe(OrderStatus::Dikirim)->and(PaymentRefund::count())->toBe(0);
});

test('a manual sale is not reachable as an online order', function () {
    $sale = Transaction::factory()->create();
    Transaction::whereKey($sale->id)->update(['order_code' => 'DF-MANUAL']);
    actingAsAdmin();

    $this->get(route('admin.orders.show', 'DF-MANUAL'))->assertNotFound();
    $this->patch(route('admin.orders.update', 'DF-MANUAL'), ['status' => 'selesai'])->assertNotFound();
    $this->post(route('admin.orders.cancel', 'DF-MANUAL'), ['reason' => 'x'])->assertNotFound();
    $this->get(route('admin.orders.index'))->assertInertia(fn (Assert $page) => $page->where('orders.data', []));
});

test('the list filters, searches and counts online orders', function () {
    $rina = Customer::factory()->create(['name' => 'Rina Wati', 'phone' => '6282155557781']);
    $waiting = unpaidStoreOrder($rina);
    $paid = paidStoreOrder(Customer::factory()->create(['name' => 'Budi_Santoso']));
    $flagged = paidStoreOrder();
    $flagged->forceFill(['attention_note' => ApplyPaymentStatus::PAID_LATE])->save();
    actingAsAdmin();
    $list = fn (array $query) => $this->get(route('admin.orders.index', $query));
    $codes = fn (array $query) => array_column($list($query)->viewData('page')['props']['orders']['data'], 'code');

    $list([])->assertInertia(fn (Assert $page) => $page
        ->where('counts', ['semua' => 3, 'dibayar' => 2, 'disiapkan' => 0, 'menunggu' => 1, 'perhatian' => 1])
        ->where('orders.page.total', 3)
        ->where('orders.data.0.code', $flagged->order_code)
        ->where('orders.data.0.total', 20000));

    expect($codes(['status' => 'menunggu']))->toBe([$waiting->order_code])
        ->and($codes(['status' => 'perhatian']))->toBe([$flagged->order_code])
        ->and($codes(['status' => 'dibayar']))->toBe([$flagged->order_code, $paid->order_code])
        ->and($codes(['q' => '0821 5555']))->toBe([$waiting->order_code])
        ->and($codes(['q' => 'rina']))->toBe([$waiting->order_code])
        ->and($codes(['q' => $paid->order_code]))->toBe([$paid->order_code])
        // A wildcard typed by the admin is matched literally.
        ->and($codes(['q' => '_']))->toBe([$paid->order_code])
        ->and($codes(['status' => 'bogus']))->toHaveCount(3);
});

test('the detail shows the payment and what a cancellation would return', function () {
    $order = paidStoreOrder();
    $order->forceFill(['shipping_weight_grams' => 2500])->save();
    actingAsAdmin();

    $this->get(route('admin.orders.show', $order->order_code))->assertInertia(fn (Assert $page) => $page
        ->component('admin/order-detail')
        ->where('order.email', $order->customer->email)
        ->where('order.whatsappPhone', $order->buyer_phone)
        ->where('order.weightKg', 2.5)
        ->where('order.payment.reference', 'trx-'.$order->id)
        ->where('order.payment.recorded', true)
        ->where('order.refundAmount', 20000)
        ->where('order.canCancel', true));

    // The books page knows this money can only come back by cancelling.
    $this->get(route('admin.transactions.show', $order))->assertInertia(fn (Assert $page) => $page
        ->where('transaction.payments.0.fromGateway', true));

    $this->get(route('admin.orders.show', 'DF-000000-NOPE00'))->assertNotFound();
});

test('money for a cancelled order shows as not recorded', function () {
    $order = unpaidStoreOrder();
    $order->forceFill(['order_status' => OrderStatus::Dibatalkan, 'cancelled_at' => now(), 'cancellation_reason' => 'x', 'cancelled_by' => User::factory()->create()->id])->save();
    app(ApplyPaymentStatus::class)->execute($order, new GatewayStatus('trx-late', 'settlement', null, $order->total_amount, null));
    actingAsAdmin();

    $this->get(route('admin.orders.show', $order->order_code))->assertInertia(fn (Assert $page) => $page
        ->where('order.payment', ['reference' => null, 'paidAt' => null, 'recorded' => false])
        ->where('order.refundAmount', 0)
        ->where('order.attentionNote', ApplyPaymentStatus::PAID_CANCELLED));
});

test('the customer list counts paid orders only and can be searched', function () {
    $buyer = Customer::factory()->create(['name' => 'Rina Wati', 'email' => 'rina@example.test', 'phone' => '6282155557781']);
    paidStoreOrder($buyer);
    unpaidStoreOrder($buyer);
    Customer::factory()->count(11)->create(['created_at' => now()->subDay()]);
    actingAsAdmin();

    $this->get(route('admin.store.customers', ['q' => '0821 5555']))->assertInertia(fn (Assert $page) => $page
        ->component('admin/customers')
        ->where('customers.data.0.paidOrders', 1)
        ->where('customers.data.0.phone', '0821 5555 7781')
        ->where('customers.data.0.whatsappPhone', '6282155557781')
        ->where('customers.page.total', 1)
        ->missing('customers.data.0.password'));

    $this->get(route('admin.store.customers', ['page' => 2]))->assertInertia(fn (Assert $page) => $page
        ->where('customers.page.total', 12)
        ->has('customers.data', 2));
});
