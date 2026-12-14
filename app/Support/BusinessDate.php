<?php

namespace App\Support;

use Carbon\CarbonImmutable;

final class BusinessDate
{
    public static function timezone(): string
    {
        return (string) config('dikafarm.timezone', 'Asia/Jakarta');
    }

    public static function now(): CarbonImmutable
    {
        return CarbonImmutable::now(self::timezone());
    }

    public static function today(): string
    {
        return self::now()->toDateString();
    }

    public static function parse(string $date): CarbonImmutable
    {
        return CarbonImmutable::createFromFormat('!Y-m-d', $date, self::timezone());
    }

    public static function cutoff(string $date): CarbonImmutable
    {
        return self::parse($date)->addDay()->startOfDay()->utc();
    }

    public static function dateOf(CarbonImmutable|string $instant): string
    {
        return CarbonImmutable::parse($instant, 'UTC')->setTimezone(self::timezone())->toDateString();
    }

    public static function startOfMonth(string $date): string
    {
        return self::parse($date)->startOfMonth()->toDateString();
    }

    public static function endOfMonth(string $date): string
    {
        return self::parse($date)->endOfMonth()->toDateString();
    }

    public static function startOfWeek(string $date): string
    {
        return self::parse($date)->startOfWeek(CarbonImmutable::MONDAY)->toDateString();
    }

    public static function endOfWeek(string $date): string
    {
        return self::parse($date)->endOfWeek(CarbonImmutable::SUNDAY)->toDateString();
    }
}
