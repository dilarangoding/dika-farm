<?php

namespace App\Support;

use Carbon\CarbonImmutable;

/**
 * Single source of timezone logic. Business dates are Asia/Jakarta calendar
 * dates (DATE columns, "Y-m-d" strings); instants are UTC.
 */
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

    /** Today's business date as "Y-m-d". */
    public static function today(): string
    {
        return self::now()->toDateString();
    }

    public static function parse(string $date): CarbonImmutable
    {
        return CarbonImmutable::createFromFormat('!Y-m-d', $date, self::timezone());
    }

    /**
     * First UTC instant after the end of business date $date, i.e. the start
     * of $date + 1 at 00:00 Asia/Jakarta converted to UTC.
     * An instant x is "on or before the end of D" iff x < cutoff(D).
     */
    public static function cutoff(string $date): CarbonImmutable
    {
        return self::parse($date)->addDay()->startOfDay()->utc();
    }

    /** The business date (Jakarta) of a UTC instant. */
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

    /** Monday of the week containing $date. */
    public static function startOfWeek(string $date): string
    {
        return self::parse($date)->startOfWeek(CarbonImmutable::MONDAY)->toDateString();
    }

    public static function endOfWeek(string $date): string
    {
        return self::parse($date)->endOfWeek(CarbonImmutable::SUNDAY)->toDateString();
    }
}
