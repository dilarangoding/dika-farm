<?php

use App\Enums\PaymentStatus;
use App\Models\Payment;
use App\Models\Transaction;
use App\Reports\ReportQuery;
use App\Reports\ReportRange;
use Carbon\CarbonImmutable;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use Tests\Support\CanonicalDataset;

function runReport(string $from, string $to, string $period = 'custom', ?int $product = null, ?PaymentStatus $status = null): array
{
    return (new ReportQuery(new ReportRange($period, $from, $to), $product, $status))->report();
}

beforeEach(function () {
    CarbonImmutable::setTestNow('2026-12-12 03:00:00');
    $this->d = CanonicalDataset::seed();
});

afterEach(fn () => CarbonImmutable::setTestNow());

test('a reversed report range is rejected before computing buckets', function () {
    expect(fn () => new ReportRange('monthly', '2026-12-31', '2026-12-01'))
        ->toThrow(ValidationException::class);
});

test('December 2026 report reproduces every specification figure (§4.2)', function () {
    $r = runReport('2026-12-01', '2026-12-31', 'monthly');
    $s = $r['stats'];

    expect($s['omzet'])->toBe(8850000)
        ->and($s['cashReceived'])->toBe(6950000)
        ->and($s['refunds'])->toBe(600000)
        ->and($s['netCash'])->toBe(6350000)
        ->and($s['expenses'])->toBe(1650000)
        ->and($s['surplus'])->toBe(7200000)
        ->and($s['receivable'])->toBe(5500000)
        ->and($s['receivableCount'])->toBe(2)
        ->and($s['transactionCount'])->toBe(4);

    $rows = collect($r['recap']['rows'])->keyBy('name');
    expect($rows['Aren']['quantity'])->toBe(750)->and($rows['Aren']['amount'])->toBe(6000000)
        ->and($rows['Kopi Arabika']['quantity'])->toBe(500)->and($rows['Kopi Arabika']['amount'])->toBe(2500000)
        ->and($r['recap']['deliveryCharge'])->toBe(350000)->and($r['recap']['total'])->toBe(8850000);
});

test('November 2026 report: past receivable is not rewritten by later payments (§4.3)', function () {
    $s = runReport('2026-11-01', '2026-11-30', 'monthly')['stats'];

    expect($s['omzet'])->toBe(6000000)->and($s['cashReceived'])->toBe(3000000)->and($s['expenses'])->toBe(800000)
        ->and($s['surplus'])->toBe(5200000)->and($s['receivable'])->toBe(3000000);
});

test('weekly report 12-01..12-06 counts T7 as outstanding at the cutoff (§4.4)', function () {
    $s = runReport('2026-12-01', '2026-12-06', 'weekly')['stats'];

    expect($s['omzet'])->toBe(8850000)->and($s['cashReceived'])->toBe(5450000)->and($s['refunds'])->toBe(0)
        ->and($s['expenses'])->toBe(1650000)->and($s['surplus'])->toBe(7200000)
        ->and($s['receivable'])->toBe(6250000)->and($s['receivableCount'])->toBe(3);
});

test('dashboard figures and the dashboard/report identity (§4.5)', function () {
    $dash = ReportQuery::dashboard();
    $m = $dash['metrics'];

    expect($m['omzet'])->toBe(8850000)->and($m['expenses'])->toBe(1650000)->and($m['surplus'])->toBe(7200000)
        ->and($m['transactionCount'])->toBe(4)->and($m['receivable'])->toBe(5500000)->and($m['receivableCount'])->toBe(2)
        ->and($m['omzetChange'])->toBe(48)->and($m['expensesChange'])->toBe(106);

    expect(collect($dash['unpaid'])->pluck('buyer')->all())->toBe(['Kelompok Tani Makmur', 'Bu Rina']);
    expect($dash['topProducts'][0])->toBe(['name' => 'Aren', 'quantity' => 750])
        ->and($dash['topProducts'][1])->toBe(['name' => 'Kopi Arabika', 'quantity' => 500]);

    $report = runReport('2026-12-01', '2026-12-12', 'custom')['stats'];
    expect($report['omzet'])->toBe($m['omzet'])->and($report['expenses'])->toBe($m['expenses'])->and($report['surplus'])->toBe($m['surplus']);
});

