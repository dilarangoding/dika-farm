<?php

namespace App\Actions\Orders;

use App\Actions\Finance\TransactionLines;
use App\Actions\Stock\ApplyStock;
use App\Actions\Stock\SyncTransactionStock;
use App\Enums\OrderStatus;
use App\Enums\ReceivingMethod;
use App\Enums\TransactionSource;
use App\Models\BusinessSettings;
use App\Models\CartItem;
use App\Models\Customer;
use App\Models\Transaction;
use App\Models\TransactionItem;
use App\Support\BusinessDate;
use App\Support\OnlinePurchase;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

/**
 * Turns the buyer's cart into an unpaid order that holds its stock. Prices and quantities
 * come from the database only.
 */
class PlaceOrder
{
    private const CODE_ALPHABET = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';

    public function __construct(
        private readonly ApplyStock $applyStock,
        private readonly SyncTransactionStock $syncStock,
        private readonly ExpireOrder $expireOrder,
    ) {}

    /**
     * Calling it again with the same token returns the order that token already made.
     *
     * @throws ValidationException
     */
    public function execute(Customer $customer, string $token, ?string $note): Transaction
    {
        // Before the transaction below, so each expiry locks its rows on its own.
        $this->expireOrder->overdueFor($customer);

        return DB::transaction(function () use ($customer, $token, $note): Transaction {
            // Makes a double click wait here; it then finds the first order by its token.
            $buyer = Customer::query()->whereKey($customer->id)->lockForUpdate()->firstOrFail();

            if (($existing = $customer->orders()->where('submission_token', $token)->first()) !== null) {
                return $existing;
            }

            if (($unpaid = $buyer->unpaidOrder()) !== null) {
                throw ValidationException::withMessages([
                    'unpaid' => 'Masih ada pesanan '.$unpaid->order_code.' yang belum dibayar. Selesaikan pesanan itu dulu.',
                ]);
            }

            $cart = $customer->cartItems()->get();

            if ($cart->isEmpty()) {
                throw ValidationException::withMessages(['cart' => 'Keranjang masih kosong.']);
            }

            // Locked before the stock check, so the last units cannot be sold twice.
            $products = $this->applyStock->lock($cart->pluck('product_id')->all())->keyBy('id');
            $rules = BusinessSettings::current();

            foreach ($cart as $item) {
                $product = $products->get($item->product_id);
                $problem = OnlinePurchase::problem($product, $item->quantity, $rules);

                if ($problem !== null) {
                    throw ValidationException::withMessages(['cart' => $product->name.': '.$problem]);
                }
            }

            $lines = TransactionLines::build(array_values($cart->map(fn (CartItem $item) => [
                'product_id' => $item->product_id,
                'quantity' => $item->quantity,
                'unit_price' => $products->get($item->product_id)->base_price,
            ])->all()));

            $order = new Transaction;
            $order->fill([
                'transaction_date' => BusinessDate::today(),
                'buyer_name' => $customer->name,
                'buyer_phone' => $customer->phone,
                'receiving_method' => ReceivingMethod::Pickup,
                'order_status' => OrderStatus::MenungguBayar,
                'note' => $note,
            ]);
            $order->forceFill([
                'source' => TransactionSource::Online,
                'customer_id' => $customer->id,
                'order_code' => $this->newCode(),
                'expires_at' => now()->addHours((int) config('dikafarm.orders.payment_hours')),
                'items_total' => $lines['items_total'],
                'delivery_charge' => 0,
                'total_amount' => TransactionLines::assertTotalWithinLimit($lines['items_total'], 0),
                'submission_token' => $token,
                'stock_applied' => true,
            ])->save();

            foreach ($lines['rows'] as $row) {
                TransactionItem::query()->create(['transaction_id' => $order->id, ...$row]);
            }

            $this->syncStock->execute($order, null);

            $customer->cartItems()->delete();

            return $order;
        });
    }

    /** Random, so one buyer cannot guess how many orders there are or anybody else's code. */
    private function newCode(): string
    {
        do {
            $suffix = '';

            for ($i = 0; $i < 6; $i++) {
                $suffix .= self::CODE_ALPHABET[random_int(0, strlen(self::CODE_ALPHABET) - 1)];
            }

            $code = 'DF-'.BusinessDate::now()->format('ymd').'-'.$suffix;
        } while (Transaction::query()->where('order_code', $code)->exists());

        return $code;
    }
}
