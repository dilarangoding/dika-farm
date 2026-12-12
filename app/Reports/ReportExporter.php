<?php

namespace App\Reports;

use App\Support\Rupiah;
use Barryvdh\DomPDF\Facade\Pdf;
use Illuminate\Http\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

/**
 * CSV and PDF renderings of the same report data the page shows.
 */
final class ReportExporter
{
    /**
     * @param  array<string, mixed>  $report
     */
    public function csv(array $report, string $productName, string $paymentLabel): StreamedResponse
    {
        $name = $this->filename($report, 'csv');

        return response()->streamDownload(function () use ($report, $productName, $paymentLabel): void {
            $out = fopen('php://output', 'w');
            if ($out === false) {
                throw new \RuntimeException('Unable to open CSV output stream.');
            }

            fwrite($out, "\xEF\xBB\xBF");
            $put = fn (array $row) => fputcsv($out, array_map(fn ($cell) => is_string($cell) ? self::guard($cell) : $cell, $row));

            $put(['Laporan Keuangan DikaFarm']);
            $put(['Periode', $report['label'], $report['range']['from'], $report['range']['to']]);
            $put(['Jenis bibit', $productName]);
            $put(['Status bayar', $paymentLabel]);
            $put(['Dihitung pada', $report['generatedAt'].' WIB']);
            $put([]);
            $put(['Ringkasan', 'Jumlah (Rp)']);
            foreach (self::summaryRows($report) as [$label, $value]) {
                $put([$label, $value ?? '']);
            }
            $put([]);
            $put(['Rekap per jenis bibit', 'Jumlah terjual', 'Omzet (Rp)']);
            foreach ($report['recap']['rows'] as $row) {
                $put([$row['name'], $row['quantity'], $row['amount']]);
            }
            $put(['Ongkos kirim', '', $report['recap']['deliveryCharge']]);
            $put(['Total', '', $report['recap']['total']]);
            $put([]);
            $put(['Rincian', 'Pemasukan (Rp)', 'Pengeluaran (Rp)', 'Saldo (Rp)']);
            foreach ($report['breakdown']['rows'] as $row) {
                $put([$row['label'], $row['income'] ?? '', $row['expense'] ?? '', $row['balance']]);
            }
            $t = $report['breakdown']['total'];
            $put(['Total', $t['income'], $t['expense'], $t['balance']]);
            fclose($out);
        }, $name, ['Content-Type' => 'text/csv; charset=UTF-8', 'X-Content-Type-Options' => 'nosniff']);
    }

    /**
     * @param  array<string, mixed>  $report
     */
    public function pdf(array $report, string $productName, string $paymentLabel): Response
    {
        $pdf = Pdf::loadView('reports.financial', [
            'report' => $report,
            'summary' => array_map(fn (array $row) => [$row[0], $row[1] === null ? '–' : Rupiah::format($row[1])], self::summaryRows($report)),
            'productName' => $productName,
            'paymentLabel' => $paymentLabel,
        ])->setPaper('a4', 'portrait');

        return $pdf->download($this->filename($report, 'pdf'));
    }

    /**
     * @param  array<string, mixed>  $report
     * @return list<array{0: string, 1: int|null}>
     */
    public static function summaryRows(array $report): array
    {
        $s = $report['stats'];

        return [
            ['Omzet', $s['omzet']],
            ['Kas diterima', $s['cashReceived']],
            ['Pengembalian dana', $s['refunds']],
            ['Kas bersih diterima', $s['netCash']],
            ['Piutang', $s['receivable']],
            ['Pengeluaran', $s['expenses']],
            ['Selisih operasional (omzet dikurangi pengeluaran)', $s['surplus']],
            ['Jumlah transaksi', $s['transactionCount']],
        ];
    }

    /** Formula-injection guard for text cells; numbers are written raw. */
    private static function guard(string $value): string
    {
        return $value !== '' && in_array($value[0], ['=', '+', '-', '@', "\t", "\r"], true) ? "'".$value : $value;
    }

    /**
     * @param  array<string, mixed>  $report
     */
    private function filename(array $report, string $extension): string
    {
        return sprintf('laporan-keuangan-%s-%s_%s.%s', $report['period'], $report['range']['from'], $report['range']['to'], $extension);
    }
}
