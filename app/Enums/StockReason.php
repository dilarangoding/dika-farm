<?php

namespace App\Enums;

enum StockReason: string
{
    case Adjustment = 'adjustment';
    case Sale = 'sale';
    case Release = 'release';
}
