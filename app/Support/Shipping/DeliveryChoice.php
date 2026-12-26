<?php

namespace App\Support\Shipping;

/** What the buyer picked. The price is only compared with the server's own, never charged. */
final readonly class DeliveryChoice
{
    public function __construct(
        public string $courierCode,
        public string $serviceCode,
        public int $quotedPrice,
    ) {}
}
