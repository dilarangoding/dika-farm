<?php

namespace App\Support\Shipping;

use Closure;
use Illuminate\Http\Client\ConnectionException;
use Illuminate\Http\Client\PendingRequest;
use Illuminate\Http\Client\Response;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

/** Biteship. Logs carry only the operation and status codes: no address or search text. */
class BiteshipShippingRates implements ShippingRates
{
    private const NO_COURIER_CODE = 40001010;

    public function isConfigured(): bool
    {
        return filled(config('services.biteship.key'));
    }

    public function searchAreas(string $query): array
    {
        $response = $this->send('areas', fn (PendingRequest $http) => $http->get('/v1/maps/areas', [
            'countries' => 'ID',
            'input' => $query,
            'type' => 'single',
        ]));

        $areas = [];

        foreach ((array) $response->json('areas') as $row) {
            if (! is_array($row) || blank($row['id'] ?? null)) {
                continue;
            }

            $areas[] = new ShippingArea(
                (string) $row['id'],
                (string) ($row['administrative_division_level_1_name'] ?? ''),
                (string) ($row['administrative_division_level_2_name'] ?? ''),
                (string) ($row['administrative_division_level_3_name'] ?? ''),
                (string) ($row['postal_code'] ?? ''),
            );
        }

        return $areas;
    }

    public function rates(string $originAreaId, string $destinationAreaId, array $courierCodes, array $items): array
    {
        $response = $this->send('rates', fn (PendingRequest $http) => $http->post('/v1/rates/couriers', [
            'origin_area_id' => $originAreaId,
            'destination_area_id' => $destinationAreaId,
            'couriers' => implode(',', $courierCodes),
            'items' => $items,
        ]));

        $rates = [];

        foreach ((array) $response->json('pricing') as $row) {
            $price = is_array($row) && is_numeric($row['price'] ?? null) ? (int) $row['price'] : 0;

            // A missing price must never turn into free shipping.
            if ($price <= 0 || ! in_array($row['courier_code'] ?? null, $courierCodes, true) || blank($row['courier_service_code'] ?? null)) {
                continue;
            }

            $rates[] = new ShippingRate(
                (string) $row['courier_code'],
                (string) $row['courier_service_code'],
                (string) ($row['courier_name'] ?? $row['courier_code']),
                (string) ($row['courier_service_name'] ?? $row['courier_service_code']),
                (string) ($row['duration'] ?? ''),
                $price,
            );
        }

        if ($rates === []) {
            throw ShippingException::noCourier();
        }

        usort($rates, fn (ShippingRate $a, ShippingRate $b) => $a->price <=> $b->price);

        return $rates;
    }

    /**
     * @param  Closure(PendingRequest): Response  $request
     *
     * @throws ShippingException
     */
    private function send(string $operation, Closure $request): Response
    {
        if (! $this->isConfigured()) {
            Log::warning('Shipping request skipped: no API key.', ['operation' => $operation]);

            throw ShippingException::unavailable();
        }

        try {
            $response = $request(Http::baseUrl((string) config('services.biteship.base_url'))
                ->withHeaders(['Authorization' => (string) config('services.biteship.key')])
                ->acceptJson()
                ->connectTimeout(5)
                ->timeout(10));
        } catch (ConnectionException) {
            Log::warning('Shipping request failed.', ['operation' => $operation, 'reason' => 'connection']);

            throw ShippingException::unavailable();
        }

        if ($response->failed() || $response->json('success') === false) {
            $code = (int) $response->json('code');

            Log::warning('Shipping request failed.', ['operation' => $operation, 'status' => $response->status(), 'code' => $code]);

            throw $code === self::NO_COURIER_CODE ? ShippingException::noCourier() : ShippingException::unavailable();
        }

        return $response;
    }
}
