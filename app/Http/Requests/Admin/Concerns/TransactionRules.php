<?php

namespace App\Http\Requests\Admin\Concerns;

use App\Actions\Finance\TransactionLines;
use App\Enums\ReceivingMethod;
use App\Support\BusinessDate;
use App\Support\PhoneNumber;
use Closure;
use Illuminate\Validation\Rule;

/**
 * Shared validation pieces for sales, edits and corrections. Totals and
 * statuses are never validated from the client because they are never read.
 */
trait TransactionRules
{
    /**
     * @return array<int, mixed>
     */
    protected function businessDateRules(bool $required = true, bool $notFuture = true): array
    {
        return [
            $required ? 'required' : 'nullable',
            'date_format:Y-m-d',
            function (string $attribute, mixed $value, Closure $fail) use ($notFuture): void {
                if ($notFuture && is_string($value) && $value > BusinessDate::today()) {
                    $fail('Tanggal tidak boleh lebih dari hari ini.');
                }
            },
        ];
    }

    /**
     * @return array<string, array<int, mixed>>
     */
    protected function itemRules(): array
    {
        return [
            'items' => ['required', 'array', 'min:1', 'max:50'],
            'items.*.product_id' => ['required', 'integer', Rule::exists('products', 'id')],
            'items.*.quantity' => ['required', 'integer', 'min:1', 'max:100000000'],
            'items.*.unit_price' => ['required', 'integer', 'min:1', 'max:9999999999'],
        ];
    }

    /**
     * @return array<string, array<int, mixed>>
     */
    protected function buyerRules(): array
    {
        return [
            'buyer_name' => ['required', 'string', 'max:120'],
            'buyer_phone' => ['nullable', 'string', 'max:30', function (string $attribute, mixed $value, Closure $fail): void {
                if (PhoneNumber::normalize((string) $value) === null) {
                    $fail('Nomor telepon tidak valid.');
                }
            }],
            'receiving_method' => ['required', Rule::enum(ReceivingMethod::class)],
            'delivery_address' => ['nullable', 'required_if:receiving_method,delivery', 'string', 'max:500'],
            'scheduled_date' => ['nullable', 'date_format:Y-m-d'],
            'note' => ['nullable', 'string', 'max:500'],
            'order_status' => ['required', Rule::in(['disiapkan', 'selesai'])],
        ];
    }

    /**
     * @return array<string, array<int, mixed>>
     */
    protected function chargeRules(): array
    {
        return ['delivery_charge' => ['nullable', 'integer', 'min:0', 'max:'.TransactionLines::MAX_AMOUNT]];
    }

    /**
     * Validated data with the buyer phone normalized and the charge defaulted.
     *
     * @return array<string, mixed>
     */
    public function payload(): array
    {
        $data = $this->validated();

        if (array_key_exists('buyer_phone', $data)) {
            $data['buyer_phone'] = PhoneNumber::normalize($data['buyer_phone']);
        }

        if (array_key_exists('delivery_charge', $data)) {
            $data['delivery_charge'] = (int) ($data['delivery_charge'] ?? 0);
        }

        return $data;
    }

    /**
     * @return array<string, string>
     */
    public function attributes(): array
    {
        return [
            'buyer_name' => 'Nama pembeli',
            'buyer_phone' => 'Nomor telepon',
            'delivery_address' => 'Alamat pengiriman',
            'items' => 'Item penjualan',
            'items.*.quantity' => 'Jumlah',
            'items.*.unit_price' => 'Harga satuan',
            'delivery_charge' => 'Ongkos kirim',
            'transaction_date' => 'Tanggal transaksi',
            'amount' => 'Nominal',
            'reason' => 'Alasan',
        ];
    }
}
