<?php

use App\Enums\OrderStatus;
use App\Enums\PaymentStatus;
use App\Models\Payment;
use App\Models\PaymentRefund;
use App\Models\Transaction;
use App\Reports\ReportExporter;
use App\Reports\ReportQuery;
use App\Reports\ReportRange;
use Carbon\CarbonImmutable;
use Illuminate\Support\Str;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\Support\CanonicalDataset;

beforeEach(function () {
    CarbonImmutable::setTestNow('2026-12-12 03:00:00');
    $this->d = CanonicalDataset::seed();
});

afterEach(fn () => CarbonImmutable::setTestNow());

/** Everything the reports and dashboard show for the canonical dataset, before and after. */
function booksSnapshot(): array
{
    $report = fn (string $from, string $to, string $period, mixed ...$filters) => collect(
        (new ReportQuery(new ReportRange($period, $from, $to), ...$filters))->report()
    )->except('generatedAt')->all();

    return [
        'december' => $report('2026-12-01', '2026-12-31', 'monthly'),
        'week' => $report('2026-12-01', '2026-12-06', 'weekly'),
        'day' => $report('2026-12-05', '2026-12-05', 'daily'),
        'year' => $report('2026-01-01', '2026-12-31', 'yearly'),
        'unpaidOnly' => $report('2026-12-01', '2026-12-31', 'monthly', null, PaymentStatus::Belum),
        'export' => ReportExporter::summaryRows($report('2026-12-01', '2026-12-31', 'monthly')),
        'dashboard' => ReportQuery::dashboard(),
    ];
}

/** An online order of 100 Aren (Rp800.000), dated 5 December. */
function onlineOrder(CanonicalDataset $data, array $state = []): Transaction
{
    return Transaction::factory()->online()->withLines([[$data->products['aren'], 100, 8000]])
        ->onDate('2026-12-05')->state($state)->create();
}

function paidOnlineOrder(CanonicalDataset $data, OrderStatus $status = OrderStatus::Dibayar): Transaction
{
    $order = Transaction::factory()->online()->paid($status, '2026-12-05 03:00:00')
        ->withLines([[$data->products['aren'], 100, 8000]])->onDate('2026-12-05')->create();
    Payment::factory()->gateway()->create(['transaction_id' => $order->id, 'amount' => 800000, 'paid_on' => '2026-12-05']);

    return $order;
}

test('unpaid, expired and never-paid cancelled orders change no report figure', function () {
    $before = booksSnapshot();

    onlineOrder($this->d);
    onlineOrder($this->d, ['order_status' => OrderStatus::Kedaluwarsa]);
    // Cancelled later: as of earlier dates a manual sale would still be owed, this never was.
    onlineOrder($this->d, [
        'order_status' => OrderStatus::Dibatalkan, 'cancelled_at' => '2027-01-05 05:00:00',
        'cancelled_by' => $this->d->admin->id, 'cancellation_reason' => 'x',
    ]);

    expect(booksSnapshot())->toEqual($before);
});

test('a paid order counts on its payment date, with nothing owed', function () {
    $before = booksSnapshot();

    paidOnlineOrder($this->d);
    $after = booksSnapshot();

    expect($after['december']['stats']['omzet'])->toBe($before['december']['stats']['omzet'] + 800000)
        ->and($after['december']['stats']['cashReceived'])->toBe($before['december']['stats']['cashReceived'] + 800000)
        ->and($after['december']['stats']['receivable'])->toBe($before['december']['stats']['receivable'])
        ->and($after['dashboard']['metrics']['omzet'])->toBe($before['dashboard']['metrics']['omzet'] + 800000)
        ->and($after['dashboard']['metrics']['receivable'])->toBe($before['dashboard']['metrics']['receivable'])
        ->and($after['dashboard']['topProducts'][0])->toBe(['name' => 'Aren', 'quantity' => 850]);
});

test('the transaction history leaves unpaid and expired orders out', function () {
    $unpaid = onlineOrder($this->d);
    $expired = onlineOrder($this->d, ['order_status' => OrderStatus::Kedaluwarsa]);
    $paid = paidOnlineOrder($this->d);
    actingAsAdmin();

    $this->get(route('admin.transactions'))->assertInertia(fn (Assert $page) => $page
        ->where('counts.semua', 8)
        ->where('counts.belum', fn (int $count) => $count === Transaction::query()->wherePaymentStatus(PaymentStatus::Belum)->count())
        ->where('transactions.data', fn ($rows) => collect($rows)->pluck('id')->doesntContain($unpaid->id)
            && collect($rows)->pluck('id')->doesntContain($expired->id)
            && collect($rows)->firstWhere('id', $paid->id)['online'] === ['orderCode' => $paid->order_code, 'status' => 'dibayar']));

    $this->get(route('admin.transactions.show', $unpaid))->assertNotFound();
    $this->get(route('admin.transactions.show', $expired))->assertNotFound();
});

