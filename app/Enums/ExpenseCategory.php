<?php

namespace App\Enums;

enum ExpenseCategory: string
{
    case Benih = 'Benih';
    case MediaTanam = 'Media tanam';
    case Polybag = 'Polybag';
    case Pupuk = 'Pupuk';
    case PerawatanBibit = 'Perawatan bibit';
    case Transportasi = 'Transportasi';
    case Lainnya = 'Lainnya';

    public function label(): string
    {
        return $this->value;
    }
}
