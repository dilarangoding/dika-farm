<?php

namespace App\Support\Shipping;

use RuntimeException;

/** A shipping rate could not be had. The message is shown to buyers as it is. */
class ShippingException extends RuntimeException
{
    public static function unavailable(): self
    {
        return new self('Ongkir belum bisa dihitung. Coba lagi, atau pilih ambil di kebun.');
    }

    public static function noCourier(): self
    {
        return new self('Belum ada kurir untuk alamat ini. Pilih ambil di kebun.');
    }

    public static function tooManyRequests(): self
    {
        return new self('Terlalu sering menghitung ongkir. Coba lagi nanti, atau pilih ambil di kebun.');
    }
}
