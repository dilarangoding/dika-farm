<?php

namespace App\Enums;

enum GalleryCategory: string
{
    case Semai = 'Semai';
    case Polybag = 'Polybag';
    case KegiatanKebun = 'Kegiatan kebun';

    public function label(): string
    {
        return $this->value;
    }
}
