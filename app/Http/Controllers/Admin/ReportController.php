<?php

namespace App\Http\Controllers\Admin;

use App\Enums\PaymentStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\ReportFilterRequest;
use App\Models\Product;
use App\Reports\ReportExporter;
use Illuminate\Http\Response;
use Inertia\Inertia;
use Inertia\Response as InertiaResponse;
use Symfony\Component\HttpFoundation\StreamedResponse;

class ReportController extends Controller
{
    public function index(ReportFilterRequest $request): InertiaResponse
    {
        $query = $request->reportQuery();

        return Inertia::render('admin/reports', [
            'filters' => $request->filters(),
            'products' => Product::query()->orderBy('name')->get(['id', 'name'])->all(),
            'report' => Inertia::defer(fn () => $query->report()),
        ]);
    }

    public function export(ReportFilterRequest $request, string $format, ReportExporter $exporter): Response|StreamedResponse
    {
        abort_unless(in_array($format, ['csv', 'pdf'], true), 404);

        $report = $request->reportQuery()->report();
        $filters = $request->filters();
        $product = $filters['product'] === null ? 'Semua' : (string) Product::query()->whereKey($filters['product'])->value('name');
        $payment = $filters['payment'] === null ? 'Semua' : PaymentStatus::from($filters['payment'])->label();

        return $format === 'csv' ? $exporter->csv($report, $product, $payment) : $exporter->pdf($report, $product, $payment);
    }
}
