<?php

namespace App\Enums;

enum Availability: string
{
    case Tersedia = 'tersedia';
    case Terbatas = 'terbatas';
    case MasaSemai = 'masa_semai';
    case Habis = 'habis';

    public function label(): string
    {
        return match ($this) {
            self::Tersedia => 'Tersedia',
            self::Terbatas => 'Terbatas',
            self::MasaSemai => 'Masa semai',
            self::Habis => 'Habis',
        };
    }

    /** Whether the public order form may proceed with a direct order. */
    public function allowsDirectOrder(): bool
    {
        return $this === self::Tersedia || $this === self::Terbatas;
    }
}
