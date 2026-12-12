<?php

namespace App\Enums;

enum ProductCategory: string
{
    case Perkebunan = 'Perkebunan';
    case Buah = 'Buah';
    case Kayu = 'Kayu';
    case Lainnya = 'Lainnya';

    public function label(): string
    {
        return $this->value;
    }
}
