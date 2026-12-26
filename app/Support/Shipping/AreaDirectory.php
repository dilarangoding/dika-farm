<?php

namespace App\Support\Shipping;

use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Str;

/**
 * The only source of delivery areas. Only Java is kept, and an area id is accepted
 * later only when it came out of a search here, so the province is never taken from the client.
 */
class AreaDirectory
{
    public function __construct(private readonly ShippingRates $provider) {}

    /**
     * @return list<ShippingArea>
     *
     * @throws ShippingException
     */
    public function search(string $query): array
    {
        $query = Str::lower(Str::squish($query));
        $seconds = (int) config('dikafarm.shipping.area_cache_seconds');

        /** @var list<array{id: string, province: string, city: string, district: string, postalCode: string}> $rows */
        $rows = Cache::remember('shipping.search.'.sha1($query), $seconds, fn (): array => array_values(array_map(
            fn (ShippingArea $area) => $area->toArray(),
            array_filter($this->provider->searchAreas($query), fn (ShippingArea $area) => self::isServed($area->province)),
        )));

        return array_map(function (array $row) use ($seconds): ShippingArea {
            Cache::put(self::key($row['id']), $row, $seconds);

            return ShippingArea::fromArray($row);
        }, $rows);
    }

    public function find(string $id): ?ShippingArea
    {
        /** @var array{id: string, province: string, city: string, district: string, postalCode: string}|null $row */
        $row = Cache::get(self::key($id));

        return $row === null || ! self::isServed($row['province']) ? null : ShippingArea::fromArray($row);
    }

    public static function isServed(?string $province): bool
    {
        return in_array($province, (array) config('dikafarm.shipping.provinces'), true);
    }

    private static function key(string $id): string
    {
        return 'shipping.area.'.sha1($id);
    }
}
