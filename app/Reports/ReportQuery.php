<?php

namespace App\Reports;

use App\Enums\Availability;
use App\Enums\PaymentStatus;
use App\Models\Expense;
use App\Models\Payment;
use App\Models\PaymentRefund;
use App\Models\Product;
use App\Models\Transaction;
use App\Support\BusinessDate;
use Carbon\CarbonImmutable;
use Carbon\CarbonInterface;
use Illuminate\Support\Collection;

/**
 * The single implementation of every financial figure (FINANCIAL_SPECIFICATION §2).
 * Dashboard, report page, CSV and PDF all read from here. Amounts are integer Rupiah.
 */
final class ReportQuery
{
    private const DAYS_SHORT = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];

    private const DAYS_LONG = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];

    private const MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];

    private const MONTHS_LONG = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];

    public function __construct(
        private readonly ReportRange $range,
        private readonly ?int $productId = null,
        private readonly ?PaymentStatus $paymentStatus = null,
    ) {}

    /**
     * Effective paid of a transaction as of a business date (null = now), per spec §2:
     * payments with paid_on ≤ D not voided before cut(D), minus refunds on them
     * with refunded_on ≤ D not voided before cut(D).
     */
    public static function effectivePaidAsOf(Transaction $transaction, ?string $asOf): int
    {
        $cut = $asOf === null ? null : BusinessDate::cutoff($asOf);
        $paid = 0;

        foreach ($transaction->payments as $payment) {
            if (! self::counts($payment->paid_on, $payment->voided_at, $asOf, $cut)) {
                continue;
            }

            $paid += $payment->amount;

            foreach ($payment->refunds as $refund) {
                if (self::counts($refund->refunded_on, $refund->voided_at, $asOf, $cut)) {
                    $paid -= $refund->amount;
                }
            }
        }

        return $paid;
    }

    private static function counts(string $on, ?CarbonInterface $voidedAt, ?string $asOf, ?CarbonImmutable $cut): bool
    {
        if ($asOf === null) {
            return $voidedAt === null;
        }

        return $on <= $asOf && ! ($voidedAt !== null && $voidedAt->lt($cut));
    }

    /** Whether the transaction counts as cancelled as of a date (null = now). */
    public static function cancelledAsOf(Transaction $transaction, ?string $asOf): bool
    {
        if ($transaction->cancelled_at === null) {
            return false;
        }

        return $asOf === null || $transaction->cancelled_at->lt(BusinessDate::cutoff($asOf));
    }

    /** Outstanding amount (≥ 0) as of a date; null = now. */
    public static function outstandingAsOf(Transaction $transaction, ?string $asOf): int
    {
        return max(0, $transaction->total_amount - self::effectivePaidAsOf($transaction, $asOf));
    }

    public static function statusAsOf(Transaction $transaction, ?string $asOf): PaymentStatus
    {
        return PaymentStatus::derive(max(0, self::effectivePaidAsOf($transaction, $asOf)), $transaction->total_amount);
    }

    /**
     * Full report for the range and filters.
     *
     * @return array<string, mixed>
     */
    public function report(): array
    {
        $from = $this->range->from;
        $to = $this->range->to;
        $filtered = $this->productId !== null || $this->paymentStatus !== null;

        $transactions = $this->transactionsIn($from, $to);
        $eligible = $transactions->filter(fn (Transaction $t) => ! $t->isCancelled() && $this->matches($t));

        $omzet = $eligible->sum(fn (Transaction $t) => $this->contribution($t));
        $count = $eligible->filter(fn (Transaction $t) => $this->contribution($t) > 0)->count();

        $receivableRows = $transactions
            ->filter(fn (Transaction $t) => ! self::cancelledAsOf($t, $to) && $this->matches($t))
            ->map(fn (Transaction $t) => $this->productId === null ? self::outstandingAsOf($t, $to) : 0)
            ->filter(fn (int $amount) => $amount > 0);

        $cash = $this->productId !== null ? null : $this->cashReceived($from, $to);
        $refunds = $this->productId !== null ? null : $this->refundsIn($from, $to);
        $expenses = $filtered ? null : (int) Expense::query()->whereBetween('expense_date', [$from, $to])->sum('amount');

        return [
            'period' => $this->range->period,
            'range' => ['from' => $from, 'to' => $to],
            'label' => $this->range->label(),
            'generatedAt' => BusinessDate::now()->format('Y-m-d H:i'),
            'stats' => [
                'omzet' => $omzet,
                'cashReceived' => $cash,
                'refunds' => $refunds,
                'netCash' => $cash === null ? null : $cash - $refunds,
                'receivable' => $this->productId !== null ? null : (int) $receivableRows->sum(),
                'receivableCount' => $this->productId !== null ? null : $receivableRows->count(),
                'expenses' => $expenses,
                'surplus' => $expenses === null ? null : $omzet - $expenses,
                'transactionCount' => $count,
            ],
            'recap' => $this->recap($eligible),
            'series' => $this->series(),
            'breakdown' => $this->breakdown($eligible),
            'quarters' => $this->range->period === 'yearly' ? $this->quarters() : null,
        ];
    }

    /**
     * Dashboard figures (current month to date, all-time receivable).
     *
     * @return array<string, mixed>
     */
    public static function dashboard(): array
    {
        $today = BusinessDate::today();
        $monthStart = BusinessDate::startOfMonth($today);
        $previousStart = BusinessDate::parse($monthStart)->subMonth()->toDateString();
        $previousEnd = BusinessDate::endOfMonth($previousStart);

        $current = (new self(new ReportRange('custom', $monthStart, $today)))->report();
        $previous = (new self(new ReportRange('custom', $previousStart, $previousEnd)))->report();

        $outstanding = Transaction::query()->withPaidAmounts()->with('items')
            ->where('order_status', '!=', 'dibatalkan')
            ->whereRaw('('.Transaction::paidAmountSql().' - '.Transaction::refundedAmountSql().') < total_amount')
            ->orderBy('transaction_date')->orderBy('id')->get();

        $change = fn (int $now, int $before): ?int => $before === 0 ? null : (int) round(($now - $before) / $before * 100);

        $top = Transaction::query()->with('items')->whereBetween('transaction_date', [$monthStart, $today])
            ->where('order_status', '!=', 'dibatalkan')->get()
            ->flatMap(fn (Transaction $t) => $t->items)->groupBy('product_name')
            ->map(fn (Collection $items, string $name) => ['name' => $name, 'quantity' => (int) $items->sum('quantity')])
            ->sortByDesc('quantity')->take(4)->values()->all();

        return [
            'monthLabel' => self::MONTHS_LONG[(int) substr($today, 5, 2) - 1].' '.substr($today, 0, 4),
            'metrics' => [
                'omzet' => $current['stats']['omzet'],
                'expenses' => $current['stats']['expenses'],
                'surplus' => $current['stats']['surplus'],
                'transactionCount' => $current['stats']['transactionCount'],
                'omzetChange' => $change($current['stats']['omzet'], $previous['stats']['omzet']),
                'expensesChange' => $change($current['stats']['expenses'], $previous['stats']['expenses']),
                'receivable' => (int) $outstanding->sum(fn (Transaction $t) => $t->outstanding()),
                'receivableCount' => $outstanding->count(),
            ],
            'unpaid' => $outstanding->take(10)->map(fn (Transaction $t) => [
                'id' => $t->id,
                'date' => $t->transaction_date,
                'buyer' => $t->buyer_name,
                'items' => $t->items->map(fn ($item) => ['product' => $item->product_name, 'quantity' => $item->quantity])->all(),
                'total' => $t->total_amount,
                'paid' => $t->effectivePaid(),
                'outstanding' => $t->outstanding(),
                'paymentStatus' => $t->paymentStatus()?->value,
            ])->values()->all(),
            'topProducts' => $top,
            'stockAttention' => Product::query()->active()->whereIn('availability', [Availability::Terbatas->value, Availability::Habis->value])
                ->orderBy('name')->get()->map(fn (Product $p) => ['id' => $p->id, 'name' => $p->name, 'availability' => $p->availability->value])->all(),
        ];
    }

    /** @return Collection<int, Transaction> */
    private function transactionsIn(string $from, string $to): Collection
    {
        return Transaction::query()->whereBetween('transaction_date', [$from, $to])->with(['items', 'payments.refunds'])->get();
    }

    /** Whether a transaction passes the payment-status filter (status as of the range end). */
    private function matches(Transaction $transaction): bool
    {
        if ($this->paymentStatus === null) {
            return true;
        }

        return self::statusAsOf($transaction, $this->range->to) === $this->paymentStatus;
    }

    /** Amount a transaction adds to omzet under the filters (items of the product only when filtered by product). */
    private function contribution(Transaction $transaction): int
    {
        if ($this->productId === null) {
            return $transaction->total_amount;
        }

        return (int) $transaction->items->where('product_id', $this->productId)->sum('line_total');
    }

    private function cashReceived(string $from, string $to): int
    {
        return (int) $this->scopeToMatchingTransactions(Payment::query()->whereNull('voided_at')->whereBetween('paid_on', [$from, $to]), 'transaction_id')->sum('amount');
    }

    private function refundsIn(string $from, string $to): int
    {
        $query = PaymentRefund::query()->whereNull('voided_at')->whereBetween('refunded_on', [$from, $to]);

        if ($this->paymentStatus !== null) {
            $query->whereIn('payment_id', Payment::query()->whereIn('transaction_id', $this->matchingTransactionIds())->select('id'));
        }

        return (int) $query->sum('amount');
    }

    /**
     * @template T of \Illuminate\Database\Eloquent\Builder
     *
     * @param  T  $query
     * @return T
     */
    private function scopeToMatchingTransactions($query, string $column)
    {
        return $this->paymentStatus === null ? $query : $query->whereIn($column, $this->matchingTransactionIds());
    }

    /** @return list<int> */
    private function matchingTransactionIds(): array
    {
        return array_values(Transaction::query()->with('payments.refunds')->get()
            ->filter(fn (Transaction $t) => $this->matches($t))->map(fn (Transaction $t) => $t->id)->all());
    }

    /**
     * @param  Collection<int, Transaction>  $eligible
     * @return array{rows: list<array{name: string, quantity: int, amount: int}>, deliveryCharge: int, total: int}
     */
    private function recap(Collection $eligible): array
    {
        $rows = $eligible->flatMap(fn (Transaction $t) => $t->items)
            ->when($this->productId !== null, fn (Collection $items) => $items->where('product_id', $this->productId))
            ->groupBy('product_id')
            ->map(fn (Collection $items) => [
                'name' => (string) $items->first()->product_name,
                'quantity' => (int) $items->sum('quantity'),
                'amount' => (int) $items->sum('line_total'),
            ])->sortByDesc('amount')->values()->all();

        $delivery = $this->productId !== null ? 0 : (int) $eligible->sum('delivery_charge');

        return ['rows' => array_values($rows), 'deliveryCharge' => $delivery, 'total' => (int) array_sum(array_column($rows, 'amount')) + $delivery];
    }

    /**
     * Chart series per spec §2.3.
     *
     * @return list<array{label: string, tooltip: string, from: string, to: string, income: int, expense: int}>
     */
    private function series(): array
    {
        $buckets = $this->buckets();
        $spanFrom = $buckets[0]['from'];
        $spanTo = $buckets[array_key_last($buckets)]['to'];

        $income = $this->transactionsIn($spanFrom, $spanTo)
            ->filter(fn (Transaction $t) => ! $t->isCancelled() && $this->matches($t))
            ->groupBy('transaction_date')->map(fn (Collection $group) => (int) $group->sum(fn (Transaction $t) => $this->contribution($t)));

        $expense = $this->productId !== null || $this->paymentStatus !== null
            ? collect()
            : Expense::query()->whereBetween('expense_date', [$spanFrom, $spanTo])->get()->groupBy('expense_date')->map(fn (Collection $g) => (int) $g->sum('amount'));

        return array_map(fn (array $bucket) => [
            ...$bucket,
            'income' => (int) $income->filter(fn ($v, $date) => $date >= $bucket['from'] && $date <= $bucket['to'])->sum(),
            'expense' => (int) $expense->filter(fn ($v, $date) => $date >= $bucket['from'] && $date <= $bucket['to'])->sum(),
        ], $buckets);
    }

    /**
     * @return non-empty-list<array{label: string, tooltip: string, from: string, to: string}>
     */
    private function buckets(): array
    {
        $from = $this->range->from;
        $to = $this->range->to;
        $days = (int) BusinessDate::parse($from)->diffInDays(BusinessDate::parse($to)) + 1;

        $day = function (string $date): array {
            $d = BusinessDate::parse($date);

            return [
                'label' => self::DAYS_SHORT[$d->dayOfWeek].' '.$d->day,
                'tooltip' => self::DAYS_LONG[$d->dayOfWeek].', '.$d->day.' '.self::MONTHS_SHORT[$d->month - 1],
                'from' => $date,
                'to' => $date,
            ];
        };
        $month = fn (string $first, string $last): array => [
            'label' => self::MONTHS_SHORT[(int) substr($first, 5, 2) - 1],
            'tooltip' => self::MONTHS_LONG[(int) substr($first, 5, 2) - 1].' '.substr($first, 0, 4),
            'from' => $first,
            'to' => $last,
        ];

        switch (true) {
            case $this->range->period === 'daily':
                return array_map(fn (int $i) => $day(BusinessDate::parse($to)->subDays(6 - $i)->toDateString()), range(0, 6));
            case $this->range->period === 'weekly' || ($this->range->period === 'custom' && $days <= 31):
                return array_map(fn (int $i) => $day(BusinessDate::parse($from)->addDays($i)->toDateString()), range(0, $days - 1));
            case $this->range->period === 'monthly':
                $buckets = [];
                $cursor = $from;
                $n = 1;
                do {
                    $end = min(BusinessDate::endOfWeek($cursor), $to);
                    $buckets[] = [
                        'label' => 'Minggu '.$n++,
                        'tooltip' => (int) substr($cursor, 8, 2).($end !== $cursor ? '–'.(int) substr($end, 8, 2) : '').' '.self::MONTHS_SHORT[(int) substr($cursor, 5, 2) - 1],
                        'from' => $cursor,
                        'to' => $end,
                    ];
                    $cursor = BusinessDate::parse($end)->addDay()->toDateString();
                } while ($cursor <= $to);

                return $buckets;
            default:
                $buckets = [];
                $cursor = $from;
                do {
                    $end = min(BusinessDate::endOfMonth($cursor), $to);
                    $bucket = $month($cursor, $end);
                    $bucket['label'] = $this->range->period === 'custom' ? $bucket['label'].' '.substr($cursor, 2, 2) : $bucket['label'];
                    $buckets[] = $bucket;
                    $cursor = BusinessDate::parse($end)->addDay()->toDateString();
                } while ($cursor <= $to);

                return $buckets;
        }
    }

    /**
     * Rows of the breakdown table: one per chart bucket (balance = income − expense),
     * or the day's records for the daily period.
     *
     * @param  Collection<int, Transaction>  $eligible
     * @return array{rows: list<array<string, mixed>>, total: array{income: int, expense: int, balance: int}}
     */
    private function breakdown(Collection $eligible): array
    {
        if ($this->range->period === 'daily') {
            $rows = [];
            foreach ($eligible as $t) {
                $rows[] = ['label' => 'Penjualan · '.$t->buyer_name, 'income' => $this->contribution($t), 'expense' => null, 'balance' => $this->contribution($t)];
            }
            if ($this->productId === null && $this->paymentStatus === null) {
                foreach (Expense::query()->where('expense_date', $this->range->from)->orderBy('id')->get() as $e) {
                    $rows[] = ['label' => 'Pengeluaran · '.$e->description, 'income' => null, 'expense' => $e->amount, 'balance' => -$e->amount];
                }
            }
            $income = (int) array_sum(array_map(fn ($r) => $r['income'] ?? 0, $rows));
            $expense = (int) array_sum(array_map(fn ($r) => $r['expense'] ?? 0, $rows));

            return ['rows' => $rows, 'total' => ['income' => $income, 'expense' => $expense, 'balance' => $income - $expense]];
        }

        $rows = array_map(fn (array $b) => [
            'label' => $b['tooltip'], 'income' => $b['income'], 'expense' => $b['expense'], 'balance' => $b['income'] - $b['expense'],
        ], $this->series());

        $income = (int) array_sum(array_column($rows, 'income'));
        $expense = (int) array_sum(array_column($rows, 'expense'));

        return ['rows' => $rows, 'total' => ['income' => $income, 'expense' => $expense, 'balance' => $income - $expense]];
    }

    /**
     * Quarter table of a yearly report.
     *
     * @return list<array{label: string, income: int, expense: int, balance: int}>
     */
    private function quarters(): array
    {
        $series = $this->series();
        $quarters = [];

        foreach ([0, 1, 2, 3] as $q) {
            $slice = array_slice($series, $q * 3, 3);
            $income = (int) array_sum(array_column($slice, 'income'));
            $expense = (int) array_sum(array_column($slice, 'expense'));
            $quarters[] = ['label' => 'Kuartal '.($q + 1), 'income' => $income, 'expense' => $expense, 'balance' => $income - $expense];
        }

        return $quarters;
    }
}
