<?php

namespace App\Support\Payments;

use App\Models\Transaction;
use App\Models\TransactionItem;
use Carbon\CarbonImmutable;
use Closure;
use Illuminate\Http\Client\ConnectionException;
use Illuminate\Http\Client\PendingRequest;
use Illuminate\Http\Client\Response;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;
use Throwable;

/**
 * Midtrans Snap. The server key is used only here and is never logged; logs carry the
 * order code and status codes, nothing about the buyer.
 */
class MidtransGateway implements PaymentGateway
{
    public function isConfigured(): bool
    {
        return filled(config('dikafarm.midtrans.server_key')) && filled(config('dikafarm.midtrans.client_key'));
    }

    public function clientConfig(): array
    {
        return [
            'clientKey' => (string) config('dikafarm.midtrans.client_key'),
            'scriptUrl' => $this->snapHost().'/snap/snap.js',
        ];
    }

    public function createToken(Transaction $order): string
    {
        // The payment window and the payment itself end when the order does.
        $minutes = (int) floor(now()->diffInSeconds($order->expires_at, false) / 60);

        if ($minutes < 1) {
            throw new GatewayException;
        }

        $items = $order->items->map(fn (TransactionItem $item) => [
            'id' => (string) $item->product_id,
            'price' => $item->unit_price,
            'quantity' => $item->quantity,
            'name' => Str::limit($item->product_name, 47),
        ])->all();

        if ($order->delivery_charge > 0) {
            $items[] = ['id' => 'ONGKIR', 'price' => $order->delivery_charge, 'quantity' => 1, 'name' => 'Ongkos kirim'];
        }

        $response = $this->send('token', (string) $order->order_code, $this->snapHost(), fn (PendingRequest $http) => $http->post('/snap/v1/transactions', [
            'transaction_details' => ['order_id' => $order->order_code, 'gross_amount' => $order->total_amount],
            'item_details' => array_values($items),
            'customer_details' => array_filter([
                'first_name' => Str::limit($order->buyer_name, 27),
                'email' => $order->customer?->email,
                'phone' => $order->buyer_phone,
            ]),
            'enabled_payments' => config('dikafarm.midtrans.enabled_payments'),
            'expiry' => [
                'start_time' => now('Asia/Jakarta')->format('Y-m-d H:i:s O'),
                'unit' => 'minute',
                'duration' => $minutes,
            ],
            'page_expiry' => ['unit' => 'minute', 'duration' => $minutes],
            'callbacks' => ['finish' => route('customer.orders.show', $order->order_code)],
        ]));

        $token = $response->json('token');

        if ($response->failed() || ! is_string($token) || $token === '') {
            $this->fail('token', (string) $order->order_code, $response);
        }

        return $token;
    }

    public function status(string $orderCode): ?GatewayStatus
    {
        $response = $this->send('status', $orderCode, $this->apiHost(), fn (PendingRequest $http) => $http->get('/v2/'.rawurlencode($orderCode).'/status'));

        // Midtrans answers HTTP 200 and puts the real code in the body.
        $code = (string) $response->json('status_code');

        if ($code === '404') {
            return null;
        }

        $status = $response->json('transaction_status');
        $reference = $response->json('transaction_id');

        if ($response->failed() || ! is_string($status) || ! is_string($reference) || $response->json('order_id') !== $orderCode) {
            $this->fail('status', $orderCode, $response);
        }

        $amount = (string) $response->json('gross_amount');
        $time = $response->json('settlement_time') ?? $response->json('transaction_time');
        $fraud = $response->json('fraud_status');

        return new GatewayStatus(
            $reference,
            $status,
            is_string($fraud) ? $fraud : null,
            preg_match('/^(\d+)(\.0+)?$/', $amount, $parts) === 1 ? (int) $parts[1] : null,
            // Midtrans times are Western Indonesia Time without saying so.
            is_string($time) ? CarbonImmutable::parse($time, 'Asia/Jakarta')->setTimezone((string) config('app.timezone')) : null,
        );
    }

    /** Expire, not Cancel: Cancel answers 500 for a pending virtual account or QRIS. */
    public function close(string $orderCode): void
    {
        $response = $this->send('close', $orderCode, $this->apiHost(), fn (PendingRequest $http) => $http->post('/v2/'.rawurlencode($orderCode).'/expire'));

        // 407 is "expired"; 404 means the buyer never chose how to pay, so nothing is open.
        if (! in_array((string) $response->json('status_code'), ['407', '404'], true)) {
            Log::warning('Payment was not closed.', ['order' => $orderCode, 'code' => (int) $response->json('status_code')]);
        }
    }

    public function isGenuine(array $payload): bool
    {
        $key = (string) config('dikafarm.midtrans.server_key');
        $fields = [$payload['order_id'] ?? null, $payload['status_code'] ?? null, $payload['gross_amount'] ?? null];
        $signature = $payload['signature_key'] ?? null;

        if ($key === '' || ! is_string($signature) || array_filter($fields, is_string(...)) !== $fields) {
            return false;
        }

        return hash_equals(hash('sha512', implode('', $fields).$key), $signature);
    }

    /**
     * @param  Closure(PendingRequest): Response  $request
     *
     * @throws GatewayException
     */
    private function send(string $operation, string $orderCode, string $host, Closure $request): Response
    {
        if (! $this->isConfigured()) {
            Log::warning('Payment request skipped: no keys.', ['operation' => $operation]);

            throw new GatewayException;
        }

        try {
            $response = $request(Http::baseUrl($host)
                ->withBasicAuth((string) config('dikafarm.midtrans.server_key'), '')
                ->asJson()
                ->acceptJson()
                ->connectTimeout(5)
                ->timeout(10)
                // One more try when the connection itself fails; every call here is safe to repeat.
                ->retry(2, 200, fn (Throwable $e): bool => $e instanceof ConnectionException, throw: false));
        } catch (ConnectionException) {
            Log::warning('Payment request failed.', ['operation' => $operation, 'order' => $orderCode, 'reason' => 'connection']);

            throw new GatewayException;
        }

        if ($response->serverError() || $response->unauthorized()) {
            $this->fail($operation, $orderCode, $response);
        }

        return $response;
    }

    /** @throws GatewayException */
    private function fail(string $operation, string $orderCode, Response $response): never
    {
        Log::warning('Payment request failed.', [
            'operation' => $operation,
            'order' => $orderCode,
            'status' => $response->status(),
            'code' => (int) $response->json('status_code'),
        ]);

        throw new GatewayException;
    }

    private function snapHost(): string
    {
        return config('dikafarm.midtrans.is_production') ? 'https://app.midtrans.com' : 'https://app.sandbox.midtrans.com';
    }

    private function apiHost(): string
    {
        return config('dikafarm.midtrans.is_production') ? 'https://api.midtrans.com' : 'https://api.sandbox.midtrans.com';
    }
}
