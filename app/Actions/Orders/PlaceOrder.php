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
use App\Support\Shipping\DeliveryChoice;
use App\Support\Shipping\DeliveryQuote;
use App\Support\Shipping\DeliveryQuoter;
use App\Support\Shipping\ShippingException;
use App\Support\Shipping\ShippingRate;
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
        private readonly DeliveryQuoter $quoter,
    ) {}

    /**
     * Calling it again with the same token returns the order that token already made.
     * Without a delivery choice the order is picked up at the farm.
     *
     * @throws ValidationException
     */
    public function execute(Customer $customer, string $token, ?string $note, ?DeliveryChoice $delivery = null): Transaction
    {
        if (($existing = $this->madeWith($customer, $token)) !== null) {
            return $existing;
        }

        // Before the transaction below, so each expiry locks its rows on its own.
        $this->expireOrder->overdueFor($customer);

        try {
            // The provider is called here, never while rows are locked.
            $priced = $delivery === null ? null : $this->price($customer, $delivery);
        } catch (ValidationException $exception) {
            // A second click can get here after the first one has already emptied the cart.
            return $this->madeWith($customer, $token) ?? throw $exception;
        }

        return DB::transaction(function () use ($customer, $token, $note, $priced): Transaction {
            // Makes a double click wait here; it then finds the first order by its token.
            $buyer = Customer::query()->whereKey($customer->id)->lockForUpdate()->firstOrFail();

            if (($existing = $this->madeWith($customer, $token)) !== null) {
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

            $charge = 0;
            $shipping = ['receiving_method' => ReceivingMethod::Pickup];

            if ($priced !== null) {
                [$quote, $rate] = $priced;
                $cart->each(fn (CartItem $item) => $item->setRelation('product', $products->get($item->product_id)));
                $address = $buyer->deliveryAddress();

                if ($address === null || ! $rules->deliveryReady()
                    || $this->quoter->signature($rules, (string) $buyer->area_id, $cart) !== $quote->signature) {
                    throw ValidationException::withMessages(['shipping' => 'Keranjang atau alamat berubah. Periksa lagi, lalu buat pesanan.']);
                }

                $charge = $rate->price;
                $shipping = [
                    'receiving_method' => ReceivingMethod::Delivery,
                    'delivery_address' => $address,
                    'courier_code' => $rate->courierCode,
                    'courier_service_code' => $rate->serviceCode,
                    'courier_label' => mb_substr($rate->label(), 0, 100),
                    'shipping_weight_grams' => $quote->weightGrams,
                    'destination_area_id' => $buyer->area_id,
                ];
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
                'order_status' => OrderStatus::MenungguBayar,
                'note' => $note,
            ]);
            $order->forceFill([
                ...$shipping,
                'source' => TransactionSource::Online,
                'customer_id' => $customer->id,
                'order_code' => $this->newCode(),
                'expires_at' => now()->addHours((int) config('dikafarm.orders.payment_hours')),
                'items_total' => $lines['items_total'],
                'delivery_charge' => $charge,
                'total_amount' => TransactionLines::assertTotalWithinLimit($lines['items_total'], $charge),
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

    private function madeWith(Customer $customer, string $token): ?Transaction
    {
        return $customer->orders()->where('submission_token', $token)->first();
    }

    /**
     * The server's own price for the service the buyer picked.
     *
     * @return array{DeliveryQuote, ShippingRate}
     *
     * @throws ValidationException
     */
    private function price(Customer $customer, DeliveryChoice $choice): array
    {
        $settings = BusinessSettings::current();
        $cart = $customer->cartItems()->with('product')->get();

        if ($cart->isEmpty()) {
            throw ValidationException::withMessages(['cart' => 'Keranjang masih kosong.']);
        }

        if (($reason = $this->quoter->unavailableReason($settings, $cart)) !== null) {
            throw ValidationException::withMessages(['receiving_method' => $reason]);
        }

        // Read again: the address may have changed since the request started.
        $buyer = $customer->fresh() ?? $customer;

        if ($buyer->deliveryAddress() === null) {
            throw ValidationException::withMessages(['shipping' => 'Lengkapi alamat pengiriman di halaman Akun.']);
        }

        try {
            $quote = $this->quoter->quote($buyer, $settings, $cart);
        } catch (ShippingException $exception) {
            throw ValidationException::withMessages(['shipping' => $exception->getMessage()]);
        }

        $rate = $quote->find($choice->courierCode, $choice->serviceCode);

        if ($rate === null) {
            throw ValidationException::withMessages(['shipping' => 'Layanan kurir itu tidak tersedia lagi. Pilih yang lain.']);
        }

        if ($rate->price !== $choice->quotedPrice) {
            throw ValidationException::withMessages(['shipping' => 'Ongkir berubah. Periksa lagi, lalu buat pesanan.']);
        }

        return [$quote, $rate];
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
