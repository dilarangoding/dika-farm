<?php

namespace App\Support\Payments;

use RuntimeException;

/** The payment provider could not be asked. Nothing is known, so nothing may be changed. */
class GatewayException extends RuntimeException
{
    public function __construct()
    {
        parent::__construct('Pembayaran belum bisa dibuka. Coba lagi sebentar.');
    }
}