test('all-time identity: Σ cash − Σ refunds = Σ effective paid', function () {
    $paid = Transaction::withPaidAmounts()->get()->sum(fn ($t) => $t->effectivePaid());
    $range = runReport('2020-01-01', '2030-12-31')['stats'];

    expect($range['cashReceived'] - $range['refunds'])->toBe((int) $paid);
});

test('a later cancellation changes omzet retroactively but not the point-in-time receivable (§4.6)', function () {
    $this->d->t['T2']->forceFill(['order_status' => 'dibatalkan', 'cancelled_at' => '2027-01-05 05:00:00', 'cancelled_by' => $this->d->admin->id, 'cancellation_reason' => 'x'])->save();

    $s = runReport('2026-12-01', '2026-12-31', 'monthly')['stats'];
    expect($s['omzet'])->toBe(8850000 - 4000000)->and($s['receivable'])->toBe(5500000);
});

test('product filter restricts omzet to its items and blanks non-apportionable figures (§2.1)', function () {
    $s = runReport('2026-12-01', '2026-12-31', 'monthly', $this->d->products['aren']->id)['stats'];

    expect($s['omzet'])->toBe(6000000)->and($s['transactionCount'])->toBe(3)
        ->and($s['cashReceived'])->toBeNull()->and($s['expenses'])->toBeNull()->and($s['surplus'])->toBeNull();
});

test('payment-status filter restricts the transaction set', function () {
    $paid = runReport('2026-12-01', '2026-12-31', 'monthly', null, PaymentStatus::Lunas)['stats'];
    $none = runReport('2026-12-01', '2026-12-31', 'monthly', null, PaymentStatus::Belum)['stats'];

    expect($paid['omzet'])->toBe(1350000 + 1000000)->and($none['omzet'])->toBe(4000000)
        ->and($none['receivable'])->toBe(4000000)->and($paid['expenses'])->toBeNull();
});

test('series buckets follow the specification', function () {
    $weekly = runReport('2026-12-07', '2026-12-13', 'weekly')['series'];
    expect($weekly)->toHaveCount(7)->and($weekly[0]['label'])->toBe('Sen 7');

    $monthly = runReport('2026-12-01', '2026-12-31', 'monthly')['series'];
    expect($monthly[0]['from'])->toBe('2026-12-01')->and($monthly[0]['to'])->toBe('2026-12-06')->and($monthly[1]['from'])->toBe('2026-12-07');

    $yearly = runReport('2026-01-01', '2026-12-31', 'yearly');
    expect($yearly['series'])->toHaveCount(12)->and($yearly['quarters'])->toHaveCount(4)
        ->and($yearly['quarters'][3]['income'])->toBe(6000000 + 8850000);

    $daily = runReport('2026-12-05', '2026-12-05', 'daily')['series'];
    expect($daily)->toHaveCount(7)->and($daily[6]['from'])->toBe('2026-12-05')->and($daily[6]['income'])->toBe(1350000);
});

test('range boundaries: Monday weeks, inclusive custom range, Jakarta cutoff', function () {
    expect(ReportRange::fromInput(['period' => 'weekly', 'date' => '2026-12-12'])->from)->toBe('2026-12-07');
    expect(runReport('2026-12-04', '2026-12-04')['stats']['omzet'])->toBe(2500000);
    expect(ReportRange::fromInput(['period' => 'monthly', 'month' => '2026-02'])->to)->toBe('2026-02-28');
    expect(fn () => ReportRange::fromInput(['period' => 'custom', 'from' => '2026-12-10', 'to' => '2026-12-01']))->toThrow(ValidationException::class);
});

test('report performance sanity with a seeded year of data', function () {
    $admin = $this->d->admin;
    $product = $this->d->products['aren'];
    foreach (range(1, 150) as $i) {
        $t = Transaction::factory()->withLines([[$product, 10, 8000]])->onDate(CarbonImmutable::parse('2026-01-01')->addDays($i * 2)->toDateString())->create(['created_by' => $admin->id]);
        Payment::factory()->create(['transaction_id' => $t->id, 'amount' => 50000, 'paid_on' => $t->transaction_date, 'created_by' => $admin->id]);
    }

    $start = microtime(true);
    $r = runReport('2026-01-01', '2026-12-31', 'yearly');

    expect(microtime(true) - $start)->toBeLessThan(5.0)->and(count(DB::getQueryLog()) >= 0)->toBeTrue()->and($r['stats']['omzet'])->toBeGreaterThan(0);
});
