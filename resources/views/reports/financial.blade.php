<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="utf-8">
    <title>Laporan Keuangan DikaFarm</title>
    <style>
        @page { margin: 28px 32px; }
        body { font-family: DejaVu Sans, sans-serif; font-size: 11px; color: #1f2933; }
        h1 { font-size: 18px; margin: 0 0 4px; color: #1f5132; }
        h2 { font-size: 13px; margin: 22px 0 6px; color: #1f5132; }
        .muted { color: #6b7280; }
        table { width: 100%; border-collapse: collapse; }
        th, td { padding: 5px 6px; border-bottom: 1px solid #d9dee3; text-align: left; vertical-align: top; }
        th { background: #f1f5f2; font-weight: bold; }
        .num { text-align: right; white-space: nowrap; }
        tr.total td { font-weight: bold; border-top: 2px solid #1f5132; }
    </style>
</head>
<body>
    <h1>Laporan Keuangan DikaFarm</h1>
    <p class="muted">
        Periode: {{ $report['label'] }} ({{ $report['range']['from'] }} s.d. {{ $report['range']['to'] }})<br>
        Jenis bibit: {{ $productName }} · Status bayar: {{ $paymentLabel }}<br>
        Dihitung pada: {{ $report['generatedAt'] }} WIB
    </p>

    <h2>Ringkasan</h2>
    <table>
        @foreach ($summary as [$label, $value])
            <tr><td>{{ $label }}</td><td class="num">{{ $label === 'Jumlah transaksi' ? $report['stats']['transactionCount'] : $value }}</td></tr>
        @endforeach
    </table>

    <h2>Rekap per jenis bibit</h2>
    <table>
        <tr><th>Bibit</th><th class="num">Terjual</th><th class="num">Omzet</th></tr>
        @forelse ($report['recap']['rows'] as $row)
            <tr><td>{{ $row['name'] }}</td><td class="num">{{ number_format($row['quantity'], 0, ',', '.') }}</td><td class="num">Rp{{ number_format($row['amount'], 0, ',', '.') }}</td></tr>
        @empty
            <tr><td colspan="3" class="muted">Tidak ada penjualan.</td></tr>
        @endforelse
        <tr><td>Ongkos kirim</td><td></td><td class="num">Rp{{ number_format($report['recap']['deliveryCharge'], 0, ',', '.') }}</td></tr>
        <tr class="total"><td>Total</td><td></td><td class="num">Rp{{ number_format($report['recap']['total'], 0, ',', '.') }}</td></tr>
    </table>

    <h2>Rincian</h2>
    <table>
        <tr><th>Keterangan</th><th class="num">Pemasukan</th><th class="num">Pengeluaran</th><th class="num">Saldo</th></tr>
        @foreach ($report['breakdown']['rows'] as $row)
            <tr>
                <td>{{ $row['label'] }}</td>
                <td class="num">{{ $row['income'] === null ? '–' : 'Rp'.number_format($row['income'], 0, ',', '.') }}</td>
                <td class="num">{{ $row['expense'] === null ? '–' : 'Rp'.number_format($row['expense'], 0, ',', '.') }}</td>
                <td class="num">{{ ($row['balance'] < 0 ? '–' : '').'Rp'.number_format(abs($row['balance']), 0, ',', '.') }}</td>
            </tr>
        @endforeach
        @php($t = $report['breakdown']['total'])
        <tr class="total">
            <td>Total</td>
            <td class="num">Rp{{ number_format($t['income'], 0, ',', '.') }}</td>
            <td class="num">Rp{{ number_format($t['expense'], 0, ',', '.') }}</td>
            <td class="num">{{ ($t['balance'] < 0 ? '–' : '').'Rp'.number_format(abs($t['balance']), 0, ',', '.') }}</td>
        </tr>
    </table>
</body>
</html>
