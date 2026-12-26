<?php

namespace App\Support\Shipping;

use App\Models\BusinessSettings;
use App\Models\CartItem;
use App\Models\Customer;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\RateLimiter;

/** Prices the delivery of a buyer's cart. Every cart item must have its `product` loaded. */
class DeliveryQuoter
{
    public function __construct(private readonly ShippingRates $provider) {}

    /**
     * Why this cart cannot be delivered, in words for the buyer; null when it can.
     *
     * @param  Collection<int, CartItem>  $cart
     */
    public function unavailableReason(BusinessSettings $settings, Collection $cart): ?string
    {
        if (! $settings->deliveryReady()) {
            return 'Pengiriman belum tersedia. Pilih ambil di kebun.';
        }

        $unweighed = $cart->filter(fn (CartItem $item) => (int) $item->product->weight_grams <= 0)
            ->map(fn (CartItem $item) => $item->product->name);

        return $unweighed->isEmpty() ? null : $unweighed->implode(', ').' belum bisa dikirim. Pilih ambil di kebun.';
    }

    /**
     * Cached for a few minutes, because the provider charges for every call.
     *
     * @param  Collection<int, CartItem>  $cart
     *
     * @throws ShippingException
     */
    public function quote(Customer $customer, BusinessSettings $settings, Collection $cart): DeliveryQuote
    {
        $signature = $this->signature($settings, (string) $customer->area_id, $cart);
        $key = 'shipping.rates.'.$signature;

        /** @var non-empty-list<array{courierCode: string, serviceCode: string, courierName: string, serviceName: string, duration: string, price: int}>|null $rows */
        $rows = Cache::get($key);

        if ($rows === null) {
            $this->countPaidCall($customer);

            $rows = array_map(fn (ShippingRate $rate) => $rate->toArray(), $this->provider->rates(
                (string) $settings->origin_area_id,
                (string) $customer->area_id,
                $settings->enabledCourierCodes(),
                $this->items($cart),
            ));

            Cache::put($key, $rows, (int) config('dikafarm.shipping.rate_cache_seconds'));
        }

        return new DeliveryQuote(
            array_map(ShippingRate::fromArray(...), $rows),
            $signature,
            (int) $cart->sum(fn (CartItem $item) => (int) $item->product->weight_grams * $item->quantity),
        );
    }

    /**
     * Every limit is checked before any is counted, so a refused buyer uses up nothing.
     *
     * @throws ShippingException
     */
    private function countPaidCall(Customer $customer): void
    {
        $limits = [
            'shipping-quote:'.$customer->id => [(int) config('dikafarm.shipping.quotes_per_hour'), 3600],
            'shipping-quote-ip:'.request()->ip() => [(int) config('dikafarm.shipping.quotes_per_day_per_ip'), 86400],
            'shipping-quote-all' => [(int) config('dikafarm.shipping.quotes_per_day_all_buyers'), 86400],
        ];

        foreach ($limits as $key => [$max]) {
            if (RateLimiter::tooManyAttempts($key, $max)) {
                throw ShippingException::tooManyRequests();
            }
        }

        foreach ($limits as $key => [, $seconds]) {
            RateLimiter::hit($key, $seconds);
        }
    }

    /** @param  Collection<int, CartItem>  $cart */
    public function signature(BusinessSettings $settings, string $destinationAreaId, Collection $cart): string
    {
        return sha1((string) json_encode([
            $settings->origin_area_id,
            $destinationAreaId,
            $settings->enabledCourierCodes(),
            $this->items($cart),
        ]));
    }

    /**
     * In product order, so the same cart always reads the same.
     *
     * @param  Collection<int, CartItem>  $cart
     * @return list<array<string, int|string>>
     */
    private function items(Collection $cart): array
    {
        return array_values($cart->sortBy('product_id')->map(fn (CartItem $item): array => array_filter([
            'name' => $item->product->name,
            'value' => $item->product->base_price,
            'quantity' => $item->quantity,
            'weight' => (int) $item->product->weight_grams,
            'length' => $item->product->length_cm,
            'width' => $item->product->width_cm,
            'height' => $item->product->height_cm,
        ], fn (mixed $value) => $value !== null))->all());
    }
}
