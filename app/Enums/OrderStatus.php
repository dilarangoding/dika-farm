<?php

namespace App\Enums;

/**
 * Manual sales only ever use `disiapkan`, `selesai` and `dibatalkan`. Online orders use all
 * of them and move only along `transitions()`.
 */
enum OrderStatus: string
{
    case MenungguBayar = 'menunggu_bayar';
    case Dibayar = 'dibayar';
    case Disiapkan = 'disiapkan';
    case SiapDiambil = 'siap_diambil';
    case Dikirim = 'dikirim';
    case Selesai = 'selesai';
    case Dibatalkan = 'dibatalkan';
    case Kedaluwarsa = 'kedaluwarsa';

    public function label(): string
    {
        return match ($this) {
            self::MenungguBayar => 'Menunggu bayar',
            self::Dibayar => 'Dibayar',
            self::Disiapkan => 'Disiapkan',
            self::SiapDiambil => 'Siap diambil',
            self::Dikirim => 'Dikirim',
            self::Selesai => 'Selesai',
            self::Dibatalkan => 'Dibatalkan',
            self::Kedaluwarsa => 'Kedaluwarsa',
        };
    }

    /** Unpaid, expired and cancelled rows stay out of omzet, receivables and best sellers. */
    public function countsAsSale(): bool
    {
        return ! in_array($this, self::notSales(), true);
    }

    /** The order no longer holds any stock. */
    public function releasesStock(): bool
    {
        return $this === self::Dibatalkan || $this === self::Kedaluwarsa;
    }

    /** @return list<self> */
    public static function notSales(): array
    {
        return [self::MenungguBayar, self::Kedaluwarsa, self::Dibatalkan];
    }

    /**
     * The only moves an online order may make. `Kedaluwarsa` → `Dibayar` is for a payment
     * that arrives late.
     *
     * @return list<self>
     */
    public function transitions(ReceivingMethod $method): array
    {
        return match ($this) {
            self::MenungguBayar => [self::Dibayar, self::Kedaluwarsa, self::Dibatalkan],
            self::Dibayar => [self::Disiapkan, self::Dibatalkan],
            self::Disiapkan => [$method === ReceivingMethod::Pickup ? self::SiapDiambil : self::Dikirim, self::Dibatalkan],
            self::SiapDiambil, self::Dikirim => [self::Selesai],
            self::Kedaluwarsa => [self::Dibayar],
            self::Selesai, self::Dibatalkan => [],
        };
    }

    public function canBecome(self $next, ReceivingMethod $method): bool
    {
        return in_array($next, $this->transitions($method), true);
    }
}
