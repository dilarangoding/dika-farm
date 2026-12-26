<?php

namespace App\Support\Payments;

use App\Models\Transaction;

/** The payment provider. Everything else in the application talks to this, not to the provider. */
interface PaymentGateway
{
    /** False until both keys are installed. */
    public function isConfigured(): bool;

    /**
     * Public values the payment window in the browser needs.
     *
     * @return array{clientKey: string, scriptUrl: string}
     */
    public function clientConfig(): array;

    /**
     * A token that opens the payment window for this order until its deadline. Load `items`.
     *
     * @throws GatewayException
     */
    public function createToken(Transaction $order): string;

    /**
     * What the provider knows about the order; null when the buyer has not chosen how to pay.
     *
     * @throws GatewayException
     */
    public function status(string $orderCode): ?GatewayStatus;

    /**
     * Ends a payment nobody has paid yet, so it can no longer be paid. It never touches money
     * that has arrived. A refusal is not an error: read `status()`.
     *
     * @throws GatewayException
     */
    public function close(string $orderCode): void;

    /**
     * Whether a notification really comes from the provider.
     *
     * @param  array<string, mixed>  $payload
     */
    public function isGenuine(array $payload): bool;
}
