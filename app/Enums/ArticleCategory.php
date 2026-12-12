<?php

namespace App\Enums;

enum ArticleCategory: string
{
    case PanduanTanam = 'Panduan tanam';
    case Perawatan = 'Perawatan';
    case InfoKebun = 'Info kebun';

    public function label(): string
    {
        return $this->value;
    }
}
