<?php

namespace App\Support\Shipping;

/** The shipping rate provider. Everything else in the application talks to this, not to the provider. */
interface ShippingRates
{
    /** False until the provider has its credentials. */
    public function isConfigured(): bool;

    /**
     * Areas anywhere in Indonesia; callers narrow them down.
     *
     * @return list<ShippingArea>
     *
     * @throws ShippingException
     */
    public function searchAreas(string $query): array;

    /**
     * Never returns a free or empty result: that is an error.
     *
     * @param  list<string>  $courierCodes
     * @param  list<array<string, int|string>>  $items  name, value, quantity, weight (grams) and optional sizes (cm)
     * @return non-empty-list<ShippingRate>
     *
     * @throws ShippingException
     */
    public function rates(string $originAreaId, string $destinationAreaId, array $courierCodes, array $items): array;
}
