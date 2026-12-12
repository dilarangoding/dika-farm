<?php

namespace App\Support;

final class Rupiah
{
    /** 1234567 → "Rp1.234.567" (negative values as "–Rp…"). */
    public static function format(int $amount): string
    {
        return ($amount < 0 ? '–' : '').'Rp'.number_format(abs($amount), 0, ',', '.');
    }
}
