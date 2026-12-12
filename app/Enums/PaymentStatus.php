<?php

namespace App\Enums;

/**
 * Derived from the effective paid amount; never stored.
 */
enum PaymentStatus: string
{
    case Belum = 'belum';
    case Sebagian = 'sebagian';
    case Lunas = 'lunas';

    public static function derive(int $effectivePaid, int $total): self
    {
        if ($effectivePaid <= 0) {
            return self::Belum;
        }

        return $effectivePaid >= $total ? self::Lunas : self::Sebagian;
    }

    public function label(): string
    {
        return match ($this) {
            self::Belum => 'Belum dibayar',
            self::Sebagian => 'DP',
            self::Lunas => 'Lunas',
        };
    }
}
