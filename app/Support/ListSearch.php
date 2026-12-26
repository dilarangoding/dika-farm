<?php

namespace App\Support;

use Illuminate\Contracts\Pagination\LengthAwarePaginator;

/** What the searchable admin lists of the online store share. */
final class ListSearch
{
    /** A LIKE pattern that matches the text literally anywhere. */
    public static function contains(string $text): string
    {
        return '%'.str_replace(['\\', '%', '_'], ['\\\\', '\\%', '\\_'], $text).'%';
    }

    /** A pattern for stored numbers (628…) when the text looks like one typed as 08…; otherwise null. */
    public static function phone(string $text): ?string
    {
        if (preg_match('/^\+?[\d\s-]+$/', $text) !== 1) {
            return null;
        }

        $digits = (string) preg_replace('/\D/', '', $text);

        return self::contains(str_starts_with($digits, '0') ? '62'.substr($digits, 1) : $digits);
    }

    /**
     * The `Paginated` shape of the frontend.
     *
     * @template TModel
     *
     * @param  LengthAwarePaginator<int, TModel>  $paginator
     * @param  callable(TModel): array<string, mixed>  $map
     * @return array{data: list<array<string, mixed>>, page: array<string, int|null>}
     */
    public static function page(LengthAwarePaginator $paginator, callable $map): array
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
