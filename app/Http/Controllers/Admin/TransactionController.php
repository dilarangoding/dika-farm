<?php

namespace App\Http\Controllers\Admin;

use App\Actions\Finance\CancelTransaction;
use App\Actions\Finance\CorrectTransaction;
use App\Actions\Finance\SaveTransaction;
use App\Actions\Stock\SyncTransactionStock;
use App\Enums\OrderStatus;
use App\Enums\PaymentStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\CancelTransactionRequest;
use App\Http\Requests\Admin\CorrectTransactionRequest;
use App\Http\Requests\Admin\UpdateOrderStatusRequest;
use App\Http\Requests\Admin\UpdateTransactionRequest;
use App\Models\Payment;
use App\Models\Product;
use App\Models\Transaction;
use App\Models\TransactionCorrection;
use App\Support\BusinessDate;
use App\Support\PhoneNumber;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class TransactionController extends Controller
{
    private const PAGE_SIZE = 8;

    public function index(Request $request): Response
    {
        $q = trim((string) $request->query('q', ''));
        $month = (string) $request->query('month', '');
        $month = preg_match('/^\d{4}-(0[1-9]|1[0-2])$/', $month) === 1 ? $month : '';
        $status = (string) $request->query('status', 'semua');

        $base = Transaction::query()
            ->inHistory()
            ->when($q !== '', function ($query) use ($q): void {
                $like = '%'.str_replace(['\\', '%', '_'], ['\\\\', '\\%', '\\_'], $q).'%';
                $query->where(fn ($inner) => $inner->where('buyer_name', 'like', $like)->orWhere('buyer_phone', 'like', $like));
            })
            ->when($month !== '', fn ($query) => $query->whereBetween('transaction_date', [$month.'-01', BusinessDate::endOfMonth($month.'-01')]));

        $counts = [
            'semua' => (clone $base)->count(),
            'belum' => (clone $base)->wherePaymentStatus(PaymentStatus::Belum)->count(),
            'sebagian' => (clone $base)->wherePaymentStatus(PaymentStatus::Sebagian)->count(),
            'lunas' => (clone $base)->wherePaymentStatus(PaymentStatus::Lunas)->count(),
        ];

        $paymentStatus = PaymentStatus::tryFrom($status);
        $paginator = $base
            ->when($paymentStatus !== null, fn ($query) => $query->wherePaymentStatus($paymentStatus))
            ->withPaidAmounts()
            ->with('items')
            ->orderByDesc('transaction_date')->orderByDesc('id')
            ->paginate(self::PAGE_SIZE)
            ->withQueryString();

        return Inertia::render('admin/transactions', [
            'transactions' => $this->paginated($paginator, fn (Transaction $t) => $this->row($t)),
            'filters' => ['q' => $q, 'status' => $paymentStatus->value ?? 'semua', 'month' => $month],
            'counts' => $counts,
            'months' => $this->months(),
        ]);
    }

    public function show(Transaction $transaction): Response
    {
        // Unpaid and expired orders are not part of the books yet.
        abort_unless(Transaction::query()->whereKey($transaction->id)->inHistory()->exists(), 404);

        return Inertia::render('admin/transaction-detail', ['transaction' => $this->detail($transaction)]);
    }

    public function edit(Transaction $transaction, SyncTransactionStock $stock): Response
    {
        abort_if($transaction->isCancelled() || $transaction->isOnline(), 404);

        // What this transaction already holds counts as available to it again while editing.
        $held = $transaction->stock_applied ? $stock->held($transaction) : [];

        return Inertia::render('admin/transaction-edit', [
            'transaction' => $this->detail($transaction),
            'products' => Product::query()->orderBy('name')->get()->map(fn (Product $product) => [
                'id' => $product->id,
                'name' => $product->name,
                'unit' => $product->unit,
                'price' => $product->base_price,
                'availability' => $product->availability->value,
                'archived' => $product->archived_at !== null,
                // Older transactions never move stock, so they get no warning.
                ...($transaction->stock_applied ? ['stock' => $product->stock + ($held[$product->id] ?? 0)] : []),
            ])->all(),
            'mode' => $transaction->hasActivePayments() ? 'correct' : 'edit',
            'today' => BusinessDate::today(),
        ]);
    }

    public function update(UpdateTransactionRequest $request, Transaction $transaction, SaveTransaction $save): RedirectResponse
    {
        $save->update($transaction, $request->payload(), $request->user('web'));

        return redirect()->route('admin.transactions.show', $transaction)->with('success', 'Transaksi diperbarui.');
    }

    public function updateOrderStatus(UpdateOrderStatusRequest $request, Transaction $transaction, SaveTransaction $save): RedirectResponse
    {
        $save->updateOrderStatus($transaction, OrderStatus::from($request->validated('order_status')), $request->user('web'));

        return redirect()->route('admin.transactions.show', $transaction)->with('success', 'Status pesanan diperbarui.');
    }

    public function correct(CorrectTransactionRequest $request, Transaction $transaction, CorrectTransaction $correct): RedirectResponse
    {
        $data = $request->payload();
        $correct->execute($transaction, $data, $data['reason'], $request->user('web'));

        return redirect()->route('admin.transactions.show', $transaction)->with('success', 'Koreksi transaksi disimpan.');
    }

    public function cancel(CancelTransactionRequest $request, Transaction $transaction, CancelTransaction $cancel): RedirectResponse
    {
        $cancel->execute($transaction, $request->string('reason')->toString(), $request->input('resolutions', []), $request->user('web'));

        return redirect()->route('admin.transactions.show', $transaction)->with('success', 'Transaksi dibatalkan.');
    }

    /**
     * @return array<string, mixed>
     */
    private function row(Transaction $t): array
    {
        return [
            'id' => $t->id,
            'date' => $t->transaction_date,
            'buyer' => $t->buyer_name,
            'phone' => PhoneNumber::display($t->buyer_phone),
            'items' => $t->items->map(fn ($item) => ['product' => $item->product_name, 'quantity' => $item->quantity, 'unit' => $item->unit])->all(),
            'receiving' => $t->receiving_method->value,
            'total' => $t->total_amount,
            'paid' => $t->effectivePaid(),
            'outstanding' => $t->outstanding(),
            'paymentStatus' => $t->paymentStatus()?->value,
            'orderStatus' => $t->order_status->value,
            ...($t->isOnline() ? ['online' => ['orderCode' => $t->order_code, 'status' => $t->order_status->value]] : []),
        ];
    }

    /**
     * @return array<string, mixed>
     */
    private function detail(Transaction $transaction): array
    {
        $t = Transaction::query()->withPaidAmounts()->with(['items', 'payments.refunds', 'corrections.corrector', 'canceller'])->findOrFail($transaction->id);
        $hasActivePayments = $t->payments->contains(fn (Payment $payment) => $payment->voided_at === null);
        // Online orders keep their items, price and date, and are paid through the gateway only.
        $editable = ! $t->isCancelled() && ! $t->isOnline();

        return [
            'id' => $t->id,
            'date' => $t->transaction_date,
            'buyer' => $t->buyer_name,
            'phone' => $t->buyer_phone,
            'phoneDisplay' => PhoneNumber::display($t->buyer_phone),
            'receiving' => $t->receiving_method->value,
            'address' => $t->delivery_address,
            'scheduledDate' => $t->scheduled_date,
            'note' => $t->note,
            'attentionNote' => $t->attention_note,
            'orderStatus' => $t->order_status->value,
            'paymentStatus' => $t->paymentStatus()?->value,
            'total' => $t->total_amount,
            'itemsTotal' => $t->items_total,
            'deliveryCharge' => $t->delivery_charge,
            'effectivePaid' => $t->effectivePaid(),
            'outstanding' => $t->outstanding(),
            'items' => $t->items->map(fn ($item) => [
                'id' => $item->id,
                'productId' => $item->product_id,
                'productName' => $item->product_name,
                'unit' => $item->unit,
                'quantity' => $item->quantity,
                'unitPrice' => $item->unit_price,
                'lineTotal' => $item->line_total,
            ])->all(),
            'payments' => $t->payments->map(fn (Payment $payment) => [
                'id' => $payment->id,
                'amount' => $payment->amount,
                'paidOn' => $payment->paid_on,
                'note' => $payment->note,
                'voided' => $payment->voided_at !== null,
                'voidReason' => $payment->void_reason,
                'refunds' => $payment->refunds->map(fn ($refund) => [
                    'id' => $refund->id,
                    'amount' => $refund->amount,
                    'refundedOn' => $refund->refunded_on,
                    'reason' => $refund->reason,
                    'voided' => $refund->voided_at !== null,
                ])->all(),
            ])->all(),
            'corrections' => $t->corrections->map(fn (TransactionCorrection $correction) => [
                'id' => $correction->id,
                'reason' => $correction->reason,
                'beforeTotal' => $correction->before_total,
                'afterTotal' => $correction->after_total,
                'at' => $correction->created_at->toIso8601String(),
                'by' => $correction->corrector?->name,
            ])->all(),
            'cancellation' => $t->isCancelled() ? [
                'at' => $t->cancelled_at?->toIso8601String(),
                'by' => $t->canceller?->name,
                'reason' => $t->cancellation_reason,
            ] : null,
            'can' => [
                'edit' => $editable,
                'correct' => $editable && $hasActivePayments,
                'recordPayment' => $editable && $t->outstanding() > 0,
                'cancel' => $t->isOnline()
                    ? $t->order_status->canBecome(OrderStatus::Dibatalkan, $t->receiving_method)
                    : ! $t->isCancelled(),
            ],
        ];
    }

    /**
     * @return array<int, array{value: string, label: string}>
     */
    private function months(): array
    {
        $names = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];

        return Transaction::query()->inHistory()->selectRaw("distinct date_format(transaction_date, '%Y-%m') as ym")->orderByDesc('ym')->pluck('ym')
            ->map(fn (string $ym) => ['value' => $ym, 'label' => $names[(int) substr($ym, 5, 2) - 1].' '.substr($ym, 0, 4)])
            ->values()->all();
    }

    /**
     * @param  LengthAwarePaginator<int, Transaction>  $paginator
     * @param  callable(Transaction): array<string, mixed>  $map
     * @return array{data: list<array<string, mixed>>, page: array<string, int|null>}
     */
    private function paginated(LengthAwarePaginator $paginator, callable $map): array
    {
        return [
            'data' => array_values(array_map($map, $paginator->items())),
            'page' => [
                'current' => $paginator->currentPage(),
                'last' => $paginator->lastPage(),
                'perPage' => $paginator->perPage(),
                'total' => $paginator->total(),
                'from' => $paginator->firstItem(),
                'to' => $paginator->lastItem(),
            ],
        ];
    }
}
