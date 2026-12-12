<?php

namespace App\Support;

/**
 * Normalizes and formats WhatsApp numbers. Stored form: digits only,
 * international, no "+" (e.g. 6281327357697).
 */
final class PhoneNumber
{
    /** Returns the normalized number, or null when the input is not valid. */
    public static function normalize(?string $input): ?string
    {
        if ($input === null) {
            return null;
        }

        $digits = preg_replace('/[\s\-\.\(\)]/', '', trim($input)) ?? '';

        if ($digits === '') {
            return null;
        }

        if (str_starts_with($digits, '+')) {
            $digits = substr($digits, 1);
        }

        if (! ctype_digit($digits)) {
            return null;
        }

        if (str_starts_with($digits, '00')) {
            $digits = substr($digits, 2);
        } elseif (str_starts_with($digits, '0')) {
            $digits = '62'.substr($digits, 1);
        } elseif (str_starts_with($digits, '8')) {
            $digits = '62'.$digits;
        }

        if (preg_match('/^[1-9][0-9]{7,14}$/', $digits) !== 1) {
            return null;
        }

        if (str_starts_with($digits, '62') && preg_match('/^628[1-9][0-9]{7,11}$/', $digits) !== 1) {
            return null;
        }

        return $digits;
    }

    public static function isValid(?string $input): bool
    {
        return self::normalize($input) !== null;
    }

    /** Human display, e.g. 6281327357697 → 0813 2735 7697. */
    public static function display(?string $normalized): ?string
    {
        if ($normalized === null || $normalized === '') {
            return null;
        }

        $local = str_starts_with($normalized, '62') ? '0'.substr($normalized, 2) : '+'.$normalized;

        return trim(chunk_split($local, 4, ' '));
    }
}