test('a paid online order can only be read and cancelled by an admin', function () {
    $order = paidOnlineOrder($this->d);
    $payment = $order->payments()->sole();
    actingAsAdmin();
    $item = ['product_id' => $this->d->products['aren']->id, 'quantity' => 1, 'unit_price' => 1];

    $this->get(route('admin.transactions.show', $order))->assertInertia(fn (Assert $page) => $page
        ->where('transaction.can', ['edit' => false, 'correct' => false, 'recordPayment' => false, 'cancel' => true]));
    $this->get(route('admin.transactions.edit', $order))->assertNotFound();

    $this->put(route('admin.transactions.update', $order), [
        'transaction_date' => '2026-12-01', 'buyer_name' => 'Lain', 'receiving_method' => 'pickup', 'delivery_charge' => 0, 'items' => [$item],
    ])->assertSessionHasErrors();
    $this->put(route('admin.transactions.correct', $order), [
        'transaction_date' => '2026-12-05', 'delivery_charge' => 0, 'items' => [$item], 'reason' => 'x',
    ])->assertSessionHasErrors();
    $this->patch(route('admin.transactions.orderStatus', $order), ['order_status' => 'selesai'])->assertSessionHasErrors('order_status');
    $this->post(route('admin.transactions.payments.store', $order), ['amount' => 1000, 'paid_on' => '2026-12-06', 'submission_token' => (string) Str::uuid()])
        ->assertSessionHasErrors(['amount' => 'Pembayaran pesanan online tidak dicatat manual.']);
    $this->post(route('admin.payments.void', $payment), ['reason' => 'x'])->assertSessionHasErrors('reason');
    $this->post(route('admin.payments.refund', $payment), ['amount' => 1000, 'refunded_on' => '2026-12-06', 'reason' => 'x'])
        ->assertSessionHasErrors('amount');

    expect($order->fresh()->only(['buyer_name', 'total_amount']))->toBe(['buyer_name' => $order->buyer_name, 'total_amount' => 800000])
        ->and($order->fresh()->order_status)->toBe(OrderStatus::Dibayar)
        ->and($payment->fresh()->voided_at)->toBeNull()
        ->and(PaymentRefund::where('payment_id', $payment->id)->count())->toBe(0);
});

test('cancelling a paid online order records the refund and leaves no sale', function () {
    $before = booksSnapshot();
    $order = paidOnlineOrder($this->d);
    $payment = $order->payments()->sole();
    actingAsAdmin();
    $resolution = fn (string $action) => [
        'reason' => 'Stok rusak',
        'resolutions' => [['payment_id' => $payment->id, 'action' => $action, 'refunded_on' => '2026-12-06', 'reason' => 'Ditransfer balik']],
    ];

    $this->post(route('admin.transactions.cancel', $order), $resolution('void'))->assertSessionHasErrors('resolutions');
    $this->post(route('admin.transactions.cancel', $order), $resolution('refund'))->assertSessionHasNoErrors();

    $after = booksSnapshot();
    expect($order->fresh()->order_status)->toBe(OrderStatus::Dibatalkan)
        ->and($after['december']['stats']['omzet'])->toBe($before['december']['stats']['omzet'])
        ->and($after['december']['stats']['netCash'])->toBe($before['december']['stats']['netCash']);
});

test('an order already handed over cannot be cancelled', function () {
    $order = paidOnlineOrder($this->d, OrderStatus::SiapDiambil);
    actingAsAdmin();

    $this->post(route('admin.transactions.cancel', $order), [
        'reason' => 'x',
        'resolutions' => [['payment_id' => $order->payments()->sole()->id, 'action' => 'refund', 'refunded_on' => '2026-12-06', 'reason' => 'x']],
    ])->assertSessionHasErrors('reason');

    expect($order->fresh()->order_status)->toBe(OrderStatus::SiapDiambil);
});

test('a manual sale cannot be given an online-only status', function (string $status) {
    actingAsAdmin();

    $this->patch(route('admin.transactions.orderStatus', $this->d->t['T2']), ['order_status' => $status])
        ->assertSessionHasErrors('order_status');
})->with(['menunggu_bayar', 'dibayar', 'siap_diambil', 'dikirim', 'kedaluwarsa']);
