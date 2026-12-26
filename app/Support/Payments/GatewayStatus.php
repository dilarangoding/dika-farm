<?php

namespace App\Support\Payments;

use Carbon\CarbonImmutable;

/** The provider's own record of one order's payment. */
final readonly class GatewayStatus
{
    public function __construct(
        /** The provider's transaction id; the same money always carries the same one. */
        public string $reference,
        public string $status,
        public ?string $fraudStatus,
        /** Null when the provider sent something that is not a whole rupiah amount. */
        public ?int $amount,
        public ?CarbonImmutable $paidAt,
    ) {}

    public function isPaid(): bool
    {
        return in_array($this->status, ['settlement', 'capture'], true)
            && in_array($this->fraudStatus, [null, '', 'accept'], true);
    }

    /** It can no longer be paid. */
    public function isDead(): bool
    {
        return in_array($this->status, ['expire', 'cancel', 'deny', 'failure'], true);
    }

    /** Money went back to the buyer. */
    public function isReversed(): bool
    {
        return in_array($this->status, ['refund', 'partial_refund', 'chargeback', 'partial_chargeback'], true);
    }
}
