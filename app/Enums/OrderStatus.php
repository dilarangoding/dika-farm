<?php

namespace App\Enums;

enum OrderStatus: string
{
    case Disiapkan = 'disiapkan';
    case Selesai = 'selesai';
    case Dibatalkan = 'dibatalkan';

    public function label(): string
    {
        return match ($this) {
            self::Disiapkan => 'Disiapkan',
            self::Selesai => 'Selesai',
            self::Dibatalkan => 'Dibatalkan',
        };
    }
}
