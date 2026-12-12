<?php

use App\Models\Expense;
use App\Models\TransactionItem;
use App\Reports\ReportQuery;
use Carbon\CarbonImmutable;
use Tests\Support\CanonicalDataset;

beforeEach(function () {
    CarbonImmutable::setTestNow('2026-12-12 03:00:00');
    $d = CanonicalDataset::seed();
    actingAsAdmin($d->admin);
    $this->query = ['period' => 'monthly', 'month' => '2026-12'];
});

afterEach(fn () => CarbonImmutable::setTestNow());

test('the report page defers the aggregate and validates the custom range', function () {
    $this->get(route('admin.reports', $this->query))->assertOk();
    $this->get(route('admin.reports', ['period' => 'custom', 'from' => '2026-12-10', 'to' => '2026-12-01']))->assertSessionHasErrors('to');
});

test('CSV export contains the same figures as the page with raw integer cells', function () {
    $response = $this->get(route('admin.reports.export', ['format' => 'csv', ...$this->query]));
    $response->assertOk()->assertHeader('X-Content-Type-Options', 'nosniff');
    expect($response->headers->get('Content-Disposition'))->toContain('laporan-keuangan-monthly-2026-12-01_2026-12-31.csv');

    $csv = $response->streamedContent();
    expect($csv)->toStartWith("\xEF\xBB\xBF")
        ->toContain('Laporan Keuangan DikaFarm')->toContain('Dihitung pada')
        ->toContain('Omzet,8850000')->toContain('"Kas diterima",6950000')->toContain('"Pengembalian dana",600000')
        ->toContain('"Selisih operasional (omzet dikurangi pengeluaran)",7200000')->toContain('Piutang,5500000')
        ->not->toContain('Laba bersih');
});

test('CSV text cells are guarded against formula injection', function () {
    TransactionItem::where('product_name', 'Aren')->update(['product_name' => '=HYPERLINK("x")']);
    Expense::factory()->create(['expense_date' => '2026-12-05', 'description' => '=HYPERLINK("x")', 'amount' => 1000, 'created_by' => auth()->id()]);

    $csv = $this->get(route('admin.reports.export', ['format' => 'csv', 'period' => 'daily', 'date' => '2026-12-05']))->streamedContent();

    expect($csv)->toContain("'=HYPERLINK")->not->toContain(',=HYPERLINK');
});

test('PDF export returns an attachment', function () {
    $response = $this->get(route('admin.reports.export', ['format' => 'pdf', ...$this->query]));

    $response->assertOk();
    expect($response->headers->get('Content-Type'))->toContain('application/pdf')
        ->and($response->headers->get('Content-Disposition'))->toContain('laporan-keuangan-monthly-2026-12-01_2026-12-31.pdf')
        ->and(substr($response->getContent(), 0, 4))->toBe('%PDF');
});

test('exports reject unknown formats and guests', function () {
    $this->get(route('admin.reports.export', ['format' => 'xls']))->assertNotFound();
    auth()->logout();
    $this->get(route('admin.reports.export', ['format' => 'csv']))->assertRedirect(route('admin.login'));
});

test('the dashboard page is served with deferred metrics', function () {
    $this->get(route('admin.dashboard'))->assertOk();
    expect(ReportQuery::dashboard()['metrics']['omzet'])->toBe(8850000);
});
