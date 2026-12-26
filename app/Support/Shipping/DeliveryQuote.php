<?php

namespace App\Support\Shipping;

/** The services on offer for one cart and destination. */
final readonly class DeliveryQuote
{
    /** @param  non-empty-list<ShippingRate>  $rates */
    public function __construct(
        public array $rates,
        /** Changes when anything the price depends on changes. */
        public string $signature,
        public int $weightGrams,
    ) {}

    public function find(string $courierCode, string $serviceCode): ?ShippingRate
    {
        foreach ($this->rates as $rate) {
            if ($rate->courierCode === $courierCode && $rate->serviceCode === $serviceCode) {
                return $rate;
            }
        }

        return null;
    }
}
