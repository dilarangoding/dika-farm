<?php

namespace App\Http\Controllers\Admin;

use App\Actions\Finance\CancelTransaction;
use App\Actions\Orders\AdvanceOrder;
use App\Actions\Orders\ApplyPaymentStatus;
use App\Enums\OrderStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\CancelOnlineOrderRequest;
use App\Http\Requests\Admin\UpdateOnlineOrderRequest;
use App\Models\Payment;
use App\Models\Transaction;
use App\Support\ListSearch;
use App\Support\PhoneNumber;
use App\Support\StoreOrderData;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

/** Online orders only; manual sales are handled by `TransactionController`. */
class OrderController extends Controller
{
    private const PAGE_SIZE = 10;

    private const FILTERS = ['semua', 'dibayar', 'disiapkan', 'menunggu', 'perhatian'];

    public function index(Request $request): Response
    {
        $q = trim((string) $request->query('q', ''));
        $status = (string) $request->query('status', 'semua');
        $status = in_array($status, self::FILTERS, true) ? $status : 'semua';

        $base = $this->orders()->when($q !== '', function (Builder $query) use ($q): void {
            $query->where(function (Builder $inner) use ($q): void {
                $inner->where('order_code', 'like', ListSearch::contains($q))
                    ->orWhere('buyer_name', 'like', ListSearch::contains($q));

                if (($phone = ListSearch::phone($q)) !== null) {
                    $inner->orWhere('buyer_phone', 'like', $phone);
                }
            });
        });

        $counts = [];

        foreach (self::FILTERS as $filter) {
            $counts[$filter] = $this->filtered(clone $base, $filter)->count();
        }

        $orders = $this->filtered($base, $status)
            ->with('items')
            ->latest('id')
            ->paginate(self::PAGE_SIZE)
            ->withQueryString();

        return Inertia::render('admin/orders', [
            'orders' => ListSearch::page($orders, fn (Transaction $order) => [
                'code' => $order->order_code,
                'status' => $order->order_status->value,
                'createdAt' => $order->created_at?->toIso8601String(),
                'method' => $order->receiving_method->value,
                'buyer' => $order->buyer_name,
                'phone' => PhoneNumber::display($order->buyer_phone),
                'items' => $order->items->map(fn ($item) => ['name' => $item->product_name, 'quantity' => $item->quantity, 'price' => $item->unit_price])->all(),
                'total' => $order->total_amount,
                'attentionNote' => $order->attention_note,
            ]),
            'filters' => ['q' => $q, 'status' => $status],
            'counts' => $counts,
        ]);
    }

    public function show(string $orderCode): Response
    {
        $order = $this->order($orderCode)->load(['items', 'payments.refunds', 'customer', 'canceller']);
        $payment = $order->payments->first(fn (Payment $payment) => $payment->isFromGateway());

        return Inertia::render('admin/order-detail', [
            'order' => [
                ...StoreOrderData::from($order),
                'id' => $order->id,
                'email' => $order->customer?->email,
                // As stored, for the WhatsApp link.
                'whatsappPhone' => $order->buyer_phone,
                'weightKg' => $order->shipping_weight_grams === null ? null : $order->shipping_weight_grams / 1000,
                'note' => $order->note,
                'attentionNote' => $order->attention_note,
                'payment' => match (true) {
                    $payment !== null => ['reference' => $payment->gateway_reference, 'paidAt' => $order->paid_at?->toIso8601String(), 'recorded' => true],
                    // Money that arrived for a cancelled order never enters the books.
                    $order->attention_note === ApplyPaymentStatus::PAID_CANCELLED => ['reference' => null, 'paidAt' => null, 'recorded' => false],
                    default => null,
                },
                'refundAmount' => $order->payments->whereNull('voided_at')->sum(
                    fn (Payment $payment) => $payment->amount - $payment->refunds->whereNull('voided_at')->sum('amount'),
                ),
                'canCancel' => $order->order_status->canBecome(OrderStatus::Dibatalkan, $order->receiving_method),
                'cancellation' => $order->isCancelled() ? [
                    'at' => $order->cancelled_at?->toIso8601String(),
                    'by' => $order->canceller?->name,
                    'reason' => $order->cancellation_reason,
                ] : null,
            ],
        ]);
    }

    public function update(UpdateOnlineOrderRequest $request, string $orderCode, AdvanceOrder $advance): RedirectResponse
    {
        $next = $request->enum('status', OrderStatus::class);
        $advance->execute($this->order($orderCode), $next, $request->validated('tracking_number'), $request->user('web'));

        return redirect()->route('admin.orders.show', $orderCode)->with('success', 'Status pesanan diubah menjadi '.$next->label().'.');
    }

    /** Cancelling a paid order records the whole amount as returned; the money itself is sent by hand. */
    public function cancel(CancelOnlineOrderRequest $request, string $orderCode, CancelTransaction $cancel): RedirectResponse
    {
        $order = $this->order($orderCode);
        $reason = $request->string('reason')->toString();
        $refundedOn = $request->validated('refunded_on');
        $payments = $order->payments()->whereNull('voided_at')->get();

        if ($payments->isNotEmpty() && $refundedOn === null) {
            throw ValidationException::withMessages(['refunded_on' => 'Pesanan ini sudah dibayar. Isi tanggal pengembalian dananya.']);
        }

        $resolutions = array_values($payments->map(fn (Payment $payment) => [
            'payment_id' => $payment->id,
            'action' => 'refund',
            'refunded_on' => $refundedOn,
            'reason' => $reason,
        ])->all());

        $cancel->execute($order, $reason, $resolutions, $request->user('web'));

        return redirect()->route('admin.orders.show', $orderCode)->with('success', 'Pesanan dibatalkan.');
    }

    /** @return Builder<Transaction> */
    private function orders(): Builder
    {
        return Transaction::query()->online();
    }

    private function order(string $orderCode): Transaction
    {
        return $this->orders()->where('order_code', $orderCode)->firstOrFail();
    }

    /**
     * @param  Builder<Transaction>  $query
     * @return Builder<Transaction>
     */
    private function filtered(Builder $query, string $filter): Builder
    {
        return match ($filter) {
            'dibayar' => $query->where('order_status', OrderStatus::Dibayar->value),
            'disiapkan' => $query->where('order_status', OrderStatus::Disiapkan->value),
            'menunggu' => $query->where('order_status', OrderStatus::MenungguBayar->value),
            'perhatian' => $query->whereNotNull('attention_note'),
            default => $query,
        };
    }
}
